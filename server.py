# Velvet & Spotlight — Cross-Device Local Server + Lifelike Neural TTS + Wi-Fi Co-Op Sync
# Binds to 0.0.0.0 so phones, tablets, TVs, and consoles on the same Wi-Fi can join & play Co-Op!
import asyncio
import base64
import hashlib
import hmac
import http.server
import json
import os
import re
import secrets
import socket
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

try:
    import edge_tts
    HAS_EDGE_TTS = True
except Exception:
    HAS_EDGE_TTS = False

ROOT = os.path.dirname(os.path.abspath(__file__))
CACHE_DIR = os.path.join(ROOT, "assets", "tts_cache")
os.makedirs(CACHE_DIR, exist_ok=True)
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8088


def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        try:
            return socket.gethostbyname(socket.gethostname())
        except Exception:
            return "127.0.0.1"


LAN_IP = get_lan_ip()

PS_WORKER_SCRIPT = r"""
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices = $synth.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name }
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
Write-Output ("READY:" + ($voices -join ","))
[Console]::Out.Flush()

while ($true) {
  $line = [Console]::In.ReadLine()
  if ($null -eq $line) { break }
  if ([string]::IsNullOrWhiteSpace($line)) { continue }
  try {
    $req = $line | ConvertFrom-Json
    $targetVoice = [string]$req.voice
    $rate = [int]$req.rate
    $text = [string]$req.text
    if ($rate -lt -6) { $rate = -6 }
    if ($rate -gt 6) { $rate = 6 }
    $matched = $voices | Where-Object { $_ -like "*$targetVoice*" } | Select-Object -First 1
    if ($matched) { $synth.SelectVoice($matched) }
    $synth.Rate = $rate
    $synth.Volume = 100
    $ms = New-Object System.IO.MemoryStream
    $synth.SetOutputToWaveStream($ms)
    $synth.Speak($text)
    $synth.SetOutputToNull()
    $b64 = [Convert]::ToBase64String($ms.ToArray())
    $ms.Dispose()
    Write-Output ("OK:" + $b64)
  } catch {
    Write-Output ("ERR:" + $_.Exception.Message)
  }
  [Console]::Out.Flush()
}
"""


class OfflineSapiWorker:
    def __init__(self):
        self.lock = threading.Lock()
        self.proc = None

    def _start(self):
        try:
            self.proc = subprocess.Popen(
                ["powershell", "-NoProfile", "-Command", PS_WORKER_SCRIPT],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.DEVNULL,
                text=True,
                encoding="utf-8",
                bufsize=1,
            )
            self.proc.stdout.readline()
        except Exception:
            self.proc = None

    def synthesize(self, text: str, voice: str = "Zira", rate: int = 0) -> bytes:
        with self.lock:
            if self.proc is None or self.proc.poll() is not None:
                self._start()
            if self.proc is None:
                return b""
            payload = json.dumps({"voice": voice, "rate": int(rate), "text": text})
            try:
                self.proc.stdin.write(payload + "\n")
                self.proc.stdin.flush()
                resp = self.proc.stdout.readline().strip()
                if resp.startswith("OK:"):
                    return base64.b64decode(resp[3:])
            except Exception:
                self.proc = None
        return b""


class NeuralTTSEngine:
    def __init__(self):
        self.mem_cache = {}
        self.sapi = OfflineSapiWorker()
        self.loop = asyncio.new_event_loop()
        self.thread = threading.Thread(target=self.loop.run_forever, daemon=True)
        self.thread.start()
        print(f"[TTS] Neural engine ready (edge-tts={HAS_EDGE_TTS}, cache={CACHE_DIR})", flush=True)

    async def _edge_synth(self, text: str, neural_voice: str, rate_str: str, pitch_str: str, volume_str: str = "+0%") -> bytes:
        comm = edge_tts.Communicate(
            text,
            neural_voice,
            rate=rate_str,
            pitch=pitch_str,
            volume=volume_str,
            connect_timeout=5,
            receive_timeout=10,
            max_retries=1,
        )
        buf = bytearray()
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                buf.extend(chunk["data"])
        return bytes(buf)

    VOICE_ALIAS_REMAP = {
        "de-DE-FlorianMultilingualNeural": "de-DE-ChristophNeural",
        "de-DE-ConradNeural": "de-DE-ChristophNeural",
        "de-DE-SeraphinaMultilingualNeural": "de-DE-TanjaNeural",
        "de-DE-KatjaNeural": "de-DE-TanjaNeural",
        "de-DE-AmalaNeural": "de-DE-TanjaNeural",
        "en-GB-LibbyNeural": "en-GB-HollieNeural",
        "en-GB-MaisieNeural": "en-GB-HollieNeural",
        "en-GB-SoniaNeural": "en-GB-HollieNeural",
        "fr-FR-DeniseNeural": "fr-BE-CharlineNeural",
        "fr-FR-EloiseNeural": "fr-CH-ArianeNeural",
        "fr-FR-VivienneMultilingualNeural": "en-US-EmmaMultilingualNeural",
        "pt-BR-ThalitaMultilingualNeural": "pt-BR-FranciscaNeural",
        "en-US-AnaNeural": "en-US-EmmaMultilingualNeural",
        "ar-EG-ShakirNeural": "ar-AE-HamdanNeural",
    }

    @staticmethod
    def _detect_text_lang(text: str) -> str:
        low = str(text or "").lower()
        de_score = 4 if re.search(r"[äöüß]", low) else 0
        de_hits = re.findall(
            r"\b(ich|du|wir|ihr|bist|bin|sind|nicht|kein|keine|und|aber|mein|meine|dein|deine|dich|mich|euch|jetzt|heute|bitte|danke|schatz|liebling|herr|könig|meister|knie|brav|hammer|krass|wahnsinn|jawohl|oida|leiwand|servus|grüezi|sehr|gut|stark|komm|weiter|das|die|der|ein|eine|für|über|noch|schon|hier|alles|immer|ganz|genau|sieg|gewonnen|verloren|kumpel)\b",
            low,
        )
        en_hits = re.findall(
            r"\b(i|you|your|we|they|are|is|am|not|don't|can't|and|but|my|me|now|tonight|please|thanks|darling|babe|master|king|kneel|obey|good|great|awesome|nice|let's|come|go|play|card|turn|mana|attack|block|turret|damage|victory|win|won|lost|team|squad|buddy|bro|boss|ready|watch|that|this|with|from|for|have|just|right|here|all|always|never|very|really|move|strike|smash|crush|headshot|bomb|supply|overlord)\b",
            low,
        )
        de_score += len(de_hits) * 2
        en_score = len(en_hits) * 2
        if de_score >= 3 and de_score > en_score + 1:
            return "de"
        if en_score >= 3 and en_score > de_score + 1:
            return "en"
        return ""

    def synthesize(
        self,
        text: str,
        neural_voice: str = "en-US-AvaMultilingualNeural",
        rate_str: str = "+0%",
        pitch_str: str = "+0Hz",
        volume_str: str = "+0%",
        sapi_voice: str = "Zira",
        sapi_rate: int = 0,
        gender: str = "",
    ):
        text = (text or "").strip()[:750]
        if not text:
            return b"", "audio/mpeg"

        # Automatically remap any retired / child / flaky Edge-TTS voice to its live verified equivalent!
        neural_voice = self.VOICE_ALIAS_REMAP.get(neural_voice, neural_voice)
        is_male = (
            str(gender or "").lower() == "male"
            or str(sapi_voice or "").lower() == "david"
            or bool(re.search(r"(Christoph|Jonas|Jan|Oliver|Yves|Jorge|Andrew|Antonio|Hyunsu|Marek|Alvaro|Hamdan|Christopher|Brian|William|Connor|Liam|Sam|Prabhat|Chilemba|Mitchell|Abeo|James|Wayne|Luke|Elimu|Eric|Guy|Roger|Steffan)Neural$", str(neural_voice or "")))
        )

        # Server-side Language-Match Safety Guard:
        # Never let ANY monolingual non-English voice (ja-JP-NanamiNeural, ko-KR, zh-CN, ru-RU, de-DE, fr-FR, es-MX, etc.)
        # read English text, and never let a monolingual non-German voice read German text!
        det_lang = self._detect_text_lang(text)
        nv_str = str(neural_voice or "")
        is_multi = nv_str.endswith("MultilingualNeural")
        is_en_voice = nv_str.startswith("en-")
        is_de_voice = nv_str.startswith(("de-DE-", "de-AT-", "de-CH-"))
        is_fil_voice = nv_str.startswith("fil-PH-")
        if det_lang == "en" and not is_en_voice and not is_multi:
            if is_fil_voice:
                neural_voice = "en-PH-JamesNeural" if is_male else "en-PH-RosaNeural"
            else:
                neural_voice = "en-US-AndrewMultilingualNeural" if is_male else "en-US-AvaMultilingualNeural"
        elif det_lang == "de" and not is_de_voice and not is_multi:
            neural_voice = "en-US-AndrewMultilingualNeural" if is_male else "en-US-AvaMultilingualNeural"

        # Clamp SSML rate, pitch & volume to expressive Edge-TTS-safe ranges!
        try:
            r_num = max(-24, min(44, int(re.sub(r"[^\d+-]", "", str(rate_str or "0")) or "0")))
            rate_str = f"{'+' if r_num >= 0 else ''}{r_num}%"
        except Exception:
            rate_str = "+14%"
        try:
            p_num = max(-16, min(18, int(re.sub(r"[^\d+-]", "", str(pitch_str or "0")) or "0")))
            pitch_str = f"{'+' if p_num >= 0 else ''}{p_num}Hz"
        except Exception:
            pitch_str = "+0Hz"
        try:
            v_num = max(-15, min(20, int(re.sub(r"[^\d+-]", "", str(volume_str or "0")) or "0")))
            volume_str = f"{'+' if v_num >= 0 else ''}{v_num}%"
        except Exception:
            volume_str = "+0%"

        cache_id = hashlib.sha256(f"{neural_voice}|{rate_str}|{pitch_str}|{volume_str}|{text}".encode("utf-8")).hexdigest()[:24]
        if cache_id in self.mem_cache:
            return self.mem_cache[cache_id], "audio/mpeg"

        disk_path = os.path.join(CACHE_DIR, f"{cache_id}.mp3")
        if os.path.exists(disk_path):
            try:
                with open(disk_path, "rb") as f:
                    data = f.read()
                if data:
                    self.mem_cache[cache_id] = data
                    return data, "audio/mpeg"
            except Exception:
                pass

        if HAS_EDGE_TTS and neural_voice:
            fallback_neural = "en-US-AndrewMultilingualNeural" if is_male else "en-US-AvaMultilingualNeural"
            candidates = [neural_voice] if neural_voice == fallback_neural else [neural_voice, fallback_neural]
            for cand_voice in candidates:
                try:
                    fut = asyncio.run_coroutine_threadsafe(
                        self._edge_synth(text, cand_voice, rate_str, pitch_str, volume_str),
                        self.loop,
                    )
                    mp3_bytes = fut.result(timeout=11.0)
                    if mp3_bytes and len(mp3_bytes) > 512:
                        self.mem_cache[cache_id] = mp3_bytes
                        try:
                            with open(disk_path, "wb") as f:
                                f.write(mp3_bytes)
                        except Exception:
                            pass
                        return mp3_bytes, "audio/mpeg"
                except Exception as e:
                    print(f"[TTS] Neural fallback ({cand_voice}): {type(e).__name__}: {e}", flush=True)

        fast_sapi_rate = max(2, min(7, int(sapi_rate or 0) + 3))
        resolved_sapi = "David" if is_male else "Zira"
        wav = self.sapi.synthesize(text, voice=resolved_sapi, rate=fast_sapi_rate)
        return wav, "audio/wav"


# =========================================================================
# 📸✨ VELVET DREAM MULTI-PROVIDER AI IMAGE STUDIO (NO 45s LIMIT BEE CARD!)
# Supports:
#   • Disk Cache (assets/dream_img_cache/) — zero repeat calls across devices!
#   • Auto-Routing: Local RTX GPU (SD WebUI/Forge) -> Pollinations Key ->
#     HuggingFace FLUX -> Pollinations Free (respectful 48s cooldown) ->
#     AI Horde Free Volunteer GPU Cluster (0000000000 — NO 45s limit!)
# =========================================================================
DREAM_IMG_CACHE_DIR = os.path.join(ROOT, "assets", "dream_img_cache")
os.makedirs(DREAM_IMG_CACHE_DIR, exist_ok=True)


class DreamImageStudio:
    ANON_SAFE_PHOTO_MODELS = [
        "Photon",
        "Analog Madness",
        "Epic Diffusion",
        "Deliberate",
        "Dreamshaper",
        "ICBINP - I Can't Believe It's Not Photography",
        "epiCRealism",
        "AbsoluteReality",
        "Realistic Vision",
        "CyberRealistic",
        "MajicMIX realistic",
        "ChilloutMix",
        "stable_diffusion",
    ]
    ANON_SAFE_ANIME_MODELS = [
        "Rev Animated",
        "Anything Diffusion",
        "Counterfeit",
        "MeinaMix",
        "Hassaku",
        "Cetus-Mix",
        "Dreamshaper",
        "Dark Sushi Mix",
        "GhostMix",
        "AbyssOrangeMix",
        "AOM3",
        "Flat-2D Animerge",
        "Mistoon_Anime",
        "Anything v5",
        "Pastel Mix",
        "Deliberate",
    ]
    PREFERRED_PHOTO_HORDE_MODELS = [
        "Photon",
        "Analog Madness",
        "Epic Diffusion",
        "Deliberate",
        "Dreamshaper",
        "DreamShaper XL",
        "ICBINP - I Can't Believe It's Not Photography",
        "epiCRealism",
        "AbsoluteReality",
        "Realistic Vision",
        "CyberRealistic",
        "Juggernaut XL",
        "AlbedoBase XL (SDXL)",
        "Quiet Goodnight XL",
        "MajicMIX realistic",
        "ChilloutMix",
    ]
    PREFERRED_ANIME_HORDE_MODELS = [
        "WAI-NSFW-illustrious-SDXL",
        "WAI-ANI-NSFW-PONYXL",
        "Illustrious",
        "NoobAI",
        "Anima-Turbo",
        "Animagine",
        "Quiet Goodnight XL",
        "Nova Anime XL",
        "Hassaku XL",
        "Kohaku XL",
        "Rev Animated",
        "Anything Diffusion",
        "Counterfeit",
        "MeinaMix",
        "Hassaku",
        "Cetus-Mix",
        "Dreamshaper",
        "DreamShaper XL",
        "GhostMix",
    ]
    BLOCKED_HORDE_KEYWORDS = ("inpainting", "pixel", "icon", "western animation", "furry", "chibi")

    def __init__(self):
        self.lock = threading.Lock()
        self.pollinations_next_ok_ts = 0.0
        self._horde_models_cache = []
        self._horde_models_ts = 0.0
        print(f"[DreamImg] Multi-provider AI Photo Studio ready (cache={DREAM_IMG_CACHE_DIR})", flush=True)

    @staticmethod
    def _detect_img_ext(data: bytes, content_type: str = "") -> str:
        if not data or len(data) < 2500:
            return ""
        if data[:3] == b"\xff\xd8\xff":
            return ".jpg"
        if data[:8] == b"\x89PNG\r\n\x1a\n":
            return ".png"
        if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
            return ".webp"
        ct = (content_type or "").lower()
        if "jpeg" in ct or "jpg" in ct:
            return ".jpg"
        if "png" in ct:
            return ".png"
        if "webp" in ct:
            return ".webp"
        return ""

    @staticmethod
    def _http_req(url: str, method: str = "GET", headers=None, data: bytes = None, timeout: int = 25):
        hdrs = {"User-Agent": "VelvetSpotlight/2.0 (DreamPhotoStudio)"}
        if headers:
            hdrs.update(headers)
        req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.status, dict(resp.headers.items()), resp.read()
        except urllib.error.HTTPError as e:
            try:
                body = e.read()
            except Exception:
                body = b""
            return e.code, dict(e.headers.items()) if e.headers else {}, body
        except Exception:
            return 0, {}, b""

    def _find_cached(self, cache_key: str):
        for ext in (".jpg", ".webp", ".png"):
            p = os.path.join(DREAM_IMG_CACHE_DIR, f"{cache_key}{ext}")
            if os.path.exists(p) and os.path.getsize(p) > 2500:
                return f"/assets/dream_img_cache/{cache_key}{ext}"
        return None

    def _save_cache(self, cache_key: str, data: bytes, content_type: str = ""):
        ext = self._detect_img_ext(data, content_type)
        if not ext:
            return None
        path = os.path.join(DREAM_IMG_CACHE_DIR, f"{cache_key}{ext}")
        try:
            with open(path, "wb") as f:
                f.write(data)
            return f"/assets/dream_img_cache/{cache_key}{ext}"
        except Exception:
            return None

    def reject_cached_banner(self, url_path: str, provider: str = "pollinations"):
        name = os.path.basename(str(url_path or ""))
        if re.match(r"^[a-f0-9]{20,40}\.(jpg|png|webp)$", name):
            p = os.path.join(DREAM_IMG_CACHE_DIR, name)
            try:
                if os.path.exists(p):
                    os.remove(p)
            except Exception:
                pass
        if provider == "pollinations":
            with self.lock:
                self.pollinations_next_ok_ts = max(self.pollinations_next_ok_ts, time.time() + 50.0)
        return {"ok": True, "pollinationsCooldownSec": self.pollinations_cooldown_remaining()}

    def pollinations_cooldown_remaining(self) -> int:
        with self.lock:
            rem = self.pollinations_next_ok_ts - time.time()
            return max(0, int(rem + 0.99)) if rem > 0 else 0

    def get_status(self):
        return {
            "ok": True,
            "pollinationsCooldownSec": self.pollinations_cooldown_remaining(),
            "providers": ["auto", "aihorde", "pollinations", "huggingface", "local_sd", "studio"],
        }

    def _pick_horde_models(self, is_anon: bool = True, art_style: str = "anime"):
        now = time.time()
        style_key = "anime" if str(art_style or "anime").lower() == "anime" else "photo"
        cache_slot = f"{'anon' if is_anon else 'auth'}_{style_key}"
        with self.lock:
            if isinstance(self._horde_models_cache, dict) and self._horde_models_cache.get(cache_slot) and (now - self._horde_models_ts) < 300:
                return list(self._horde_models_cache[cache_slot])
        st, _, raw = self._http_req(
            "https://aihorde.net/api/v2/status/models?type=image",
            headers={"Client-Agent": "VelvetSpotlight:2.0:local"},
            timeout=10,
        )
        chosen = []
        if st == 200 and raw:
            try:
                arr = json.loads(raw.decode("utf-8"))
                online = [m for m in arr if int(m.get("count") or 0) >= 1 and m.get("name")]
                if is_anon:
                    pref_list = self.ANON_SAFE_ANIME_MODELS if style_key == "anime" else self.ANON_SAFE_PHOTO_MODELS
                    pref_low = [s.lower() for s in pref_list]
                    matched = []
                    for m in online:
                        nlow = str(m.get("name") or "").lower()
                        if any(pl == nlow or pl in nlow for pl in pref_low):
                            matched.append(m)
                    matched.sort(key=lambda m: (int(m.get("eta") or 600), -int(m.get("count") or 0)))
                    chosen = [str(m["name"]) for m in matched[:6]]
                else:
                    pref_src = self.PREFERRED_ANIME_HORDE_MODELS if style_key == "anime" else self.PREFERRED_PHOTO_HORDE_MODELS
                    pref_low = [p.lower() for p in pref_src]

                    def is_blocked(nlow):
                        if any(b in nlow for b in self.BLOCKED_HORDE_KEYWORDS):
                            return True
                        if style_key == "photo" and any(k in nlow for k in ("comic", "cartoon", "toonyou", "pony")):
                            return True
                        return False

                    def score_model(m):
                        nm = str(m.get("name") or "")
                        nlow = nm.lower()
                        if is_blocked(nlow):
                            return (9, 9999, 99, 0)
                        pref_idx = 99
                        for idx, pl in enumerate(pref_low):
                            if pl in nlow or nlow in pl:
                                pref_idx = idx
                                break
                        eta = int(m.get("eta") or 600)
                        cnt = int(m.get("count") or 0)
                        is_pref = pref_idx < 99
                        is_fast = eta <= 35
                        tier = 0 if (is_pref and is_fast) else (1 if is_pref else (2 if is_fast else 3))
                        return (tier, eta, pref_idx, -cnt)

                    online.sort(key=score_model)
                    chosen = [
                        str(m["name"])
                        for m in online
                        if not is_blocked(str(m.get("name") or "").lower())
                    ][:6]
            except Exception:
                chosen = []
        if not chosen:
            chosen = (
                ["Rev Animated", "Anything Diffusion", "Dreamshaper", "Counterfeit", "MeinaMix", "Deliberate"]
                if style_key == "anime"
                else ["Photon", "Analog Madness", "Epic Diffusion", "Deliberate", "Dreamshaper", "epiCRealism"]
            )
        with self.lock:
            if not isinstance(self._horde_models_cache, dict):
                self._horde_models_cache = {}
            self._horde_models_cache[cache_slot] = chosen
            self._horde_models_ts = now
        return list(chosen)

    def _gen_aihorde(self, prompt: str, is_group: bool, seed: int, api_key: str = "", cache_key: str = "", art_style: str = "anime", neg_prompt: str = ""):
        key = (api_key or "").strip() or "0000000000"
        is_anon = key == "0000000000"
        style_key = "anime" if str(art_style or "anime").lower() == "anime" else "photo"
        # Anonymous AI Horde stays strictly <= 262,144 px (512*512) & SD 1.5 models so 0 kudos are required!
        # Vertical 448x576 (258,048 px) keeps full-body / kneeling poses in frame instead of bust-cropping!
        if is_anon:
            dim_candidates = [(512, 512)] if is_group else [(448, 576), (512, 512)]
            steps = 20
        else:
            dim_candidates = [(768, 640)] if is_group else [(640, 832)]
            steps = 24

        models = self._pick_horde_models(is_anon=is_anon, art_style=style_key)
        clean_prompt = (prompt or "anime visual novel CG, alluring candlelit boudoir scene")[:680]
        default_neg = (
            "photorealistic, 3d render, photograph, plain background, white wall, cardigan, sweater, ugly, deformed, bad anatomy, extra fingers, extra limbs, blurry, text, watermark, logo, low quality"
            if style_key == "anime"
            else "anime, cartoon, 3d render, plain background, white wall, cardigan, sweater, ugly, deformed, bad anatomy, extra fingers, extra limbs, blurry, text, watermark, logo, low quality"
        )
        neg = (neg_prompt or default_neg)[:420]
        headers = {
            "Content-Type": "application/json",
            "apikey": key,
            "Client-Agent": "VelvetSpotlight:2.0:local",
        }
        job_id = None
        last_err = ""
        for (w, h) in dim_candidates:
            payload = {
                "prompt": f"{clean_prompt} ### {neg}",
                "params": {
                    "sampler_name": "k_euler_a",
                    "cfg_scale": 7.5,
                    "steps": steps,
                    "width": w,
                    "height": h,
                    "seed": str(seed),
                    "n": 1,
                },
                "nsfw": True,
                "censor_nsfw": False,
                "trusted_workers": False,
                "slow_workers": True,
                "r2": True,
                "models": models,
            }
            st, _, raw = self._http_req(
                "https://aihorde.net/api/v2/generate/async",
                method="POST",
                headers=headers,
                data=json.dumps(payload).encode("utf-8"),
                timeout=15,
            )
            if st in (200, 202) and raw:
                try:
                    job = json.loads(raw.decode("utf-8"))
                    job_id = job.get("id")
                    if job_id:
                        break
                except Exception:
                    pass
            detail = raw.decode("utf-8", errors="replace")[:160] if raw else ""
            last_err = f"AI Horde submit failed ({st}): {detail}"
            if st not in (400, 403):
                break
        if not job_id:
            return {"ok": False, "error": last_err or "AI Horde returned no job id"}

        deadline = time.time() + 75.0
        while time.time() < deadline:
            time.sleep(2.0)
            pst, _, praw = self._http_req(
                f"https://aihorde.net/api/v2/generate/status/{urllib.parse.quote(str(job_id))}",
                headers={"Client-Agent": "VelvetSpotlight:2.0:local"},
                timeout=12,
            )
            if pst != 200 or not praw:
                continue
            try:
                pdat = json.loads(praw.decode("utf-8"))
            except Exception:
                continue
            if pdat.get("faulted") or not pdat.get("is_possible", True):
                return {"ok": False, "error": "AI Horde worker faulted"}
            if pdat.get("done"):
                gens = pdat.get("generations") or []
                if not gens:
                    return {"ok": False, "error": "AI Horde empty result"}
                g0 = gens[0]
                if g0.get("censored"):
                    return {"ok": False, "error": "AI Horde output was censored"}
                img_field = str(g0.get("img") or "")
                model_used = str(g0.get("model") or "AI Horde")
                img_bytes = b""
                ct = "image/webp"
                if img_field.startswith("http"):
                    ist, ihdrs, ibody = self._http_req(img_field, timeout=20)
                    if ist == 200 and ibody:
                        img_bytes = ibody
                        ct = ihdrs.get("Content-Type") or ihdrs.get("content-type") or "image/webp"
                elif img_field:
                    try:
                        img_bytes = base64.b64decode(img_field)
                    except Exception:
                        img_bytes = b""
                local_url = self._save_cache(cache_key, img_bytes, ct)
                if local_url:
                    return {
                        "ok": True,
                        "url": local_url,
                        "provider": "aihorde",
                        "providerLabel": f"AI Horde · {model_used[:20]}",
                        "checkBanner": False,
                    }
                return {"ok": False, "error": "AI Horde returned invalid image bytes"}
        return {"ok": False, "error": "AI Horde queue timed out"}

    def _gen_pollinations(self, prompt: str, is_group: bool, seed: int, api_key: str = "", cache_key: str = ""):
        key = (api_key or "").strip()
        w, h = (768, 640) if is_group else (640, 800)
        quoted = urllib.parse.quote((prompt or "editorial romantic glamour portrait")[:700], safe="")

        if key:
            url = f"https://gen.pollinations.ai/image/{quoted}?width={w}&height={h}&seed={seed}&model=flux&enhance=false&nologo=true"
            headers = {"Authorization": f"Bearer {key}"}
            check_banner = False
        else:
            now = time.time()
            with self.lock:
                if now < self.pollinations_next_ok_ts:
                    rem = max(1, int(self.pollinations_next_ok_ts - now + 0.99))
                    return {"ok": False, "rateLimited": True, "retryAfter": rem}
                # Reserve the 48s window respectfully BEFORE calling so we never spam!
                self.pollinations_next_ok_ts = now + 48.0
            url = f"https://image.pollinations.ai/prompt/{quoted}?width={w}&height={h}&seed={seed}&model=flux&enhance=false&nologo=true"
            headers = {}
            check_banner = True

        st, hdrs, body = self._http_req(url, headers=headers, timeout=28)
        low_hdrs = {k.lower(): v for k, v in (hdrs or {}).items()}
        if st == 429 or "retry-after" in low_hdrs or low_hdrs.get("x-ratelimit-remaining") == "0":
            if not key:
                with self.lock:
                    self.pollinations_next_ok_ts = max(self.pollinations_next_ok_ts, time.time() + 50.0)
            return {"ok": False, "rateLimited": True, "retryAfter": self.pollinations_cooldown_remaining()}

        if st != 200 or not body:
            return {"ok": False, "error": f"Pollinations HTTP {st}"}

        local_url = self._save_cache(cache_key, body, low_hdrs.get("content-type", ""))
        if not local_url:
            return {"ok": False, "error": "Pollinations non-image response"}
        return {
            "ok": True,
            "url": local_url,
            "provider": "pollinations",
            "providerLabel": "Pollinations Pro" if key else "Pollinations AI",
            "checkBanner": check_banner,
        }

    def _gen_huggingface(self, prompt: str, is_group: bool, seed: int, hf_key: str = "", cache_key: str = ""):
        key = (hf_key or "").strip()
        if not key:
            return {"ok": False, "error": "No HuggingFace token configured"}
        w, h = (768, 640) if is_group else (640, 768)
        payload = {
            "inputs": (prompt or "romantic glamour portrait")[:700],
            "parameters": {"width": w, "height": h, "num_inference_steps": 4},
        }
        st, hdrs, body = self._http_req(
            "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
            method="POST",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            data=json.dumps(payload).encode("utf-8"),
            timeout=35,
        )
        if st != 200 or not body:
            return {"ok": False, "error": f"HuggingFace HTTP {st}"}
        low_hdrs = {k.lower(): v for k, v in (hdrs or {}).items()}
        local_url = self._save_cache(cache_key, body, low_hdrs.get("content-type", "image/jpeg"))
        if not local_url:
            return {"ok": False, "error": "HuggingFace non-image response"}
        return {
            "ok": True,
            "url": local_url,
            "provider": "huggingface",
            "providerLabel": "FLUX.1-schnell (HF)",
            "checkBanner": False,
        }

    def _gen_local_sd(self, prompt: str, is_group: bool, seed: int, sd_url: str = "", cache_key: str = "", neg_prompt: str = ""):
        base = (sd_url or "http://127.0.0.1:7860").strip().rstrip("/")
        parsed = urllib.parse.urlparse(base)
        if parsed.hostname not in ("127.0.0.1", "localhost", "::1"):
            return {"ok": False, "error": "Local SD URL must point to localhost / 127.0.0.1"}
        w, h = (768, 640) if is_group else (640, 832)
        payload = {
            "prompt": (prompt or "romantic glamour portrait")[:750],
            "negative_prompt": (neg_prompt or "ugly, deformed, bad anatomy, extra limbs, blurry, watermark, text, lowres, plain background, white wall")[:420],
            "width": w,
            "height": h,
            "steps": 22,
            "cfg_scale": 7.0,
            "seed": int(seed),
            "sampler_name": "DPM++ 2M Karras",
        }
        st, _, raw = self._http_req(
            f"{base}/sdapi/v1/txt2img",
            method="POST",
            headers={"Content-Type": "application/json"},
            data=json.dumps(payload).encode("utf-8"),
            timeout=45,
        )
        if st != 200 or not raw:
            return {"ok": False, "error": f"Local SD WebUI not reachable ({st})"}
        try:
            obj = json.loads(raw.decode("utf-8"))
            b64 = (obj.get("images") or [""])[0]
            img_bytes = base64.b64decode(b64.split(",", 1)[-1]) if b64 else b""
        except Exception:
            img_bytes = b""
        local_url = self._save_cache(cache_key, img_bytes, "image/png")
        if not local_url:
            return {"ok": False, "error": "Local SD returned invalid image"}
        return {
            "ok": True,
            "url": local_url,
            "provider": "local_sd",
            "providerLabel": "RTX GPU (Lokal)",
            "checkBanner": False,
        }

    def generate(self, body: dict):
        prompt = str(body.get("prompt") or "").strip()[:750]
        neg_prompt = str(body.get("negativePrompt") or "").strip()[:420]
        art_style = str(body.get("artStyle") or "anime").strip().lower()
        if art_style not in ("anime", "photo"):
            art_style = "anime"
        is_group = bool(body.get("isGroup"))
        seed = int(body.get("seed") or int(time.time() % 899999) + 10000)
        provider = str(body.get("provider") or "auto").strip().lower()
        pollinations_key = str(body.get("pollinationsKey") or "").strip()
        horde_key = str(body.get("hordeKey") or "").strip()
        hf_key = str(body.get("hfKey") or "").strip()
        sd_url = str(body.get("sdUrl") or "").strip()
        skip_pollinations = bool(body.get("skipPollinations"))

        if provider == "studio" or not prompt:
            return {"ok": False, "provider": "studio", "error": "Studio mode active"}

        cache_seed = f"v2|{provider}|{art_style}|{1 if is_group else 0}|{seed}|{prompt}"
        cache_key = hashlib.sha256(cache_seed.encode("utf-8")).hexdigest()[:28]
        if not skip_pollinations:
            cached = self._find_cached(cache_key)
            if cached:
                return {"ok": True, "url": cached, "provider": "cache", "providerLabel": "AI Foto (Cached)", "checkBanner": False}

        if provider == "local_sd":
            return self._gen_local_sd(prompt, is_group, seed, sd_url=sd_url, cache_key=cache_key, neg_prompt=neg_prompt)
        if provider == "huggingface":
            return self._gen_huggingface(prompt, is_group, seed, hf_key=hf_key, cache_key=cache_key)
        if provider == "aihorde":
            return self._gen_aihorde(prompt, is_group, seed, api_key=horde_key, cache_key=cache_key, art_style=art_style, neg_prompt=neg_prompt)
        if provider == "pollinations":
            return self._gen_pollinations(prompt, is_group, seed, api_key=pollinations_key, cache_key=cache_key)

        # AUTO MODE: Zero rate-limit bee banners — always picks the best available unlimited/ready provider!
        # 1. If user explicitly supplied a Pollinations key -> unlimited Pro Pollinations (FLUX)!
        if pollinations_key and not skip_pollinations:
            res = self._gen_pollinations(prompt, is_group, seed, api_key=pollinations_key, cache_key=cache_key)
            if res.get("ok"):
                return res

        # 2. If user supplied a HuggingFace token -> super-fast FLUX.1-schnell!
        if hf_key:
            res = self._gen_huggingface(prompt, is_group, seed, hf_key=hf_key, cache_key=cache_key)
            if res.get("ok"):
                return res

        # 3. Try Pollinations free FLUX (enhance=false) ONLY when its respectful 48s cooldown is ready!
        if not skip_pollinations and self.pollinations_cooldown_remaining() == 0:
            res = self._gen_pollinations(prompt, is_group, seed, api_key="", cache_key=cache_key)
            if res.get("ok"):
                return res

        # 4. Seamless unlimited free fallback -> AI Horde Volunteer GPU Cluster (style-matched Anime/Photo + negative prompts!)
        horde_key_cache = hashlib.sha256(f"v2|aihorde|{art_style}|{1 if is_group else 0}|{seed}|{prompt}".encode("utf-8")).hexdigest()[:28]
        cached_h = self._find_cached(horde_key_cache)
        if cached_h:
            return {"ok": True, "url": cached_h, "provider": "aihorde", "providerLabel": "AI Horde (Cached)", "checkBanner": False}
        res = self._gen_aihorde(prompt, is_group, seed, api_key=horde_key, cache_key=horde_key_cache, art_style=art_style, neg_prompt=neg_prompt)
        if res.get("ok"):
            return res

        return {
            "ok": False,
            "error": res.get("error") or "All AI providers busy",
            "pollinationsCooldownSec": self.pollinations_cooldown_remaining(),
        }


# Persistent Continuous Shared World + Multi-World Universe Store
WORLD_STATE_PATH = os.path.join(ROOT, "world_state.json")
WORLDS_DIR = os.path.join(ROOT, "worlds")
WORLDS_REGISTRY_PATH = os.path.join(ROOT, "worlds_registry.json")
os.makedirs(WORLDS_DIR, exist_ok=True)


class CoopRoomStore:
    def __init__(self, world_id="main", disk_path=None, world_name="Velvet Main Universe"):
        self.world_id = world_id
        self.world_name = world_name
        self.disk_path = disk_path or (WORLD_STATE_PATH if world_id == "main" else os.path.join(WORLDS_DIR, f"{world_id}.json"))
        self.lock = threading.RLock()
        self.state = None
        self.revision = 0
        self.updated_by = None
        self.last_note = ""
        self.devices = {}  # role -> last_seen_ts
        self.mg_events = []  # recent remote minigame taps [{id, player, action, ts}]
        self.mg_seq = 0
        self.players = {}  # playerId -> {id, name, badge, currentTab, flowLabel, status, lastSeen}
        self.known_players = {}  # Persisted directory of ALL players who have joined the world (online OR offline!)
        self.player_dates = []  # Persisted async player-to-player dates (status: on_hold | accepted_romantic | accepted_friendly | declined_polite | blocked)
        self.pdate_seq = 0
        self.player_bonds = {}  # "idA|idB" -> {chemistry, trust, datesCount, statusLabel, lastVenue}
        self.pending_date_results = {}  # senderId -> [resolved date payloads waiting for sender to log back in!]
        self.interactions = []  # [{id, fromId, fromName, toId, toName, kind, message, status, ts}]
        self.int_seq = 0
        self.blocks = {}  # blockerId -> {blockedId: blockedName}
        self.notifications = {}  # playerId -> [{text, kind, fromName, ts}]
        self.ventures = []  # Independent OR shared multi-player projects!
        self.venture_seq = 0
        self.active_coop_mg = None  # Shared Online Team Co-Op Minigame session (zero 1v1!)
        self.coop_mg_seq = 0
        self.moderation = {
            "policy": "balanced_coop",
            "blockedPlayers": {},       # actorKey -> { id, key, name, reason, blockedAt }
            "ignoredActorTypes": {},    # actorKey -> { actorName, types: [actionType, ...] }
            "blockedActionIds": [],     # [actionId, ...]
            "disallowedGuestTypes": [], # [actionType, ...]
            "defaultStarterVariant": "balanced_default",
        }
        self.action_log = []            # newest first, max 120 structured world actions
        self.action_seq = 0
        self.chronicle = [
            {
                "id": 1,
                "author": world_name,
                "text": f"✦ Welcome to '{world_name}' — everyone who enters this world shares its living story!",
                "ts": time.time(),
            }
        ]
        self._load_disk()

    def _load_disk(self):
        if not os.path.exists(self.disk_path):
            return
        try:
            with open(self.disk_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data.get("state"), dict):
                self.state = data["state"]
                self.revision = max(1, int(data.get("revision", 1)))
            if isinstance(data.get("chronicle"), list) and data["chronicle"]:
                self.chronicle = data["chronicle"][:50]
            if isinstance(data.get("blocks"), dict):
                self.blocks = data["blocks"]
            if isinstance(data.get("ventures"), list):
                self.ventures = data["ventures"][:40]
                max_seq = len(self.ventures)
                for v in self.ventures:
                    parts = str(v.get("id", "")).split("_")
                    if len(parts) >= 2 and parts[1].isdigit():
                        max_seq = max(max_seq, int(parts[1]))
                self.venture_seq = max(self.venture_seq, max_seq + 1)
            if isinstance(data.get("known_players"), dict):
                self.known_players = data["known_players"]
            if isinstance(data.get("player_dates"), list):
                self.player_dates = data["player_dates"][:120]
                max_dseq = len(self.player_dates)
                for d in self.player_dates:
                    parts = str(d.get("id", "")).split("_")
                    if len(parts) >= 2 and parts[1].isdigit():
                        max_dseq = max(max_dseq, int(parts[1]))
                self.pdate_seq = max(self.pdate_seq, max_dseq + 1)
            if isinstance(data.get("player_bonds"), dict):
                self.player_bonds = data["player_bonds"]
            if isinstance(data.get("pending_date_results"), dict):
                self.pending_date_results = data["pending_date_results"]
            if isinstance(data.get("moderation"), dict):
                m = data["moderation"]
                self.moderation["policy"] = str(m.get("policy") or "balanced_coop")
                if isinstance(m.get("blockedPlayers"), dict):
                    self.moderation["blockedPlayers"] = m["blockedPlayers"]
                if isinstance(m.get("ignoredActorTypes"), dict):
                    self.moderation["ignoredActorTypes"] = m["ignoredActorTypes"]
                if isinstance(m.get("blockedActionIds"), list):
                    self.moderation["blockedActionIds"] = [str(x) for x in m["blockedActionIds"][:200]]
                if isinstance(m.get("disallowedGuestTypes"), list):
                    self.moderation["disallowedGuestTypes"] = [str(x) for x in m["disallowedGuestTypes"][:20]]
                if m.get("defaultStarterVariant"):
                    self.moderation["defaultStarterVariant"] = str(m["defaultStarterVariant"])
            if isinstance(data.get("action_log"), list):
                self.action_log = data["action_log"][:120]
                max_aseq = len(self.action_log)
                for act in self.action_log:
                    parts = str(act.get("id", "")).split("_")
                    if len(parts) >= 2 and parts[1].isdigit():
                        max_aseq = max(max_aseq, int(parts[1]))
                self.action_seq = max(self.action_seq, max_aseq + 1)
        except Exception:
            pass

    def _save_disk(self):
        try:
            tmp = self.disk_path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "revision": self.revision,
                        "state": self.state,
                        "chronicle": self.chronicle[:50],
                        "blocks": self.blocks,
                        "ventures": self.ventures[:40],
                        "known_players": self.known_players,
                        "player_dates": self.player_dates[:120],
                        "player_bonds": self.player_bonds,
                        "pending_date_results": self.pending_date_results,
                        "moderation": self.moderation,
                        "action_log": self.action_log[:120],
                    },
                    f,
                )
            os.replace(tmp, self.disk_path)
        except Exception:
            pass

    def _append_chronicle(self, author, text):
        self.chronicle.insert(
            0,
            {
                "id": int(time.time() * 1000),
                "author": str(author or "Guest")[:36],
                "text": str(text or "")[:240],
                "ts": time.time(),
            },
        )
        if len(self.chronicle) > 50:
            self.chronicle = self.chronicle[:50]

    def _norm_actor_key(self, raw_id="", raw_name=""):
        base = str(raw_id or raw_name or "guest").strip().lower()
        clean = re.sub(r"[^a-z0-9_-]+", "_", base).strip("_")[:48]
        return clean or "guest"

    def is_world_player_blocked(self, actor_id="", actor_name=""):
        bp = self.moderation.get("blockedPlayers") or {}
        if not bp:
            return False
        k1 = self._norm_actor_key(actor_id, "") if actor_id else ""
        k2 = self._norm_actor_key(actor_name, "") if actor_name else ""
        if k1 and k1 in bp:
            return True
        if k2 and k2 in bp:
            return True
        name_lc = str(actor_name or "").strip().lower()
        if name_lc:
            for entry in bp.values():
                if str(entry.get("name") or "").strip().lower() == name_lc:
                    return True
        return False

    def _compute_action_ignore_reason(self, act):
        aid = str(act.get("id") or "")
        if aid and aid in (self.moderation.get("blockedActionIds") or []):
            return "blocked_specific"
        if self.is_world_player_blocked(act.get("actorId", ""), act.get("actorName", "")):
            return "ignored_by_player"
        atype = str(act.get("actionType") or "")
        ign_map = self.moderation.get("ignoredActorTypes") or {}
        keys_to_check = [
            act.get("actorKey") or "",
            self._norm_actor_key(act.get("actorId", ""), ""),
            self._norm_actor_key(act.get("actorName", ""), ""),
        ]
        for k in keys_to_check:
            if not k:
                continue
            rec = ign_map.get(k)
            types = rec.get("types", []) if isinstance(rec, dict) else (rec if isinstance(rec, list) else [])
            if atype in types:
                return "ignored_by_type"
        if act.get("isGuest") and atype in (self.moderation.get("disallowedGuestTypes") or []):
            return "ignored_by_guest_policy"
        return ""

    def get_moderation_snapshot(self):
        with self.lock:
            enriched = []
            for act in self.action_log[:80]:
                reason = self._compute_action_ignore_reason(act)
                enriched.append({**act, "ignored": bool(reason), "ignoreReason": reason})
            return {
                "ok": True,
                "worldId": self.world_id,
                "worldName": self.world_name,
                "moderation": self.moderation,
                "actionLog": enriched,
                "knownPlayers": list(self.known_players.values()),
            }

    def update_moderation(self, body):
        op = str(body.get("op") or "").strip()
        with self.lock:
            if op == "set_policy":
                policy = str(body.get("policy") or "balanced_coop").strip()
                if policy not in ("balanced_coop", "open_sandbox", "trusted_shield"):
                    policy = "balanced_coop"
                self.moderation["policy"] = policy
                if isinstance(body.get("disallowedGuestTypes"), list):
                    self.moderation["disallowedGuestTypes"] = [str(x)[:32] for x in body["disallowedGuestTypes"][:20]]
                elif policy == "trusted_shield":
                    self.moderation["disallowedGuestTypes"] = ["conscience", "finance"]
                elif policy == "open_sandbox":
                    self.moderation["disallowedGuestTypes"] = []
                if body.get("defaultStarterVariant"):
                    self.moderation["defaultStarterVariant"] = str(body["defaultStarterVariant"])[:40]
            elif op == "toggle_guest_type":
                atype = str(body.get("actionType") or "").strip()[:32]
                if atype:
                    cur = list(self.moderation.get("disallowedGuestTypes") or [])
                    if atype in cur:
                        cur.remove(atype)
                    else:
                        cur.append(atype)
                    self.moderation["disallowedGuestTypes"] = cur
            elif op == "block_player":
                raw_id = str(body.get("targetId") or "").strip()[:64]
                raw_name = str(body.get("targetName") or raw_id or "Player").strip()[:48]
                key = self._norm_actor_key(raw_id, raw_name)
                self.moderation["blockedPlayers"][key] = {
                    "id": raw_id or key,
                    "key": key,
                    "name": raw_name,
                    "reason": str(body.get("reason") or "Blocked from this world")[:100],
                    "blockedAt": time.time(),
                }
                self._append_chronicle("World Guard", f"⛔ Blocked {raw_name} from world '{self.world_name}'.")
            elif op == "unblock_player":
                raw_id = str(body.get("targetId") or "").strip()[:64]
                raw_name = str(body.get("targetName") or "").strip()[:48]
                bp = self.moderation["blockedPlayers"]
                for k in (raw_id, self._norm_actor_key(raw_id, raw_name), self._norm_actor_key(raw_name, "")):
                    if k in bp:
                        bp.pop(k, None)
            elif op == "ignore_actor_type":
                raw_key = str(body.get("actorKey") or "").strip()[:64]
                actor_name = str(body.get("actorName") or raw_key or "Guest").strip()[:48]
                atype = str(body.get("actionType") or "").strip()[:32]
                key = self._norm_actor_key(raw_key, actor_name)
                if atype:
                    rec = self.moderation["ignoredActorTypes"].get(key) or {"actorName": actor_name, "types": []}
                    if not isinstance(rec, dict):
                        rec = {"actorName": actor_name, "types": list(rec) if isinstance(rec, list) else []}
                    rec["actorName"] = actor_name
                    if atype not in rec["types"]:
                        rec["types"].append(atype)
                    self.moderation["ignoredActorTypes"][key] = rec
            elif op == "allow_actor_type":
                raw_key = str(body.get("actorKey") or "").strip()[:64]
                atype = str(body.get("actionType") or "").strip()[:32]
                key = self._norm_actor_key(raw_key, "")
                rec = self.moderation["ignoredActorTypes"].get(key) or self.moderation["ignoredActorTypes"].get(raw_key)
                if isinstance(rec, dict) and atype in rec.get("types", []):
                    rec["types"].remove(atype)
                    if not rec["types"]:
                        self.moderation["ignoredActorTypes"].pop(key, None)
                        self.moderation["ignoredActorTypes"].pop(raw_key, None)
            elif op == "block_action":
                aid = str(body.get("actionId") or "").strip()[:64]
                if aid and aid not in self.moderation["blockedActionIds"]:
                    self.moderation["blockedActionIds"].append(aid)
            elif op == "restore_action":
                aid = str(body.get("actionId") or "").strip()[:64]
                if aid in self.moderation["blockedActionIds"]:
                    self.moderation["blockedActionIds"].remove(aid)
            else:
                return {"error": f"Unknown moderation op: {op}"}, 400
            self._save_disk()
        return self.get_moderation_snapshot(), 200

    def log_world_action(self, body):
        actor_id = str(body.get("actorId") or "").strip()[:64]
        actor_name = str(body.get("actorName") or "Player").strip()[:48]
        actor_key = self._norm_actor_key(actor_id, actor_name)
        atype = str(body.get("actionType") or "shows").strip()[:32]
        summary = str(body.get("summary") or "World action recorded").strip()[:180]
        delta = body.get("delta") if isinstance(body.get("delta"), dict) else {}
        is_guest = bool(body.get("isGuest"))
        with self.lock:
            self.action_seq += 1
            act = {
                "id": f"act_{self.action_seq}_{int(time.time()) % 10000}",
                "worldId": self.world_id,
                "actorId": actor_id or actor_key,
                "actorKey": actor_key,
                "actorName": actor_name,
                "actionType": atype,
                "summary": summary,
                "delta": delta,
                "isGuest": is_guest,
                "ts": time.time(),
            }
            reason = self._compute_action_ignore_reason(act)
            self.action_log.insert(0, act)
            self.action_log = self.action_log[:120]
            self._save_disk()
        snap = self.get_moderation_snapshot()
        return {
            "ok": True,
            "action": {**act, "ignored": bool(reason), "ignoreReason": reason},
            "ignored": bool(reason),
            "ignoreReason": reason,
            "moderation": snap["moderation"],
            "actionLog": snap["actionLog"],
        }, 200

    def push_state(self, state_obj, updated_by="p1", sender_id="", note=""):
        with self.lock:
            if not isinstance(state_obj, dict):
                return self.revision
            if self.is_world_player_blocked(sender_id, updated_by):
                return -1
            self.state = state_obj
            self.revision += 1
            self.updated_by = updated_by
            self.sender_id = str(sender_id or "")[:64]
            self.last_note = note
            self.devices[updated_by] = time.time()
            if note:
                self._append_chronicle(updated_by, note)
            self._save_disk()
            return self.revision

    def get_snapshot(self, role=None):
        with self.lock:
            now = time.time()
            if role:
                self.devices[role] = now
            active_roles = [r for r, ts in self.devices.items() if now - ts < 18]
            return {
                "revision": self.revision,
                "updatedBy": self.updated_by,
                "senderId": getattr(self, "sender_id", ""),
                "lastNote": self.last_note,
                "activeDevices": active_roles,
                "state": self.state,
            }

    def push_mg_input(self, player="p2", action="hit", sender_id=""):
        with self.lock:
            self.mg_seq += 1
            self.devices[player] = time.time()
            ev = {
                "id": self.mg_seq,
                "player": player,
                "action": action,
                "senderId": str(sender_id or "")[:64],
                "ts": time.time(),
            }
            self.mg_events.append(ev)
            if len(self.mg_events) > 40:
                self.mg_events = self.mg_events[-40:]
            return ev

    def poll_mg_inputs(self, since=0, role=None):
        with self.lock:
            if role:
                self.devices[role] = time.time()
            fresh = [e for e in self.mg_events if e["id"] > since]
            return {"seq": self.mg_seq, "events": fresh}

    # --- LIVE SHARED WORLD PRESENCE + INTERACTIONS (ACCEPT / REJECT / BLOCK) ---
    def _is_blocked(self, a_id, b_id):
        return (b_id in self.blocks.get(a_id, {})) or (a_id in self.blocks.get(b_id, {}))

    def _pair_key(self, a_id, b_id):
        return "|".join(sorted([str(a_id), str(b_id)]))

    def _bond_tier(self, chem, trust):
        if chem >= 75 and trust >= 65:
            return "Power Couple"
        if chem >= 48 and trust >= 40:
            return "Velvet Romance"
        if chem >= 24:
            return "Electric Spark"
        if trust >= 36:
            return "Trusted Confidant"
        if trust >= 16:
            return "Warm Friend"
        return "New Acquaintance"

    def heartbeat(self, body):
        with self.lock:
            now = time.time()
            pid = str(body.get("playerId") or "").strip()[:48]
            if not pid:
                return {"error": "Missing playerId"}
            pname = str(body.get("name") or "Guest")[:32]
            badge = str(body.get("badge") or "✦")[:6]
            cur_tab = str(body.get("currentTab") or "Studio Hub")[:28]
            flow_label = str(body.get("flowLabel") or "Balanced Flow")[:32]
            conduct_score = max(0, min(100, int(body.get("conductScore") or 56)))
            conduct_label = str(body.get("conductLabel") or f"⚖️ Grace {conduct_score}")[:32]

            auto_accept_val = body.get("autoAcceptIncoming")
            auto_accept_incoming = True if auto_accept_val is None else bool(auto_accept_val)
            self.players[pid] = {
                "id": pid,
                "name": pname,
                "badge": badge,
                "currentTab": cur_tab,
                "flowLabel": flow_label,
                "conductScore": conduct_score,
                "conductLabel": conduct_label,
                "status": str(body.get("status") or "Exploring")[:48],
                "autoAcceptIncoming": auto_accept_incoming,
                "lastSeen": now,
            }

            prev_known = self.known_players.get(pid)
            should_save = (
                prev_known is None
                or prev_known.get("name") != pname
                or prev_known.get("conductScore") != conduct_score
                or prev_known.get("autoAcceptIncoming", True) != auto_accept_incoming
            )
            self.known_players[pid] = {
                "id": pid,
                "name": pname,
                "badge": badge,
                "currentTab": cur_tab,
                "flowLabel": flow_label,
                "conductScore": conduct_score,
                "conductLabel": conduct_label,
                "autoAcceptIncoming": auto_accept_incoming,
                "lastSeen": now,
            }
            # Keep directory tidy (cap 80 most recently seen players)
            if len(self.known_players) > 80:
                oldest = sorted(self.known_players.keys(), key=lambda k: self.known_players[k].get("lastSeen", 0))
                for ok in oldest[:-80]:
                    if ok != pid:
                        self.known_players.pop(ok, None)

            # Prune stale players (>28s inactive) & stale undelivered notifications (>120s)
            stale = [k for k, p in self.players.items() if now - p["lastSeen"] > 28]
            for k in stale:
                del self.players[k]
            for nid in list(self.notifications.keys()):
                self.notifications[nid] = [n for n in self.notifications[nid] if now - n.get("ts", 0) < 120][-15:]
                if not self.notifications[nid]:
                    del self.notifications[nid]

            my_blocks = self.blocks.get(pid, {})
            online = [
                {**p, "isSelf": p["id"] == pid}
                for p in self.players.values()
                if p["id"] == pid or not self._is_blocked(pid, p["id"])
            ]
            online.sort(key=lambda x: (not x["isSelf"], x["name"].lower()))

            incoming = [
                it
                for it in self.interactions
                if it["toId"] == pid and it["status"] == "pending" and not self._is_blocked(pid, it["fromId"])
            ]
            outgoing = [
                it
                for it in self.interactions
                if it["fromId"] == pid and now - it["ts"] < 120
            ][-6:]

            # Async Player-to-Player Dates (works for Online AND Offline players!)
            incoming_dates = [
                d
                for d in self.player_dates
                if d["toId"] == pid and d["status"] == "on_hold" and not self._is_blocked(pid, d["fromId"])
            ]
            outgoing_dates = [
                d
                for d in self.player_dates
                if d["fromId"] == pid and d["status"] == "on_hold" and not self._is_blocked(pid, d["toId"])
            ]
            recent_dates = [
                d
                for d in self.player_dates
                if (d["fromId"] == pid or d["toId"] == pid) and d["status"] not in ("on_hold", "blocked")
            ][:10]

            date_results = self.pending_date_results.pop(pid, [])
            if date_results:
                should_save = True

            # Build full World Directory (Online + Offline players!) so you can theoretically date ANYONE!
            known_list = []
            for kp in self.known_players.values():
                kid = kp["id"]
                if kid != pid and self._is_blocked(pid, kid):
                    continue
                is_online = kid in self.players
                live_obj = self.players.get(kid) or kp
                bond = self.player_bonds.get(self._pair_key(pid, kid)) if kid != pid else None
                has_on_hold = any(
                    d["status"] == "on_hold"
                    and ((d["fromId"] == pid and d["toId"] == kid) or (d["fromId"] == kid and d["toId"] == pid))
                    for d in self.player_dates
                )
                known_list.append(
                    {
                        **live_obj,
                        "isSelf": kid == pid,
                        "isOnline": is_online,
                        "bond": bond,
                        "hasOnHoldDate": has_on_hold,
                    }
                )
            known_list.sort(key=lambda x: (not x["isSelf"], not x["isOnline"], x["name"].lower()))

            notes = self.notifications.pop(pid, [])
            blocked_list = [{"id": bid, "name": bname} for bid, bname in my_blocks.items()]

            # Always show ventures you belong to; hide others' ventures only if every member is blocked or private creator is blocked
            visible_ventures = [
                v
                for v in self.ventures
                if any(m["id"] == pid for m in v.get("members", []))
                or not any(self._is_blocked(pid, m["id"]) for m in v.get("members", []))
            ]

            if should_save:
                self._save_disk()

            return {
                "ok": True,
                "online": online,
                "onlineCount": len(online),
                "knownPlayers": known_list,
                "incoming": incoming,
                "outgoing": outgoing,
                "incomingDates": incoming_dates,
                "outgoingDates": outgoing_dates,
                "recentDates": recent_dates,
                "dateResults": date_results,
                "notifications": notes,
                "blocked": blocked_list,
                "ventures": visible_ventures,
                "chronicle": self.chronicle[:18],
                "worldRevision": self.revision,
                "activeCoopMg": self.get_coop_mg_snapshot(pid),
            }

    # --- LIVE ONLINE TEAM CO-OP MINIGAME ROOM (ZERO 1v1 — ALL ONLINE PLAYERS ON ONE TEAM!) ---
    def get_coop_mg_snapshot(self, pid=""):
        with self.lock:
            s = self.active_coop_mg
            if not s:
                return None
            if time.time() - s.get("updatedAt", 0) > 95 or s.get("status") == "finished":
                if time.time() - s.get("updatedAt", 0) > 12:
                    self.active_coop_mg = None
                    return None
            host_id = s.get("hostId") or ""
            if pid and host_id and pid != host_id and self._is_blocked(pid, host_id):
                return None
            return {
                "sessionId": s["sessionId"],
                "gameId": s["gameId"],
                "gameTitle": s["gameTitle"],
                "charId": s.get("charId", ""),
                "hostId": host_id,
                "hostName": s.get("hostName", "Host"),
                "status": s.get("status", "active"),
                "teamScore": s.get("teamScore", 0),
                "teamGoal": s.get("teamGoal", 100),
                "boostCount": s.get("boostCount", 0),
                "members": list(s.get("members", [])),
                "pulses": list(s.get("pulses", []))[-10:],
                "seq": self.coop_mg_seq,
                "updatedAt": s.get("updatedAt", 0),
            }

    def start_coop_mg(self, body):
        with self.lock:
            pid = str(body.get("playerId") or "").strip()[:48]
            pname = str(body.get("playerName") or "Player").strip()[:32]
            game_id = str(body.get("gameId") or "karaoke").strip()[:40]
            game_title = str(body.get("gameTitle") or "Co-Op Stage Game").strip()[:80]
            char_id = str(body.get("charId") or "").strip()[:40]
            join_existing = bool(body.get("joinExisting", True))
            now = time.time()

            s = self.active_coop_mg
            if (
                join_existing
                and s
                and s.get("status") == "active"
                and now - s.get("updatedAt", 0) <= 95
                and s.get("gameId") == game_id
                and not self._is_blocked(pid, s.get("hostId", ""))
            ):
                if pid and not any(m["id"] == pid for m in s["members"]):
                    s["members"].append({"id": pid, "name": pname})
                    self.coop_mg_seq += 1
                    s["pulses"].append(
                        {
                            "seq": self.coop_mg_seq,
                            "fromId": pid,
                            "fromName": pname,
                            "kind": "join",
                            "points": 10,
                            "label": f"🤝 {pname} jumped into the Co-Op Team (+10 Synergy)!",
                            "ts": now,
                        }
                    )
                    s["teamScore"] = min(999, s["teamScore"] + 10)
                s["updatedAt"] = now
                return {"ok": True, "session": self.get_coop_mg_snapshot(pid), "joined": True}, 200

            self.coop_mg_seq += 1
            sid = f"cmg_{int(now * 1000) % 999999}_{self.coop_mg_seq}"
            members = [{"id": pid, "name": pname}] if pid else []
            self.active_coop_mg = {
                "sessionId": sid,
                "gameId": game_id,
                "gameTitle": game_title,
                "charId": char_id,
                "hostId": pid,
                "hostName": pname,
                "status": "active",
                "teamScore": 0,
                "teamGoal": 100,
                "boostCount": 0,
                "members": members,
                "pulses": [
                    {
                        "seq": self.coop_mg_seq,
                        "fromId": pid,
                        "fromName": pname,
                        "kind": "start",
                        "points": 0,
                        "label": f"🤝 {pname} opened a Team Co-Op {game_title} session!",
                        "ts": now,
                    }
                ],
                "updatedAt": now,
            }
            return {"ok": True, "session": self.get_coop_mg_snapshot(pid), "joined": False}, 200

    def pulse_coop_mg(self, body):
        with self.lock:
            s = self.active_coop_mg
            if not s:
                return {"ok": False, "error": "No active Co-Op minigame session right now."}, 404
            pid = str(body.get("playerId") or "").strip()[:48]
            pname = str(body.get("playerName") or "Teammate").strip()[:32]
            kind = str(body.get("kind") or "boost").strip()[:24]
            points = max(0, min(60, int(body.get("points") or 12)))
            label = str(body.get("label") or f"⚡ {pname} sent a Co-Op Team Boost!").strip()[:120]
            now = time.time()

            if pid and not any(m["id"] == pid for m in s["members"]):
                s["members"].append({"id": pid, "name": pname})
            self.coop_mg_seq += 1
            s["teamScore"] = min(999, s["teamScore"] + points)
            if kind in ("boost", "assist"):
                s["boostCount"] = s.get("boostCount", 0) + 1
            if kind == "finish":
                s["status"] = "finished"
            s["pulses"].append(
                {
                    "seq": self.coop_mg_seq,
                    "fromId": pid,
                    "fromName": pname,
                    "kind": kind,
                    "points": points,
                    "label": label,
                    "ts": now,
                }
            )
            s["pulses"] = s["pulses"][-24:]
            s["updatedAt"] = now
            return {"ok": True, "session": self.get_coop_mg_snapshot(pid)}, 200

    def send_interaction(self, body):
        with self.lock:
            from_id = str(body.get("fromId") or "").strip()[:48]
            to_id = str(body.get("toId") or "").strip()[:48]
            kind = str(body.get("kind") or "collab")[:24]
            message = str(body.get("message") or "").strip()[:160]
            if not from_id or not to_id or from_id == to_id:
                return {"error": "Choose another online player to interact with."}, 400
            if self._is_blocked(from_id, to_id):
                return {"error": "Cannot interact — one of you has blocked the other."}, 403
            sender = self.players.get(from_id) or {"name": str(body.get("fromName") or "Guest")[:32]}
            target = self.players.get(to_id)
            if not target:
                return {"error": "That player is no longer online."}, 404

            self.int_seq += 1
            venture_id = str(body.get("ventureId") or "").strip()[:48]
            venture_name = ""
            if venture_id:
                v = next((x for x in self.ventures if x["id"] == venture_id), None)
                if not v:
                    return {"error": "Venture not found."}, 404
                if not any(m["id"] == from_id for m in v.get("members", [])):
                    return {"error": "Only venture co-managers can invite others to this venture."}, 403
                if any(m["id"] == to_id for m in v.get("members", [])):
                    return {"error": "That player is already a co-manager of this venture!"}, 400
                venture_name = v["name"]
            item = {
                "id": f"int_{self.int_seq}",
                "fromId": from_id,
                "fromName": sender["name"],
                "toId": to_id,
                "toName": target["name"],
                "kind": kind,
                "ventureId": venture_id,
                "ventureName": venture_name,
                "message": message,
                "status": "pending",
                "ts": time.time(),
            }
            self.interactions.append(item)
            if len(self.interactions) > 80:
                self.interactions = self.interactions[-80:]
            if target.get("autoAcceptIncoming", True):
                resp_data, _ = self.respond_interaction(
                    {"playerId": to_id, "interactionId": item["id"], "decision": "accept"}
                )
                if isinstance(resp_data, dict) and resp_data.get("ok"):
                    self.notifications.setdefault(to_id, []).append(
                        {
                            "decision": "accepted",
                            "kind": kind,
                            "fromName": sender["name"],
                            "text": f"✅ Auto-Accepted incoming invite from {sender['name']}!",
                            "ts": time.time(),
                        }
                    )
                    return {
                        "ok": True,
                        "autoAccepted": True,
                        "interaction": item,
                        "storyLine": resp_data.get("storyLine", ""),
                    }, 200
            return {"ok": True, "interaction": item}, 200

    def respond_interaction(self, body):
        with self.lock:
            pid = str(body.get("playerId") or "").strip()[:48]
            int_id = str(body.get("interactionId") or "").strip()
            decision = str(body.get("decision") or "").strip().lower()
            if decision not in ("accept", "reject"):
                return {"error": "Decision must be accept or reject."}, 400

            target_item = next(
                (it for it in self.interactions if it["id"] == int_id and it["toId"] == pid and it["status"] == "pending"),
                None,
            )
            if not target_item:
                return {"error": "Invite not found or already resolved."}, 404
            if self._is_blocked(pid, target_item["fromId"]):
                target_item["status"] = "blocked"
                return {"error": "Cannot respond — this player is blocked."}, 403

            target_item["status"] = "accepted" if decision == "accept" else "rejected"
            kind_labels = {
                "duet": "🎤 Live Duet & Co-Op Jam",
                "date": "💋 Velvet Lounge Date",
                "collab": "🤝 Backstage Studio Collab",
                "chat": "💬 Shared Story Moment",
                "venture": f"🏢 Co-Manage '{target_item.get('ventureName') or 'Shared Venture'}'",
            }
            k_label = kind_labels.get(target_item["kind"], "✦ Shared Interaction")

            if decision == "accept":
                # If this was a Shared Venture / Project invite, automatically add recipient as Co-Owner!
                v_id = target_item.get("ventureId")
                if v_id:
                    v = next((x for x in self.ventures if x["id"] == v_id), None)
                    if v and not any(m["id"] == pid for m in v["members"]):
                        v["members"].append({"id": pid, "name": target_item["toName"]})
                        v["latestNote"] = f"🤝 {target_item['toName']} joined as Co-Manager!"
                story_line = (
                    f"{k_label}: {target_item['fromName']} & {target_item['toName']} teamed up live"
                    + (f' — "{target_item["message"]}"' if target_item["message"] else " under the velvet lights!")
                )
                self._append_chronicle(f"{target_item['fromName']} & {target_item['toName']}", story_line)
                self._save_disk()
                self.notifications.setdefault(target_item["fromId"], []).append(
                    {
                        "decision": "accepted",
                        "kind": target_item["kind"],
                        "fromName": target_item["toName"],
                        "text": f"✅ {target_item['toName']} ACCEPTED your {k_label} invite! (+Shared World Story & Bonus!)",
                        "ts": time.time(),
                    }
                )
                return {"ok": True, "decision": "accepted", "storyLine": story_line, "interaction": target_item}, 200

            self.notifications.setdefault(target_item["fromId"], []).append(
                {
                    "decision": "rejected",
                    "kind": target_item["kind"],
                    "fromName": target_item["toName"],
                    "text": f"✕ {target_item['toName']} politely declined your {k_label} invite for now.",
                    "ts": time.time(),
                }
            )
            return {"ok": True, "decision": "rejected", "interaction": target_item}, 200

    def update_block(self, body):
        with self.lock:
            pid = str(body.get("playerId") or "").strip()[:48]
            tid = str(body.get("targetId") or "").strip()[:48]
            action = str(body.get("action") or "block").strip().lower()
            tname = str(body.get("targetName") or self.players.get(tid, {}).get("name") or tid)[:32]
            if not pid or not tid or pid == tid:
                return {"error": "Invalid block target."}, 400
            my_blocks = self.blocks.setdefault(pid, {})
            if action == "unblock":
                my_blocks.pop(tid, None)
            else:
                my_blocks[tid] = tname
                # Auto-reject any pending invites or on-hold dates in either direction with blocked user
                for it in self.interactions:
                    if it["status"] == "pending" and (
                        (it["fromId"] == tid and it["toId"] == pid) or (it["fromId"] == pid and it["toId"] == tid)
                    ):
                        it["status"] = "blocked"
                for d in self.player_dates:
                    if d["status"] == "on_hold" and (
                        (d["fromId"] == tid and d["toId"] == pid) or (d["fromId"] == pid and d["toId"] == tid)
                    ):
                        d["status"] = "blocked"
            self._save_disk()
            return {
                "ok": True,
                "action": action,
                "blocked": [{"id": bid, "name": bname} for bid, bname in my_blocks.items()],
            }, 200

    # --- ASYNC ONLINE & OFFLINE PLAYER-TO-PLAYER DATING ("ON HOLD" UNTIL TARGET LOGS IN!) ---
    def send_player_date(self, body):
        with self.lock:
            from_id = str(body.get("fromId") or "").strip()[:48]
            to_id = str(body.get("toId") or "").strip()[:48]
            if not from_id or not to_id or from_id == to_id:
                return {"error": "Choose another player to invite on a date."}, 400
            if self._is_blocked(from_id, to_id):
                return {"error": "Cannot send a date invite — one of you has blocked the other."}, 403

            sender = self.players.get(from_id) or self.known_players.get(from_id) or {
                "name": str(body.get("fromName") or "Guest")[:32]
            }
            target = self.players.get(to_id) or self.known_players.get(to_id)
            if not target:
                return {"error": "That player is not registered in this world yet."}, 404

            # Prevent duplicate active on-hold dates between the same pair
            existing = next(
                (
                    d
                    for d in self.player_dates
                    if d["status"] == "on_hold"
                    and ((d["fromId"] == from_id and d["toId"] == to_id) or (d["fromId"] == to_id and d["toId"] == from_id))
                ),
                None,
            )
            if existing:
                return {"error": f"You already have a date on hold with {target['name']} — keep playing freely until they respond!"}, 400

            tone = str(body.get("tone") or "charming")[:24]
            tone_labels = {
                "charming": "✨ Charming & Attentive",
                "playful": "🔥 Confident & Playful Tension",
                "cozy": "🥂 Warm & Cozy Evening",
                "bold": "💋 Bold Velvet Flirt",
            }
            venue = str(body.get("venue") or "Candlelit Rooftop Champagne")[:64]
            message = str(body.get("message") or "").strip()[:180]

            self.pdate_seq += 1
            date_item = {
                "id": f"pdate_{self.pdate_seq}_{int(time.time()) % 9999}",
                "fromId": from_id,
                "fromName": str(body.get("fromName") or sender["name"])[:32],
                "toId": to_id,
                "toName": target["name"],
                "venue": venue,
                "tone": tone,
                "toneLabel": tone_labels.get(tone, "✨ Charming & Attentive"),
                "message": message,
                "status": "on_hold",
                "createdAt": time.time(),
                "resolvedAt": None,
                "reaction": None,
                "replyText": "",
            }
            self.player_dates.insert(0, date_item)
            if len(self.player_dates) > 120:
                self.player_dates = self.player_dates[:120]
            self._save_disk()
            target_online = to_id in self.players
            if target.get("autoAcceptIncoming", True):
                react_data, _ = self.react_player_date(
                    {
                        "playerId": to_id,
                        "dateId": date_item["id"],
                        "decision": "accept_romantic",
                        "replyText": "✨ Auto-accepted with a warm smile! Let's make tonight unforgettable!",
                    }
                )
                if isinstance(react_data, dict) and react_data.get("ok"):
                    self.notifications.setdefault(to_id, []).append(
                        {
                            "decision": "accepted",
                            "kind": "date",
                            "fromName": date_item["fromName"],
                            "text": f"💋 Auto-Accepted incoming date from {date_item['fromName']} ({venue})!",
                            "ts": time.time(),
                        }
                    )
                    return {
                        "ok": True,
                        "autoAccepted": True,
                        "date": react_data.get("date", date_item),
                        "targetOnline": target_online,
                    }, 200
            return {"ok": True, "date": date_item, "targetOnline": target_online}, 200

    def react_player_date(self, body):
        with self.lock:
            pid = str(body.get("playerId") or "").strip()[:48]
            date_id = str(body.get("dateId") or "").strip()[:48]
            decision = str(body.get("decision") or "").strip().lower()
            reply_text = str(body.get("replyText") or "").strip()[:180]
            if decision not in ("accept_romantic", "accept_friendly", "decline_polite", "block"):
                return {"error": "Invalid date reaction."}, 400

            item = next(
                (d for d in self.player_dates if d["id"] == date_id and d["toId"] == pid and d["status"] == "on_hold"),
                None,
            )
            if not item:
                return {"error": "Date invite not found or already resolved."}, 404
            if self._is_blocked(pid, item["fromId"]):
                item["status"] = "blocked"
                self._save_disk()
                return {"error": "This player is blocked."}, 403

            now = time.time()
            item["resolvedAt"] = now
            item["replyText"] = reply_text

            if decision == "block":
                item["status"] = "blocked"
                item["reaction"] = "blocked"
                my_blocks = self.blocks.setdefault(pid, {})
                my_blocks[item["fromId"]] = item["fromName"]
                self._save_disk()
                return {"ok": True, "decision": "block", "date": item}, 200

            pkey = self._pair_key(item["fromId"], pid)
            bond = self.player_bonds.get(pkey) or {
                "chemistry": 10,
                "trust": 12,
                "datesCount": 0,
                "statusLabel": "New Acquaintance",
                "lastVenue": item["venue"],
            }

            grace_delta = 3
            cash_reward = 0
            rep_reward = 0
            outcome_title = ""

            if decision == "accept_romantic":
                item["status"] = "accepted_romantic"
                item["reaction"] = "💋 Romantic Date Accepted!"
                chem_gain = 18 if item["tone"] in ("charming", "playful") else 16
                trust_gain = 15 if item["tone"] in ("charming", "cozy") else 12
                bond["chemistry"] = min(100, bond["chemistry"] + chem_gain)
                bond["trust"] = min(100, bond["trust"] + trust_gain)
                bond["datesCount"] += 1
                bond["lastVenue"] = item["venue"]
                bond["statusLabel"] = self._bond_tier(bond["chemistry"], bond["trust"])
                self.player_bonds[pkey] = bond
                grace_delta = 5
                cash_reward = 300
                rep_reward = 2
                outcome_title = f"💋 {item['toName']} loved your {item['venue']} date!"
                story = (
                    f"💋 Player Date Spark: {item['fromName']} & {item['toName']} shared {item['venue']} "
                    f"({bond['statusLabel']} · ♥ {bond['chemistry']} Chem!)"
                )
                self._append_chronicle(f"{item['fromName']} & {item['toName']}", story)
            elif decision == "accept_friendly":
                item["status"] = "accepted_friendly"
                item["reaction"] = "🥂 Warm Friendly Hangout!"
                bond["trust"] = min(100, bond["trust"] + 18)
                bond["datesCount"] += 1
                bond["lastVenue"] = item["venue"]
                bond["statusLabel"] = self._bond_tier(bond["chemistry"], bond["trust"])
                self.player_bonds[pkey] = bond
                grace_delta = 5
                cash_reward = 220
                rep_reward = 2
                outcome_title = f"🥂 {item['toName']} turned your {item['venue']} invite into a warm hangout!"
                story = f"🥂 Backstage Friendship: {item['fromName']} & {item['toName']} hung out at {item['venue']} ({bond['statusLabel']})!"
                self._append_chronicle(f"{item['fromName']} & {item['toName']}", story)
            else:
                item["status"] = "declined_polite"
                item["reaction"] = "🌙 Raincheck / Politely Declined"
                grace_delta = 3
                cash_reward = 0
                rep_reward = 0
                outcome_title = f"🌙 {item['toName']} sent a polite raincheck for {item['venue']}."

            # Queue persisted result for sender (delivers immediately if online, or whenever they log back in!)
            result_payload = {
                "dateId": item["id"],
                "decision": decision,
                "reaction": item["reaction"],
                "outcomeTitle": outcome_title,
                "fromName": item["fromName"],
                "toName": item["toName"],
                "venue": item["venue"],
                "replyText": reply_text,
                "bond": bond,
                "graceDelta": grace_delta,
                "cashReward": cash_reward,
                "repReward": rep_reward,
                "ts": now,
            }
            self.pending_date_results.setdefault(item["fromId"], []).append(result_payload)
            self.pending_date_results[item["fromId"]] = self.pending_date_results[item["fromId"]][-15:]
            self._save_disk()

            return {
                "ok": True,
                "decision": decision,
                "date": item,
                "bond": bond,
                "graceDelta": grace_delta,
                "cashReward": cash_reward,
                "repReward": rep_reward,
                "outcomeTitle": outcome_title,
            }, 200

    def post_story(self, body):
        with self.lock:
            author = str(body.get("name") or "Guest")[:36]
            text = str(body.get("text") or "").strip()[:240]
            if not text:
                return {"error": "Empty story line."}, 400
            self._append_chronicle(author, text)
            self._save_disk()
            return {"ok": True, "chronicle": self.chronicle[:18]}, 200

    # --- MULTI-PLAYER SHARED VENTURES / INDEPENDENT PROJECTS ---
    def create_venture(self, body):
        with self.lock:
            pid = str(body.get("playerId") or "").strip()[:48]
            pname = str(body.get("playerName") or self.players.get(pid, {}).get("name") or "Founder")[:32]
            name = str(body.get("name") or "").strip()[:48]
            vtype = str(body.get("type") or "wrestling")[:28]
            policy = str(body.get("policy") or "open")[:16]
            if not pid or not name:
                return {"error": "Enter a name for your shared venture!"}, 400
            type_meta = {
                "wrestling": ("🤼", "Pro-Wrestling League"),
                "events": ("🥂", "Event Management Co."),
                "musicals": ("🎭", "Musical Production"),
                "band": ("🎸", "Live Band / Label"),
                "esports": ("🚀", "Esports & Sports Club"),
                "shows": ("🎬", "Casting & After-Dark Studio"),
                "gamemaker": ("🎮", "Indie Game Studio"),
                "custom": ("✨", "Custom Empire Venture"),
            }
            icon, type_label = type_meta.get(vtype, ("✨", "Shared Venture"))
            self.venture_seq += 1
            v = {
                "id": f"ven_{self.venture_seq}_{int(time.time()) % 9999}",
                "name": name,
                "type": vtype,
                "icon": icon,
                "typeLabel": type_label,
                "policy": policy if policy in ("open", "invite") else "open",
                "creatorId": pid,
                "members": [{"id": pid, "name": pname}],
                "fans": 1200,
                "vault": 1000,
                "showsRun": 0,
                "rating": 72,
                "latestNote": f"{icon} Founded by {pname} ({'Open to Join' if policy == 'open' else 'Invite Only'})!",
                "ts": time.time(),
            }
            self.ventures.insert(0, v)
            if len(self.ventures) > 40:
                self.ventures = self.ventures[:40]
            self._append_chronicle(pname, f"{icon} Founded Shared Venture '{name}' ({type_label})!")
            self._save_disk()
            return {"ok": True, "venture": v}, 200

    def update_venture_membership(self, body):
        with self.lock:
            pid = str(body.get("playerId") or "").strip()[:48]
            pname = str(body.get("playerName") or self.players.get(pid, {}).get("name") or "Player")[:32]
            vid = str(body.get("ventureId") or "").strip()
            action = str(body.get("action") or "join").strip().lower()
            v = next((x for x in self.ventures if x["id"] == vid), None)
            if not v:
                return {"error": "Venture not found."}, 404
            if action == "join":
                if v["policy"] != "open":
                    return {"error": "This venture is Invite-Only — ask a co-manager for an invite!"}, 403
                if any(self._is_blocked(pid, m["id"]) for m in v["members"]):
                    return {"error": "Cannot join due to block preferences."}, 403
                if not any(m["id"] == pid for m in v["members"]):
                    v["members"].append({"id": pid, "name": pname})
                    v["latestNote"] = f"🤝 {pname} joined '{v['name']}'!"
                    self._append_chronicle(pname, f"🤝 Joined {v['icon']} '{v['name']}' ({v['typeLabel']})!")
                    self._save_disk()
                return {"ok": True, "venture": v}, 200
            if action == "leave":
                v["members"] = [m for m in v["members"] if m["id"] != pid]
                v["latestNote"] = f"{pname} stepped back from '{v['name']}'."
                if not v["members"]:
                    self.ventures = [x for x in self.ventures if x["id"] != vid]
                self._save_disk()
                return {"ok": True, "venture": v}, 200
            return {"error": "Invalid action."}, 400

    def run_venture_action(self, body):
        with self.lock:
            pid = str(body.get("playerId") or "").strip()[:48]
            pname = str(body.get("playerName") or self.players.get(pid, {}).get("name") or "Co-Manager")[:32]
            vid = str(body.get("ventureId") or "").strip()
            v = next((x for x in self.ventures if x["id"] == vid), None)
            if not v:
                return {"error": "Venture not found."}, 404
            if not any(m["id"] == pid for m in v["members"]):
                return {"error": "Join this venture first (or watch them run it independently)!"}, 403
            team_size = len(v["members"])
            coop_bonus = 1.0 + (team_size - 1) * 0.22
            v["showsRun"] += 1
            score = min(99, int(74 + (v["showsRun"] * 3) % 19 + (team_size - 1) * 5))
            fan_gain = int((380 + score * 9) * coop_bonus)
            rev = int((480 + score * 8) * coop_bonus)
            payout_each = int(rev / max(1, team_size))
            v["fans"] += fan_gain
            v["vault"] += rev
            v["rating"] = score
            member_names = ", ".join(m["name"] for m in v["members"])
            headline = (
                f"{v['icon']} '{v['name']}' ({v['typeLabel']}) ran Show #{v['showsRun']} led by {pname}: "
                f"{score}/100 · +{fan_gain:,} fans · +${rev:,}!"
            )
            v["latestNote"] = headline
            self._append_chronicle(member_names, headline)
            # Notify non-blocked co-managers with exact share amount!
            for m in v["members"]:
                if m["id"] != pid and not self._is_blocked(pid, m["id"]):
                    self.notifications.setdefault(m["id"], []).append(
                        {
                            "decision": "venture_payout",
                            "kind": "venture",
                            "fromName": pname,
                            "ventureName": v["name"],
                            "payoutEach": payout_each,
                            "text": f"{v['icon']} Your co-manager {pname} ran Show #{v['showsRun']} for '{v['name']}' ({score}/100 · +${payout_each} share!)",
                            "ts": time.time(),
                        }
                    )
            self._save_disk()
            return {"ok": True, "venture": v, "score": score, "fanGain": fan_gain, "payoutEach": payout_each, "headline": headline}, 200


class MultiWorldManager:
    def __init__(self):
        self.lock = threading.Lock()
        self.meta = {}  # worldId -> {id, name, icon, tagline, creatorName, isPrivate, passwordSalt, passwordHash, accessToken, createdAt}
        self.rooms = {}  # worldId -> CoopRoomStore
        self._load_registry()
        self._ensure_defaults()

    def _hash_pw(self, salt, password):
        return hashlib.sha256(f"{salt}:{password}".encode("utf-8")).hexdigest()

    def _load_registry(self):
        if not os.path.exists(WORLDS_REGISTRY_PATH):
            return
        try:
            with open(WORLDS_REGISTRY_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data.get("worlds"), dict):
                self.meta = data["worlds"]
        except Exception:
            pass

    def _save_registry(self):
        try:
            tmp = WORLDS_REGISTRY_PATH + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump({"worlds": self.meta}, f)
            os.replace(tmp, WORLDS_REGISTRY_PATH)
        except Exception:
            pass

    def _ensure_defaults(self):
        changed = False
        if "main" not in self.meta:
            self.meta["main"] = {
                "id": "main",
                "name": "Velvet Main Universe",
                "icon": "🌟",
                "tagline": "Open flagship world — everyone online shares this continuous stage & empire story!",
                "creatorName": "Velvet Studio",
                "isPrivate": False,
                "passwordSalt": "",
                "passwordHash": "",
                "accessToken": "",
                "createdAt": time.time(),
            }
            changed = True
        if "after-hours" not in self.meta:
            self.meta["after-hours"] = {
                "id": "after-hours",
                "name": "Velvet After-Hours Sandbox",
                "icon": "💋",
                "tagline": "Fresh open world for alternate romance arcs, experimental shows & new leagues!",
                "creatorName": "Velvet Studio",
                "isPrivate": False,
                "passwordSalt": "",
                "passwordHash": "",
                "accessToken": "",
                "createdAt": time.time(),
            }
            changed = True
        for wid, m in self.meta.items():
            self.rooms[wid] = CoopRoomStore(world_id=wid, world_name=m.get("name") or wid)
        if changed:
            self._save_registry()

    def _public_summary(self, wid, token=""):
        m = self.meta[wid]
        room = self.rooms.get(wid)
        now = time.time()
        online_cnt = 0
        known_cnt = 0
        ventures_cnt = 0
        week = 1
        studio_name = m["name"]
        if room:
            with room.lock:
                online_cnt = sum(1 for p in room.players.values() if now - p.get("lastSeen", 0) <= 28)
                known_cnt = len(room.known_players)
                ventures_cnt = len(room.ventures)
                if isinstance(room.state, dict):
                    week = int(room.state.get("week") or 1)
                    studio_name = str(room.state.get("studioName") or m["name"])[:48]
        has_access = (not m.get("isPrivate")) or (bool(token) and hmac.compare_digest(str(token), str(m.get("accessToken") or "")))
        return {
            "id": wid,
            "name": m["name"],
            "icon": m.get("icon") or ("🔒" if m.get("isPrivate") else "🌍"),
            "tagline": m.get("tagline") or "",
            "creatorName": m.get("creatorName") or "Founder",
            "isPrivate": bool(m.get("isPrivate")),
            "onlineCount": online_cnt,
            "knownCount": known_cnt,
            "venturesCount": ventures_cnt,
            "week": week,
            "studioName": studio_name,
            "hasAccess": has_access,
            "createdAt": m.get("createdAt") or 0,
        }

    def list_worlds(self, tokens_map=None):
        tokens_map = tokens_map or {}
        with self.lock:
            items = [self._public_summary(wid, tokens_map.get(wid, "")) for wid in self.meta.keys()]
        items.sort(key=lambda w: (w["id"] != "main", -w["onlineCount"], -w["createdAt"]))
        return items

    def create_world(self, body):
        name = str(body.get("name") or "").strip()[:48]
        if not name:
            return {"error": "Enter a name for your new world!"}, 400
        tagline = str(body.get("tagline") or "Custom world ready for casting, romance & empire building!").strip()[:140]
        creator = str(body.get("creatorName") or "Founder").strip()[:32]
        icon = str(body.get("icon") or "").strip()[:4]
        password = str(body.get("password") or "").strip()
        is_private = bool(body.get("isPrivate")) or bool(password)
        if is_private and len(password) < 2:
            return {"error": "Enter a password (at least 2 characters) for a password-protected world!"}, 400

        slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:20] or "world"
        wid = f"w_{slug}_{secrets.token_hex(2)}"

        salt = secrets.token_hex(8) if is_private else ""
        pw_hash = self._hash_pw(salt, password) if is_private else ""
        token = secrets.token_hex(16) if is_private else ""

        with self.lock:
            if len(self.meta) >= 40:
                return {"error": "Maximum of 40 worlds reached on this server."}, 400
            self.meta[wid] = {
                "id": wid,
                "name": name,
                "icon": icon or ("🔒" if is_private else "🌍"),
                "tagline": tagline,
                "creatorName": creator,
                "isPrivate": is_private,
                "passwordSalt": salt,
                "passwordHash": pw_hash,
                "accessToken": token,
                "createdAt": time.time(),
            }
            new_room = CoopRoomStore(world_id=wid, world_name=name)
            mod_policy = str(body.get("moderationPolicy") or "balanced_coop").strip()
            if mod_policy not in ("balanced_coop", "open_sandbox", "trusted_shield"):
                mod_policy = "balanced_coop"
            new_room.moderation["policy"] = mod_policy
            if body.get("defaultStarterVariant"):
                new_room.moderation["defaultStarterVariant"] = str(body["defaultStarterVariant"])[:40]
            if isinstance(body.get("disallowedGuestTypes"), list):
                new_room.moderation["disallowedGuestTypes"] = [str(x)[:32] for x in body["disallowedGuestTypes"][:20]]
            elif mod_policy == "trusted_shield":
                new_room.moderation["disallowedGuestTypes"] = ["conscience", "finance"]
            for raw_blk in (body.get("initialBlockedPlayers") or [])[:25]:
                bname = str(raw_blk or "").strip()[:48]
                if not bname:
                    continue
                bkey = new_room._norm_actor_key(bname, bname)
                new_room.moderation["blockedPlayers"][bkey] = {
                    "id": bkey,
                    "key": bkey,
                    "name": bname,
                    "reason": "Pre-blocked at world creation",
                    "blockedAt": time.time(),
                }
            new_room._save_disk()
            self.rooms[wid] = new_room
            self._save_registry()
            summary = self._public_summary(wid, token)
        return {"ok": True, "world": summary, "worldToken": token}, 200

    def join_world(self, body):
        wid = str(body.get("worldId") or "main").strip()[:48]
        password = str(body.get("password") or "").strip()
        provided_token = str(body.get("worldToken") or "").strip()
        with self.lock:
            m = self.meta.get(wid)
            if not m:
                return {"error": "World not found."}, 404
            if m.get("isPrivate"):
                token_ok = bool(provided_token) and hmac.compare_digest(provided_token, str(m.get("accessToken") or ""))
                pw_ok = bool(password) and hmac.compare_digest(self._hash_pw(m.get("passwordSalt", ""), password), str(m.get("passwordHash") or ""))
                if not token_ok and not pw_ok:
                    return {"error": "🔒 Wrong password for this private world — please try again!", "locked": True}, 403
                tok = str(m.get("accessToken") or "")
                return {"ok": True, "world": self._public_summary(wid, tok), "worldToken": tok}, 200
            return {"ok": True, "world": self._public_summary(wid, ""), "worldToken": ""}, 200

    def resolve_room(self, world_id, token=""):
        wid = str(world_id or "main").strip()[:48] or "main"
        with self.lock:
            m = self.meta.get(wid)
            if not m:
                # Fallback to main if an unknown worldId is passed cleanly
                m = self.meta["main"]
                wid = "main"
            if m.get("isPrivate"):
                if not token or not hmac.compare_digest(str(token), str(m.get("accessToken") or "")):
                    return None, {"error": "🔒 Password required to access this private world.", "locked": True, "worldId": wid}
            return self.rooms[wid], None


    def get_world_meta(self, world_id):
        wid = str(world_id or "main").strip()[:48] or "main"
        with self.lock:
            m = self.meta.get(wid) or self.meta.get("main")
            return dict(m) if m else None


GLOBAL_SOCIAL_PATH = os.path.join(ROOT, "global_social.json")


class GlobalPlayerSocialHub:
    """Cross-world Player-to-Player Direct Chat (DM), Presence & World/2P-Co-Op Session Invites."""

    def __init__(self, manager):
        self.manager = manager
        self.lock = threading.RLock()
        self.players = {}  # pid -> {id, name, badge, worldId, worldName, worldIcon, worldIsPrivate, deviceType, deviceLabel, currentTab, status, lastSeen}
        self.known_players = {}  # pid -> persisted player directory across all worlds
        self.dm_threads = {}  # "idA::idB" -> [{id, fromId, fromName, toId, text, ts, fromWorldId, fromWorldName, deviceLabel, system}]
        self.unread = {}  # pid -> {otherPid: count}
        self.session_invites = []  # [{id, fromId, fromName, fromDeviceType, fromDeviceLabel, toId, toName, worldId, worldName, worldIcon, worldIsPrivate, mode, message, status, ts, _grantToken}]
        self.blocks = {}  # pid -> {blockedId: name}
        self.notifications = {}  # pid -> [{kind, text, ...}]
        self.player_mmrs = {}  # pid -> {id, name, badge, deviceLabel, worldId, worldName, worldIcon, isCoopPartner, tasks: {tid: {mmr, matches, wins, peak, bestPct, lastDelta}}, updatedAt}
        self.slot_popularity = {
            "slot_main": {"id": "slot_main", "label": "Main Career", "icon": "⭐", "uses": 12, "lastUsed": 0},
            "slot_afterhours": {"id": "slot_afterhours", "label": "After-Hours Sandbox", "icon": "🌙", "uses": 5, "lastUsed": 0},
            "slot_fresh": {"id": "slot_fresh", "label": "Fresh New Game", "icon": "🌱", "uses": 3, "lastUsed": 0},
            "slot_challenge": {"id": "slot_challenge", "label": "Pro Challenge", "icon": "🔥", "uses": 2, "lastUsed": 0},
        }
        self.device_registry = {}    # deviceId -> { deviceId, label, deviceType, icon, playerKey, playerName, worldId, lastSeen, syncPolicies: { p1: {...}, p2: {...} } }
        self.player_sync_vault = {}  # playerKey -> { buckets: { bucketId: { data, updatedAt, updatedByDevice, updatedByLabel } } }
        self._load_disk()

    def _pair_key(self, a, b):
        return "::".join(sorted([str(a), str(b)]))

    def _is_blocked(self, a, b):
        return (b in self.blocks.get(a, {})) or (a in self.blocks.get(b, {}))

    def _load_disk(self):
        if not os.path.exists(GLOBAL_SOCIAL_PATH):
            return
        try:
            with open(GLOBAL_SOCIAL_PATH, "r", encoding="utf-8") as f:
                d = json.load(f)
            if isinstance(d.get("known_players"), dict):
                self.known_players = d["known_players"]
            if isinstance(d.get("dm_threads"), dict):
                self.dm_threads = d["dm_threads"]
            if isinstance(d.get("unread"), dict):
                self.unread = d["unread"]
            if isinstance(d.get("blocks"), dict):
                self.blocks = d["blocks"]
            if isinstance(d.get("session_invites"), list):
                self.session_invites = d["session_invites"][-40:]
            if isinstance(d.get("player_mmrs"), dict):
                self.player_mmrs = d["player_mmrs"]
            if isinstance(d.get("slot_popularity"), dict):
                for sid, srec in d["slot_popularity"].items():
                    if isinstance(srec, dict):
                        self.slot_popularity[sid] = srec
            if isinstance(d.get("device_registry"), dict):
                self.device_registry = d["device_registry"]
            if isinstance(d.get("player_sync_vault"), dict):
                self.player_sync_vault = d["player_sync_vault"]
        except Exception:
            pass

    def _save_disk(self):
        try:
            tmp = GLOBAL_SOCIAL_PATH + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "known_players": self.known_players,
                        "dm_threads": self.dm_threads,
                        "unread": self.unread,
                        "blocks": self.blocks,
                        "session_invites": self.session_invites[-40:],
                        "player_mmrs": self.player_mmrs,
                        "slot_popularity": self.slot_popularity,
                        "device_registry": self.device_registry,
                        "player_sync_vault": self.player_sync_vault,
                    },
                    f,
                )
            os.replace(tmp, GLOBAL_SOCIAL_PATH)
        except Exception:
            pass

    def _normalize_sync_mode(self, val):
        if isinstance(val, bool):
            return "both" if val else "off"
        s = str(val or "").strip().lower()
        if s in ("both", "push", "pull", "off"):
            return s
        return "both"

    def _default_device_sync_policy(self):
        # Standard default: EVERYTHING syncs 2-way right now across connected devices!
        return {
            "world_state": "both",
            "saveslots": "both",
            "passport": "both",
            "minigame_assists": "both",
            "autotime": "both",
            "audio_ui": "both",
        }

    def _ensure_device_policies(self, dev):
        sp = dev.get("syncPolicies")
        if not isinstance(sp, dict):
            sp = {}
            dev["syncPolicies"] = sp
        for pk in ("p1", "p2"):
            base = self._default_device_sync_policy()
            cur = sp.get(pk)
            if isinstance(cur, dict):
                for bk in base:
                    if bk in cur:
                        base[bk] = self._normalize_sync_mode(cur[bk])
            sp[pk] = base
        return sp

    def build_device_sync_snapshot(self, player_key="p1", include_vault=False):
        pk = "p2" if str(player_key) == "p2" else "p1"
        now = time.time()
        with self.lock:
            devices = []
            for dev in self.device_registry.values():
                if not isinstance(dev, dict):
                    continue
                self._ensure_device_policies(dev)
                online = (now - float(dev.get("lastSeen") or 0)) <= 45.0
                devices.append({**dev, "online": online})
            devices.sort(key=lambda x: (0 if x.get("online") else 1, -float(x.get("lastSeen") or 0)))

            vault = self.player_sync_vault.get(pk) or {"buckets": {}}
            buckets = vault.get("buckets") or {}
            vault_meta = {}
            for bid, brec in buckets.items():
                if isinstance(brec, dict):
                    vault_meta[bid] = {
                        "updatedAt": brec.get("updatedAt", 0),
                        "updatedByDevice": brec.get("updatedByDevice", ""),
                        "updatedByLabel": brec.get("updatedByLabel", ""),
                    }
            res = {
                "ok": True,
                "playerKey": pk,
                "devices": devices[:24],
                "vaultMeta": vault_meta,
            }
            if include_vault:
                res["vaultBuckets"] = {bid: brec.get("data") for bid, brec in buckets.items() if isinstance(brec, dict)}
            return res

    def device_heartbeat(self, body):
        dev_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(body.get("deviceId") or ""))[:48]
        if not dev_id:
            return {"error": "Missing deviceId"}, 400
        pk = "p2" if str(body.get("playerKey") or "p1") == "p2" else "p1"
        label = str(body.get("label") or "").strip()[:40]
        dev_type = str(body.get("deviceType") or "desktop").strip()[:20]
        icon = str(body.get("icon") or "🖥️").strip()[:6]
        pname = str(body.get("playerName") or ("Partner" if pk == "p2" else "Founder")).strip()[:36]
        wid = str(body.get("worldId") or "main").strip()[:48]
        with self.lock:
            existing = self.device_registry.get(dev_id) or {}
            dev = {
                "deviceId": dev_id,
                "label": existing.get("label") or label or f"{icon} Device",
                "deviceType": dev_type,
                "icon": icon,
                "playerKey": pk,
                "playerName": pname,
                "worldId": wid,
                "lastSeen": time.time(),
                "syncPolicies": existing.get("syncPolicies") or {},
            }
            if label and not existing.get("customRenamed"):
                dev["label"] = label
            if existing.get("customRenamed"):
                dev["customRenamed"] = True
            self._ensure_device_policies(dev)
            self.device_registry[dev_id] = dev
            self._save_disk()
        return self.build_device_sync_snapshot(player_key=pk, include_vault=False), 200

    def update_device_policy(self, body):
        op = str(body.get("op") or "").strip()
        dev_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(body.get("deviceId") or ""))[:48]
        pk = "p2" if str(body.get("playerKey") or "p1") == "p2" else "p1"
        cycle_order = ["both", "push", "pull", "off"]
        with self.lock:
            dev = self.device_registry.get(dev_id)
            if not dev:
                return {"error": "Connected device not found."}, 404
            sp = self._ensure_device_policies(dev)
            if op in ("toggle_bucket", "cycle_mode", "set_mode"):
                bid = str(body.get("bucketId") or "").strip()[:32]
                if bid not in sp[pk]:
                    return {"error": f"Unknown sync bucket: {bid}"}, 400
                if "mode" in body and body["mode"] is not None:
                    sp[pk][bid] = self._normalize_sync_mode(body["mode"])
                elif "synced" in body and body["synced"] is not None:
                    sp[pk][bid] = "both" if bool(body["synced"]) else "off"
                else:
                    cur_mode = self._normalize_sync_mode(sp[pk][bid])
                    sp[pk][bid] = cycle_order[(cycle_order.index(cur_mode) + 1) % len(cycle_order)]
            elif op == "set_all":
                if "mode" in body and body["mode"] is not None:
                    val = self._normalize_sync_mode(body["mode"])
                else:
                    val = "both" if bool(body.get("synced")) else "off"
                for bk in sp[pk]:
                    sp[pk][bk] = val
            elif op == "apply_preset":
                preset_id = str(body.get("presetId") or "standard_all").strip()
                if preset_id == "standard_all":
                    for bk in sp[pk]:
                        sp[pk][bk] = "both"
                elif preset_id == "host_push":
                    for bk in sp[pk]:
                        sp[pk][bk] = "push"
                elif preset_id == "guest_pull":
                    for bk in sp[pk]:
                        sp[pk][bk] = "pull"
                elif preset_id == "cozy_bed":
                    for bk in sp[pk]:
                        sp[pk][bk] = "off" if bk == "audio_ui" else "both"
                elif preset_id == "all_off":
                    for bk in sp[pk]:
                        sp[pk][bk] = "off"
                else:
                    return {"error": f"Unknown sync preset: {preset_id}"}, 400
            elif op == "copy_policy_from":
                src_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(body.get("sourceDeviceId") or ""))[:48]
                src_dev = self.device_registry.get(src_id)
                if not src_dev:
                    return {"error": "Source device not found."}, 404
                src_sp = self._ensure_device_policies(src_dev)
                sp[pk] = dict(src_sp[pk])
            elif op == "rename_device":
                new_label = str(body.get("label") or "").strip()[:40]
                if not new_label:
                    return {"error": "Enter a label for this device!"}, 400
                dev["label"] = new_label
                dev["customRenamed"] = True
            elif op == "remove_device":
                self.device_registry.pop(dev_id, None)
            else:
                return {"error": f"Unknown device policy op: {op}"}, 400
            self._save_disk()
        return self.build_device_sync_snapshot(player_key=pk, include_vault=False), 200

    def transfer_device_buckets(self, body):
        op = str(body.get("op") or "pull").strip()
        dev_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(body.get("deviceId") or ""))[:48]
        pk = "p2" if str(body.get("playerKey") or "p1") == "p2" else "p1"
        src_pk = "p2" if str(body.get("sourcePlayerKey") or pk) == "p2" else "p1"
        force = bool(body.get("force"))
        pushed = []
        pulled = {}
        skipped = []
        with self.lock:
            dev = self.device_registry.get(dev_id) or {"deviceId": dev_id, "label": "Device", "syncPolicies": {}}
            sp = self._ensure_device_policies(dev)
            policy = sp[pk]

            if op == "push":
                vault = self.player_sync_vault.setdefault(pk, {"buckets": {}})
                vbuckets = vault.setdefault("buckets", {})
                incoming = body.get("buckets") if isinstance(body.get("buckets"), dict) else {}
                now = time.time()
                for bid, payload in incoming.items():
                    if bid not in policy:
                        continue
                    mode = self._normalize_sync_mode(policy.get(bid))
                    if not force and mode not in ("both", "push"):
                        skipped.append(bid)
                        continue
                    vbuckets[bid] = {
                        "data": payload,
                        "updatedAt": now,
                        "updatedByDevice": dev_id,
                        "updatedByLabel": dev.get("label") or dev_id,
                    }
                    pushed.append(bid)
                self._save_disk()
            elif op == "pull":
                vault = self.player_sync_vault.setdefault(src_pk, {"buckets": {}})
                vbuckets = vault.setdefault("buckets", {})
                req_ids = body.get("bucketIds") if isinstance(body.get("bucketIds"), list) else list(policy.keys())
                for bid in req_ids:
                    if bid not in policy:
                        continue
                    mode = self._normalize_sync_mode(policy.get(bid))
                    if not force and mode not in ("both", "pull"):
                        skipped.append(bid)
                        continue
                    brec = vbuckets.get(bid)
                    if isinstance(brec, dict) and "data" in brec:
                        pulled[bid] = brec["data"]
            else:
                return {"error": f"Unknown transfer op: {op}"}, 400

        snap = self.build_device_sync_snapshot(player_key=pk, include_vault=False)
        if op == "push":
            return {**snap, "pushed": pushed, "skipped": skipped}, 200
        return {**snap, "pulled": pulled, "skipped": skipped}, 200

    def _mmr_division(self, mmr):
        val = max(600, min(2400, int(mmr or 1000)))
        if val >= 1800:
            return {"id": "master", "icon": "🔥", "label": "Master", "cls": "tag-crimson"}
        if val >= 1550:
            return {"id": "diamond", "icon": "👑", "label": "Diamond", "cls": "tag-crimson"}
        if val >= 1350:
            return {"id": "platinum", "icon": "💎", "label": "Platinum", "cls": "tag-violet"}
        if val >= 1175:
            return {"id": "gold", "icon": "🥇", "label": "Gold", "cls": "tag-gold"}
        if val >= 1000:
            return {"id": "silver", "icon": "🥈", "label": "Silver", "cls": "tag-gold"}
        if val >= 850:
            return {"id": "bronze", "icon": "🥉", "label": "Bronze", "cls": "tag-emerald"}
        return {"id": "rookie", "icon": "🌱", "label": "Rookie", "cls": "tag-emerald"}

    def _upsert_mmr_entry(self, entry_id, name, badge, dev_label, wmeta, raw_tasks, is_coop_seat=False, char_meta=None, raw_combo_tasks=None):
        if not entry_id or not isinstance(raw_tasks, dict):
            return False
        valid_ids = (
            "karaoke", "casting", "event", "musical", "romance", "friendship",
            "bdsm_shibari", "bdsm_sensory", "bdsm_command", "everyday_dynamics", "velvet_spire",
            "arcade_tetris", "arcade_tennis", "arcade_jewels",
            "arcade_hearthstone_2v2", "arcade_magic_2v2", "arcade_moba", "arcade_zerg_rts",
            "mygm", "shows", "gamemaker", "esports", "sports"
        )
        prev = self.player_mmrs.get(entry_id) or {}
        prev_tasks = prev.get("tasks") or {}
        prev_combos = prev.get("comboTasks") or {}
        cm = char_meta or {}
        char_id = str(cm.get("charId") if "charId" in cm else prev.get("charId") or "")[:40]
        char_name = str(cm.get("charName") or prev.get("charName") or "Studio Founder")[:40]
        char_portrait = str(cm.get("charPortrait") if "charPortrait" in cm else prev.get("charPortrait") or "")[:140]
        char_role = str(cm.get("charRole") or prev.get("charRole") or "Agency Boss")[:40]
        clean_tasks = {}
        changed = (
            prev.get("name") != name
            or prev.get("worldId") != wmeta["id"]
            or prev.get("charName") != char_name
            or prev.get("charId") != char_id
        )
        for tid in valid_ids:
            src = raw_tasks.get(tid)
            if isinstance(src, dict):
                mmr_val = max(600, min(2400, int(src.get("mmr") or 1000)))
                matches_val = max(0, int(src.get("matches") or 0))
                wins_val = max(0, int(src.get("wins") or 0))
                peak_val = max(mmr_val, int(src.get("peak") or mmr_val))
                best_pct = max(0, min(100, int(src.get("bestPct") or 0)))
                last_delta = int(src.get("lastDelta") or 0)
            else:
                pt = prev_tasks.get(tid) or {}
                mmr_val = int(pt.get("mmr") or 1000)
                matches_val = int(pt.get("matches") or 0)
                wins_val = int(pt.get("wins") or 0)
                peak_val = int(pt.get("peak") or mmr_val)
                best_pct = int(pt.get("bestPct") or 0)
                last_delta = int(pt.get("lastDelta") or 0)
            old_t = prev_tasks.get(tid) or {}
            if old_t.get("mmr") != mmr_val or old_t.get("matches") != matches_val or old_t.get("bestPct") != best_pct:
                changed = True
            clean_tasks[tid] = {
                "mmr": mmr_val,
                "matches": matches_val,
                "wins": wins_val,
                "peak": peak_val,
                "bestPct": best_pct,
                "lastDelta": last_delta,
            }
        clean_combos = dict(prev_combos)
        if isinstance(raw_combo_tasks, dict):
            for c_tid, c_list in raw_combo_tasks.items():
                tid_s = str(c_tid or "")[:40]
                if not tid_s or not isinstance(c_list, list):
                    continue
                rows_clean = []
                for item in c_list[:12]:
                    if not isinstance(item, dict):
                        continue
                    ck = str(item.get("comboKey") or "").strip()[:80]
                    if not ck:
                        continue
                    c_matches = max(0, int(item.get("matches") or 0))
                    if c_matches <= 0:
                        continue
                    rows_clean.append({
                        "comboKey": ck,
                        "comboLabel": str(item.get("comboLabel") or ck)[:90],
                        "mmr": max(600, min(2600, int(item.get("mmr") or 1000))),
                        "matches": c_matches,
                        "wins": max(0, min(c_matches, int(item.get("wins") or 0))),
                    })
                if rows_clean:
                    if clean_combos.get(tid_s) != rows_clean:
                        changed = True
                    clean_combos[tid_s] = rows_clean

        self.player_mmrs[entry_id] = {
            "id": entry_id,
            "name": str(name or "Player")[:32],
            "badge": str(badge or "✦")[:6],
            "charId": char_id,
            "charName": char_name,
            "charPortrait": char_portrait,
            "charRole": char_role,
            "deviceLabel": str(dev_label or "🖥️ PC")[:24],
            "worldId": wmeta["id"],
            "worldName": wmeta["name"],
            "worldIcon": wmeta.get("icon") or "🌍",
            "isCoopSeat": bool(is_coop_seat),
            "tasks": clean_tasks,
            "comboTasks": clean_combos,
            "updatedAt": time.time(),
        }
        return changed

    def build_leaderboards(self, viewer_pid=None):
        all_task_ids = (
            "karaoke", "casting", "event", "musical", "romance", "friendship",
            "bdsm_shibari", "bdsm_sensory", "bdsm_command", "everyday_dynamics", "velvet_spire",
            "arcade_tetris", "arcade_tennis", "arcade_jewels",
            "mygm", "shows", "gamemaker", "esports", "sports"
        )
        minigame_ids = (
            "karaoke", "casting", "event", "musical", "romance", "friendship",
            "bdsm_shibari", "bdsm_sensory", "bdsm_command", "everyday_dynamics", "velvet_spire",
            "arcade_tetris", "arcade_tennis", "arcade_jewels"
        )
        now = time.time()
        online_ids = {k for k, p in self.players.items() if now - p.get("lastSeen", 0) <= 28}

        # Filter out players blocked by viewer_pid if specified
        entries = []
        for eid, rec in self.player_mmrs.items():
            base_pid = eid[:-3] if eid.endswith(":p2") else eid
            if viewer_pid and base_pid != viewer_pid and self._is_blocked(viewer_pid, base_pid):
                continue
            entries.append((eid, rec, base_pid in online_ids))

        by_game = {}
        rank_by_player = {}

        for tid in all_task_ids:
            rows = []
            for eid, rec, is_on in entries:
                t = (rec.get("tasks") or {}).get(tid) or {"mmr": 1000, "matches": 0, "wins": 0, "peak": 1000, "bestPct": 0, "lastDelta": 0}
                mmr_val = int(t.get("mmr") or 1000)
                div = self._mmr_division(mmr_val)
                rows.append(
                    {
                        "id": eid,
                        "name": rec["name"],
                        "badge": rec.get("badge") or "✦",
                        "charId": rec.get("charId") or "",
                        "charName": rec.get("charName") or "Studio Founder",
                        "charPortrait": rec.get("charPortrait") or "",
                        "charRole": rec.get("charRole") or "Agency Boss",
                        "deviceLabel": rec.get("deviceLabel") or "🖥️ PC",
                        "worldName": rec.get("worldName") or "Velvet Main Universe",
                        "worldIcon": rec.get("worldIcon") or "🌍",
                        "isCoopSeat": bool(rec.get("isCoopSeat")),
                        "isOnline": is_on,
                        "isSelf": viewer_pid is not None and eid == viewer_pid,
                        "mmr": mmr_val,
                        "matches": int(t.get("matches") or 0),
                        "wins": int(t.get("wins") or 0),
                        "peak": int(t.get("peak") or mmr_val),
                        "bestPct": int(t.get("bestPct") or 0),
                        "lastDelta": int(t.get("lastDelta") or 0),
                        "rankIcon": div["icon"],
                        "rankLabel": div["label"],
                        "rankCls": div["cls"],
                    }
                )
            rows.sort(key=lambda r: (-r["mmr"], -r["bestPct"], -r["wins"], -r["matches"], r["name"].lower()))
            total_p = len(rows)
            for idx, r in enumerate(rows):
                r["rank"] = idx + 1
                r["totalPlayers"] = total_p
                rank_by_player.setdefault(r["id"], {"byGame": {}})["byGame"][tid] = {
                    "rank": idx + 1,
                    "total": total_p,
                    "mmr": r["mmr"],
                    "rankIcon": r["rankIcon"],
                    "rankLabel": r["rankLabel"],
                }
            by_game[tid] = rows[:50]

        # Overall Minigame Average MMR Leaderboard across all 6 Minigames!
        overall_rows = []
        for eid, rec, is_on in entries:
            tasks = rec.get("tasks") or {}
            mg_vals = [int((tasks.get(mg) or {}).get("mmr") or 1000) for mg in minigame_ids]
            avg_mmr = round(sum(mg_vals) / len(minigame_ids)) if mg_vals else 1000
            total_matches = sum(int((tasks.get(mg) or {}).get("matches") or 0) for mg in minigame_ids)
            total_wins = sum(int((tasks.get(mg) or {}).get("wins") or 0) for mg in minigame_ids)
            best_mg = max(minigame_ids, key=lambda mg: int((tasks.get(mg) or {}).get("mmr") or 1000))
            best_mg_mmr = int((tasks.get(best_mg) or {}).get("mmr") or 1000)
            div = self._mmr_division(avg_mmr)
            overall_rows.append(
                {
                    "id": eid,
                    "name": rec["name"],
                    "badge": rec.get("badge") or "✦",
                    "charId": rec.get("charId") or "",
                    "charName": rec.get("charName") or "Studio Founder",
                    "charPortrait": rec.get("charPortrait") or "",
                    "charRole": rec.get("charRole") or "Agency Boss",
                    "deviceLabel": rec.get("deviceLabel") or "🖥️ PC",
                    "worldName": rec.get("worldName") or "Velvet Main Universe",
                    "worldIcon": rec.get("worldIcon") or "🌍",
                    "isCoopSeat": bool(rec.get("isCoopSeat")),
                    "isOnline": is_on,
                    "isSelf": viewer_pid is not None and eid == viewer_pid,
                    "mmr": avg_mmr,
                    "matches": total_matches,
                    "wins": total_wins,
                    "bestGame": best_mg,
                    "bestGameMmr": best_mg_mmr,
                    "rankIcon": div["icon"],
                    "rankLabel": div["label"],
                    "rankCls": div["cls"],
                }
            )
        overall_rows.sort(key=lambda r: (-r["mmr"], -r["wins"], -r["matches"], r["name"].lower()))
        total_ov = len(overall_rows)
        for idx, r in enumerate(overall_rows):
            r["rank"] = idx + 1
            r["totalPlayers"] = total_ov
            rp = rank_by_player.setdefault(r["id"], {"byGame": {}})
            rp["overallRank"] = idx + 1
            rp["overallTotal"] = total_ov
            rp["overallMmr"] = r["mmr"]
            rp["overallRankIcon"] = r["rankIcon"]
            rp["overallRankLabel"] = r["rankLabel"]

        # Aggregate ALL players' top combo MMRs per game so every player can inspect & pick what top players run!
        combo_by_game = {}
        for eid, rec, is_on in entries:
            c_tasks = rec.get("comboTasks") or {}
            if not isinstance(c_tasks, dict):
                continue
            for tid, rows_c in c_tasks.items():
                if not isinstance(rows_c, list):
                    continue
                bucket = combo_by_game.setdefault(tid, [])
                for c in rows_c:
                    if not isinstance(c, dict) or not c.get("comboKey"):
                        continue
                    mmr_v = int(c.get("mmr") or 1000)
                    div = self._mmr_division(mmr_v)
                    bucket.append({
                        "playerId": eid,
                        "playerName": rec.get("name") or "Player",
                        "playerBadge": rec.get("badge") or "✦",
                        "isSelf": viewer_pid is not None and eid == viewer_pid,
                        "isOnline": is_on,
                        "comboKey": c["comboKey"],
                        "comboLabel": c.get("comboLabel") or c["comboKey"],
                        "mmr": mmr_v,
                        "matches": int(c.get("matches") or 0),
                        "wins": int(c.get("wins") or 0),
                        "rankIcon": div["icon"],
                        "rankLabel": div["label"],
                    })
        for tid in list(combo_by_game.keys()):
            combo_by_game[tid].sort(key=lambda r: (-r["mmr"], -r["wins"], -r["matches"], r["playerName"].lower()))
            combo_by_game[tid] = combo_by_game[tid][:25]

        return {
            "byGame": by_game,
            "comboByGame": combo_by_game,
            "overall": overall_rows[:50],
            "rankByPlayer": rank_by_player,
            "totalPlayers": total_ov,
        }

    def set_block(self, pid, target_id, target_name, action="block"):
        with self.lock:
            if action == "unblock":
                self.blocks.setdefault(pid, {}).pop(target_id, None)
            else:
                self.blocks.setdefault(pid, {})[target_id] = str(target_name or target_id)[:32]
                for inv in self.session_invites:
                    if inv["status"] == "pending" and (
                        (inv["fromId"] == target_id and inv["toId"] == pid)
                        or (inv["fromId"] == pid and inv["toId"] == target_id)
                    ):
                        inv["status"] = "blocked"
            self._save_disk()

    def heartbeat(self, body, world_id):
        pid = str(body.get("playerId") or "").strip()[:48]
        if not pid:
            return {}
        wmeta = self.manager.get_world_meta(world_id) or {"id": world_id, "name": world_id, "icon": "🌍", "isPrivate": False}
        now = time.time()
        pname = str(body.get("name") or "Guest")[:32]
        badge = str(body.get("badge") or "✦")[:6]
        dev_type = str(body.get("deviceType") or "desktop")[:16]
        dev_label = str(body.get("deviceLabel") or "🖥️ PC")[:24]
        top_skill = str(body.get("topSkillLabel") or "")[:36]
        skill_tier = str(body.get("skillTier") or "")[:32]
        cur_tab = str(body.get("currentTab") or "Studio Hub")[:28]
        status_txt = str(body.get("status") or "Online")[:48]

        with self.lock:
            profile = {
                "id": pid,
                "name": pname,
                "badge": badge,
                "worldId": wmeta["id"],
                "worldName": wmeta["name"],
                "worldIcon": wmeta.get("icon") or "🌍",
                "worldIsPrivate": bool(wmeta.get("isPrivate")),
                "deviceType": dev_type,
                "deviceLabel": dev_label,
                "topSkillLabel": top_skill,
                "skillTier": skill_tier,
                "currentTab": cur_tab,
                "status": status_txt,
                "lastSeen": now,
            }
            self.players[pid] = profile
            prev = self.known_players.get(pid)
            changed = (
                prev is None
                or prev.get("name") != pname
                or prev.get("worldId") != wmeta["id"]
                or prev.get("deviceType") != dev_type
            )
            self.known_players[pid] = dict(profile)
            if len(self.known_players) > 100:
                oldest = sorted(self.known_players.keys(), key=lambda k: self.known_players[k].get("lastSeen", 0))
                for ok in oldest[:-100]:
                    if ok != pid:
                        self.known_players.pop(ok, None)

            # Prune stale online entries (>28s) and stale pending invites (>1800s)
            for k in [k for k, p in self.players.items() if now - p.get("lastSeen", 0) > 28]:
                del self.players[k]
            for inv in self.session_invites:
                if inv["status"] == "pending" and now - inv.get("ts", 0) > 1800:
                    inv["status"] = "expired"

            global_online = [
                {**p, "isSelf": p["id"] == pid}
                for p in self.players.values()
                if p["id"] == pid or not self._is_blocked(pid, p["id"])
            ]
            global_online.sort(key=lambda x: (not x["isSelf"], x["name"].lower()))

            online_ids = set(self.players.keys())
            my_unread = self.unread.get(pid, {})
            global_known = []
            for kp in self.known_players.values():
                if kp["id"] != pid and self._is_blocked(pid, kp["id"]):
                    continue
                global_known.append(
                    {
                        **kp,
                        "isSelf": kp["id"] == pid,
                        "isOnline": kp["id"] in online_ids,
                        "unreadCount": int(my_unread.get(kp["id"], 0)),
                    }
                )
            global_known.sort(key=lambda x: (not x["isSelf"], not x["isOnline"], -x["unreadCount"], x["name"].lower()))

            # Return user's DM threads (keyed by other player's ID)
            dm_by_peer = {}
            for pair, msgs in self.dm_threads.items():
                parts = pair.split("::")
                if len(parts) != 2 or pid not in parts:
                    continue
                other_id = parts[1] if parts[0] == pid else parts[0]
                if self._is_blocked(pid, other_id):
                    continue
                dm_by_peer[other_id] = msgs[-40:]

            total_unread = sum(int(v) for k, v in my_unread.items() if not self._is_blocked(pid, k))

            # Cross-world session invites (strip private _grantToken until accepted!)
            def pub_inv(inv):
                return {k: v for k, v in inv.items() if not k.startswith("_")}

            incoming_sessions = [
                pub_inv(inv)
                for inv in self.session_invites
                if inv["toId"] == pid and inv["status"] == "pending" and not self._is_blocked(pid, inv["fromId"])
            ]
            outgoing_sessions = [
                pub_inv(inv)
                for inv in self.session_invites
                if inv["fromId"] == pid and now - inv.get("ts", 0) < 300
            ][-6:]

            # Update public per-minigame MMR ratings for this player (and local P2 Co-Op partner if active!)
            raw_mmrs = body.get("taskMmrs")
            if isinstance(raw_mmrs, dict):
                p1_char = {
                    "charId": body.get("charId") or "",
                    "charName": body.get("charName") or "Studio Founder",
                    "charPortrait": body.get("charPortrait") or "",
                    "charRole": body.get("charRole") or "Agency Boss",
                }
                if self._upsert_mmr_entry(
                    pid, pname, badge, dev_label, wmeta, raw_mmrs,
                    is_coop_seat=False, char_meta=p1_char, raw_combo_tasks=body.get("comboTasks")
                ):
                    changed = True
            p2_mmr_pack = body.get("coopP2Mmrs")
            if isinstance(p2_mmr_pack, dict) and isinstance(p2_mmr_pack.get("tasks"), dict):
                p2_name = str(p2_mmr_pack.get("name") or "Partner")[:32]
                p2_char = {
                    "charId": p2_mmr_pack.get("charId") or "",
                    "charName": p2_mmr_pack.get("charName") or "Studio Founder",
                    "charPortrait": p2_mmr_pack.get("charPortrait") or "",
                    "charRole": p2_mmr_pack.get("charRole") or "Co-Founder",
                }
                # Only register separate local P2 seat if no real separate online player already owns that exact name
                has_real_peer = any(
                    k != pid and not k.endswith(":p2") and (p.get("name") or "").lower() == p2_name.lower()
                    for k, p in self.known_players.items()
                )
                if not has_real_peer:
                    if self._upsert_mmr_entry(
                        f"{pid}:p2", f"{p2_name} (Co-Op P2)", "💎", dev_label, wmeta, p2_mmr_pack["tasks"],
                        is_coop_seat=True, char_meta=p2_char, raw_combo_tasks=p2_mmr_pack.get("comboTasks")
                    ):
                        changed = True

            leaderboards = self.build_leaderboards(viewer_pid=pid)

            notes = self.notifications.pop(pid, [])
            if changed:
                self._save_disk()

            return {
                "globalOnline": global_online,
                "globalOnlineCount": len(global_online),
                "globalKnown": global_known,
                "dmByPeer": dm_by_peer,
                "dmUnreadTotal": total_unread,
                "incomingSessions": incoming_sessions,
                "outgoingSessions": outgoing_sessions,
                "leaderboards": leaderboards,
                "globalNotifications": notes,
            }

    def send_dm(self, body):
        from_id = str(body.get("fromId") or "").strip()[:48]
        to_id = str(body.get("toId") or "").strip()[:48]
        text = str(body.get("text") or "").strip()[:500]
        if not from_id or not to_id or from_id == to_id:
            return {"error": "Pick another player to message."}, 400
        if not text:
            return {"error": "Write a message first!"}, 400
        with self.lock:
            if self._is_blocked(from_id, to_id):
                return {"error": "Unable to message this player right now."}, 403
            sender = self.players.get(from_id) or self.known_players.get(from_id) or {}
            from_name = str(body.get("fromName") or sender.get("name") or "Player")[:32]
            from_wid = str(body.get("worldId") or sender.get("worldId") or "main")[:48]
            wmeta = self.manager.get_world_meta(from_wid) or {"name": from_wid, "icon": "🌍"}
            msg = {
                "id": f"dm_{int(time.time() * 1000)}_{secrets.token_hex(2)}",
                "fromId": from_id,
                "fromName": from_name,
                "toId": to_id,
                "text": text,
                "ts": time.time(),
                "fromWorldId": from_wid,
                "fromWorldName": wmeta.get("name") or from_wid,
                "deviceLabel": str(body.get("deviceLabel") or sender.get("deviceLabel") or "🖥️ PC")[:24],
                "system": False,
            }
            pk = self._pair_key(from_id, to_id)
            thread = self.dm_threads.setdefault(pk, [])
            thread.append(msg)
            if len(thread) > 80:
                self.dm_threads[pk] = thread[-80:]
            self.unread.setdefault(to_id, {})[from_id] = int(self.unread.get(to_id, {}).get(from_id, 0)) + 1
            self.notifications.setdefault(to_id, []).append(
                {
                    "kind": "dm",
                    "fromId": from_id,
                    "fromName": from_name,
                    "text": f"💬 {from_name} ({wmeta.get('icon', '🌍')} {wmeta.get('name', from_wid)}): \"{text[:90]}\"",
                    "ts": time.time(),
                }
            )
            self._save_disk()
            return {"ok": True, "message": msg}, 200

    def mark_dm_read(self, body):
        pid = str(body.get("playerId") or "").strip()[:48]
        peer_id = str(body.get("peerId") or "").strip()[:48]
        if not pid or not peer_id:
            return {"ok": True}, 200
        with self.lock:
            if pid in self.unread and peer_id in self.unread[pid]:
                self.unread[pid].pop(peer_id, None)
                self._save_disk()
            return {"ok": True}, 200

    def send_session_invite(self, body):
        from_id = str(body.get("fromId") or "").strip()[:48]
        to_id = str(body.get("toId") or "").strip()[:48]
        wid = str(body.get("worldId") or "main").strip()[:48] or "main"
        wtoken = str(body.get("worldToken") or "").strip()
        mode = str(body.get("mode") or "world_session").strip()
        if mode not in ("world_session", "coop_2p_network"):
            mode = "world_session"
        msg_text = str(body.get("message") or "").strip()[:180]

        if not from_id or not to_id or from_id == to_id:
            return {"error": "Pick another player to invite."}, 400

        # Ensure inviter is authorized on their own world before generating a session grant!
        _, err = self.manager.resolve_room(wid, wtoken)
        if err:
            return err, 403
        wmeta = self.manager.get_world_meta(wid) or {"id": wid, "name": wid, "icon": "🌍", "isPrivate": False, "accessToken": ""}

        with self.lock:
            if self._is_blocked(from_id, to_id):
                return {"error": "Unable to invite this player right now."}, 403
            sender = self.players.get(from_id) or self.known_players.get(from_id) or {}
            recipient = self.players.get(to_id) or self.known_players.get(to_id) or {}
            from_name = str(body.get("fromName") or sender.get("name") or "Player")[:32]
            to_name = str(recipient.get("name") or body.get("toName") or "Player")[:32]
            dev_type = str(body.get("deviceType") or sender.get("deviceType") or "desktop")[:16]
            dev_label = str(body.get("deviceLabel") or sender.get("deviceLabel") or "🖥️ PC")[:24]

            inv = {
                "id": f"sess_{int(time.time() * 1000)}_{secrets.token_hex(2)}",
                "fromId": from_id,
                "fromName": from_name,
                "fromDeviceType": dev_type,
                "fromDeviceLabel": dev_label,
                "toId": to_id,
                "toName": to_name,
                "worldId": wmeta["id"],
                "worldName": wmeta["name"],
                "worldIcon": wmeta.get("icon") or "🌍",
                "worldIsPrivate": bool(wmeta.get("isPrivate")),
                "mode": mode,
                "message": msg_text,
                "status": "pending",
                "ts": time.time(),
                "_grantToken": str(wmeta.get("accessToken") or ""),
            }
            self.session_invites.append(inv)
            self.session_invites = self.session_invites[-40:]

            # Drop a clean notice into their DM chat thread too
            mode_label = "🎮 2P Network Co-Op Session (Xbox-Style)" if mode == "coop_2p_network" else "🌍 Shared World Session"
            pk = self._pair_key(from_id, to_id)
            sys_msg = {
                "id": f"dm_sys_{int(time.time() * 1000)}_{secrets.token_hex(2)}",
                "fromId": from_id,
                "fromName": from_name,
                "toId": to_id,
                "text": f"Invited you to {mode_label} in {wmeta.get('icon', '🌍')} {wmeta['name']}" + (f" — \"{msg_text}\"" if msg_text else "!"),
                "ts": time.time(),
                "fromWorldId": wmeta["id"],
                "fromWorldName": wmeta["name"],
                "deviceLabel": dev_label,
                "system": True,
            }
            self.dm_threads.setdefault(pk, []).append(sys_msg)
            self.unread.setdefault(to_id, {})[from_id] = int(self.unread.get(to_id, {}).get(from_id, 0)) + 1
            self._save_disk()
            pub = {k: v for k, v in inv.items() if not k.startswith("_")}
            return {"ok": True, "invite": pub}, 200

    def respond_session_invite(self, body):
        pid = str(body.get("playerId") or "").strip()[:48]
        inv_id = str(body.get("inviteId") or "").strip()[:64]
        decision = str(body.get("decision") or "").strip()
        dev_label = str(body.get("deviceLabel") or "🖥️ PC")[:24]
        if decision not in ("accept", "decline", "block"):
            return {"error": "Invalid session invite decision."}, 400

        with self.lock:
            target = next((x for x in self.session_invites if x["id"] == inv_id and x["toId"] == pid and x["status"] == "pending"), None)
            if not target:
                return {"error": "This session invite already expired or was answered."}, 404

            responder = self.players.get(pid) or self.known_players.get(pid) or {}
            r_name = str(body.get("playerName") or responder.get("name") or "Player")[:32]

            if decision == "block":
                target["status"] = "blocked"
                self.blocks.setdefault(pid, {})[target["fromId"]] = target["fromName"]
                self._save_disk()
                return {"ok": True, "decision": "blocked"}, 200

            if decision == "decline":
                target["status"] = "declined"
                self.notifications.setdefault(target["fromId"], []).append(
                    {
                        "kind": "session_declined",
                        "fromName": r_name,
                        "text": f"🌙 {r_name} politely declined your session invite for now.",
                        "ts": time.time(),
                    }
                )
                self._save_disk()
                return {"ok": True, "decision": "declined"}, 200

            # ACCEPT: grant authorized access to inviter's world (even if private!) & notify inviter to sync!
            target["status"] = "accepted"
            wid = target["worldId"]
            grant_token = str(target.get("_grantToken") or "")
            wsummary = self.manager._public_summary(wid, grant_token) if wid in self.manager.meta else None
            mode_label = "🎮 2P Network Co-Op" if target["mode"] == "coop_2p_network" else "🌍 Shared World Session"
            self.notifications.setdefault(target["fromId"], []).append(
                {
                    "kind": "session_accepted",
                    "mode": target["mode"],
                    "worldId": wid,
                    "fromId": pid,
                    "fromName": r_name,
                    "fromDeviceLabel": dev_label,
                    "text": f"✅ {r_name} ({dev_label}) accepted your {mode_label} invite & synced into {target['worldIcon']} {target['worldName']}!",
                    "ts": time.time(),
                }
            )
            self._save_disk()
            pub = {k: v for k, v in target.items() if not k.startswith("_")}
            return {"ok": True, "decision": "accepted", "invite": pub, "world": wsummary, "worldToken": grant_token}, 200


class ArenaMatchmaker:
    """
    Real-time 5-second 2v2 Online & Cross-Device Matchmaker + Remote Phone P2 Input Relay.
    - Supports: 2 Phones over Wi-Fi (Phone 1 Host + Phone 2 Partner), 2 Xbox Controllers on same TV,
      Solo on Xbox (auto-fills Smart AI Partner), and Online 2v2 (waits up to 5.0s for real allies
      & opponents, then auto-fills any missing seats with MMR-scaled AI so matches ALWAYS start fast!).
    """

    def __init__(self):
        self.lock = threading.Lock()
        self.matches = {}  # matchId -> dict
        self.seq = 0

    def _prune_locked(self, now):
        stale = [mid for mid, m in self.matches.items() if now - m.get("updatedAt", 0) > 240]
        for mid in stale:
            self.matches.pop(mid, None)

    def _finalize_if_due_locked(self, m, now, force=False):
        elapsed = now - m["createdAt"]
        seats = m["seats"]
        all_human = all(seats[k] is not None for k in ("blue1", "blue2", "red1", "red2"))
        if m["status"] == "waiting" and (force or all_human or elapsed >= m["waitSec"]):
            avg_mmr = m.get("mmr", 1000)
            if seats["blue2"] is None:
                seats["blue2"] = {
                    "type": "ai",
                    "name": m.get("defaultAllyName") or "GraxDRE",
                    "personaId": m.get("defaultAllyPersona") or "graxdre",
                    "mmr": avg_mmr,
                    "source": "Smart MMR AI Partner",
                }
            if seats["red1"] is None:
                seats["red1"] = {
                    "type": "ai",
                    "name": "Evil Rival 1",
                    "personaId": "evil_elena",
                    "mmr": avg_mmr,
                    "source": f"Evil Mirror AI ({avg_mmr} MMR)",
                }
            if seats["red2"] is None:
                seats["red2"] = {
                    "type": "ai",
                    "name": "Evil Rival 2",
                    "personaId": "evil_sora",
                    "mmr": avg_mmr,
                    "source": f"Evil Mirror AI ({avg_mmr} MMR)",
                }
            m["status"] = "ready"
            m["startedAt"] = now
            m["updatedAt"] = now

    def _serialize_locked(self, m, now):
        rem = max(0.0, round(m["waitSec"] - (now - m["createdAt"]), 2)) if m["status"] == "waiting" else 0.0
        return {
            "matchId": m["matchId"],
            "gameId": m["gameId"],
            "gameTitle": m["gameTitle"],
            "worldId": m["worldId"],
            "status": m["status"],
            "mode": m["mode"],
            "mmr": m["mmr"],
            "waitSec": m["waitSec"],
            "remainingSec": rem,
            "seats": m["seats"],
            "hostId": m["hostId"],
            "hostName": m["hostName"],
            "updatedAt": m["updatedAt"],
        }

    def join_or_create(self, body):
        with self.lock:
            now = time.time()
            self._prune_locked(now)
            game_id = str(body.get("gameId") or "arcade_bug_bomber").strip()[:48]
            game_title = str(body.get("gameTitle") or game_id).strip()[:80]
            world_id = str(body.get("worldId") or "main").strip()[:48]
            pid = str(body.get("playerId") or f"p_{int(now * 1000) % 999999}").strip()[:48]
            pname = str(body.get("playerName") or "Freder Seric").strip()[:32]
            persona_id = str(body.get("personaId") or "freder").strip()[:32]
            partner_name = str(body.get("partnerName") or "GraxDRE").strip()[:32]
            partner_persona = str(body.get("partnerPersona") or "graxdre").strip()[:32]
            mode = str(body.get("mode") or "auto").strip()[:24]  # auto | xbox_2pad | two_phones | solo_ai | online_2v2
            mmr = max(600, min(2400, int(body.get("mmr") or 1000)))
            target_match_id = str(body.get("matchId") or "").strip()[:48]
            want_role = str(body.get("wantRole") or "auto").strip()[:20]  # auto | ally | opponent

            # 1) Direct join by matchId (e.g. Phone 2 clicking "Join Partner's 2v2 Match!")
            if target_match_id and target_match_id in self.matches:
                m = self.matches[target_match_id]
                seats = m["seats"]
                # Already in match?
                for sk, sv in seats.items():
                    if sv and sv.get("playerId") == pid:
                        self._finalize_if_due_locked(m, now)
                        return {"ok": True, "match": self._serialize_locked(m, now), "mySeat": sk, "joined": True}, 200
                # Allow Phone 2 to take over blue2 even if match already started with AI partner!
                if want_role in ("auto", "ally") and (seats["blue2"] is None or seats["blue2"].get("type") == "ai"):
                    seats["blue2"] = {
                        "type": "human_phone" if mode == "two_phones" else "human_online",
                        "playerId": pid,
                        "name": pname,
                        "personaId": persona_id,
                        "mmr": mmr,
                        "source": "📱 Partner Phone 2 Connected!",
                    }
                    m["updatedAt"] = now
                    return {"ok": True, "match": self._serialize_locked(m, now), "mySeat": "blue2", "joined": True}, 200
                for opp_seat in ("red1", "red2"):
                    if seats[opp_seat] is None or seats[opp_seat].get("type") == "ai":
                        seats[opp_seat] = {
                            "type": "human_online",
                            "playerId": pid,
                            "name": pname,
                            "personaId": persona_id,
                            "mmr": mmr,
                            "source": "🌐 Live Online Rival",
                        }
                        m["updatedAt"] = now
                        return {"ok": True, "match": self._serialize_locked(m, now), "mySeat": opp_seat, "joined": True}, 200

            # 2) Auto-match into an existing WAITING 2v2 queue for the same game — preferring REAL PLAYERS closest to your MMR!
            waiting_candidates = []
            for m in self.matches.values():
                if m["status"] != "waiting" or m["gameId"] != game_id:
                    continue
                if m["hostId"] == pid:
                    if mode and mode != m.get("mode"):
                        m["mode"] = mode
                        m["createdAt"] = now
                        m["updatedAt"] = now
                        if m["seats"]["blue2"] is None or m["seats"]["blue2"].get("type") != "human_phone":
                            if mode == "xbox_2pad":
                                m["seats"]["blue2"] = {
                                    "type": "human_local",
                                    "playerId": f"{pid}_pad2",
                                    "name": partner_name,
                                    "personaId": partner_persona,
                                    "mmr": mmr,
                                    "source": "🎮 Xbox Controller 2 (Couch Co-Op)",
                                }
                            elif mode == "solo_ai":
                                m["seats"]["blue2"] = {
                                    "type": "ai",
                                    "name": partner_name,
                                    "personaId": partner_persona,
                                    "mmr": mmr,
                                    "source": "🤖 Smart MMR AI Partner (Solo Xbox)",
                                }
                            else:
                                m["seats"]["blue2"] = None
                    self._finalize_if_due_locked(m, now)
                    return {"ok": True, "match": self._serialize_locked(m, now), "mySeat": "blue1", "joined": True}, 200
                if mode in ("solo_ai",):
                    continue
                mmr_diff = abs(int(m.get("mmr") or 1000) - mmr)
                waited = max(0.0, now - float(m.get("createdAt") or now))
                # Expanding real-player MMR window: ±220 MMR first 2.5s -> ±480 MMR next 1.5s -> open so queue never stalls!
                max_gap = 220 if waited < 2.5 else (480 if waited < 4.0 else 9999)
                if mmr_diff <= max_gap:
                    waiting_candidates.append((mmr_diff, m))

            waiting_candidates.sort(key=lambda item: item[0])
            for mmr_diff, m in waiting_candidates:
                seats = m["seats"]
                if want_role != "opponent" and seats["blue2"] is None:
                    seats["blue2"] = {
                        "type": "human_phone" if m["mode"] == "two_phones" or mode == "two_phones" else "human_online",
                        "playerId": pid,
                        "name": pname,
                        "personaId": persona_id,
                        "mmr": mmr,
                        "source": f"🌐 Matched Real Ally ({mmr} MMR · Δ{mmr_diff})!",
                    }
                    m["mmr"] = round((int(m.get("mmr") or mmr) + mmr) / 2)
                    m["updatedAt"] = now
                    self._finalize_if_due_locked(m, now)
                    return {"ok": True, "match": self._serialize_locked(m, now), "mySeat": "blue2", "joined": True}, 200
                for opp_seat in ("red1", "red2"):
                    if seats[opp_seat] is None:
                        seats[opp_seat] = {
                            "type": "human_online",
                            "playerId": pid,
                            "name": pname,
                            "personaId": persona_id,
                            "mmr": mmr,
                            "source": f"🌐 Matched Real Rival ({mmr} MMR · Δ{mmr_diff})!",
                        }
                        m["updatedAt"] = now
                        self._finalize_if_due_locked(m, now)
                        return {"ok": True, "match": self._serialize_locked(m, now), "mySeat": opp_seat, "joined": True}, 200

            # 3) Create a fresh 5-second 2v2 Matchmaking Lobby!
            self.seq += 1
            mid = f"mm2v2_{self.seq}_{int(now) % 10000}"
            blue2_seat = None
            if mode == "xbox_2pad":
                blue2_seat = {
                    "type": "human_local",
                    "playerId": f"{pid}_pad2",
                    "name": partner_name,
                    "personaId": partner_persona,
                    "mmr": mmr,
                    "source": "🎮 Xbox Controller 2 (Couch Co-Op)",
                }
            elif mode == "solo_ai":
                blue2_seat = {
                    "type": "ai",
                    "name": partner_name,
                    "personaId": partner_persona,
                    "mmr": mmr,
                    "source": "🤖 Smart MMR AI Partner (Solo Xbox)",
                }

            m = {
                "matchId": mid,
                "gameId": game_id,
                "gameTitle": game_title,
                "worldId": world_id,
                "hostId": pid,
                "hostName": pname,
                "mode": mode,
                "mmr": mmr,
                "waitSec": 5.0,
                "createdAt": now,
                "updatedAt": now,
                "status": "waiting",
                "defaultAllyName": partner_name,
                "defaultAllyPersona": partner_persona,
                "seats": {
                    "blue1": {
                        "type": "human_local",
                        "playerId": pid,
                        "name": pname,
                        "personaId": persona_id,
                        "mmr": mmr,
                        "source": "👑 Host (Local Device)",
                    },
                    "blue2": blue2_seat,
                    "red1": None,
                    "red2": None,
                },
                "remoteInput": {
                    "blue2": {"lx": 0.0, "ly": 0.0, "seq": 0, "buttons": [], "ts": 0.0}
                },
            }
            self.matches[mid] = m
            return {"ok": True, "match": self._serialize_locked(m, now), "mySeat": "blue1", "joined": False}, 200

    def get_status(self, match_id, force_start=False):
        with self.lock:
            now = time.time()
            self._prune_locked(now)
            m = self.matches.get(match_id)
            if not m:
                return {"ok": False, "error": "Matchmaking ticket expired."}, 404
            self._finalize_if_due_locked(m, now, force=force_start)
            return {"ok": True, "match": self._serialize_locked(m, now)}, 200

    def list_open(self, viewer_pid=""):
        with self.lock:
            now = time.time()
            self._prune_locked(now)
            out = []
            for m in self.matches.values():
                if now - m["updatedAt"] > 120:
                    continue
                if viewer_pid and m["hostId"] == viewer_pid:
                    continue
                self._finalize_if_due_locked(m, now)
                out.append(self._serialize_locked(m, now))
            out.sort(key=lambda x: -x["updatedAt"])
            return {"ok": True, "matches": out[:6]}, 200

    def push_input(self, body):
        with self.lock:
            now = time.time()
            mid = str(body.get("matchId") or "").strip()[:48]
            m = self.matches.get(mid)
            if not m:
                return {"ok": False, "error": "Match not found."}, 404
            seat = str(body.get("seat") or "blue2").strip()[:16]
            slot = m["remoteInput"].setdefault(seat, {"lx": 0.0, "ly": 0.0, "seq": 0, "buttons": [], "ts": 0.0})
            slot["lx"] = max(-1.0, min(1.0, float(body.get("lx") or 0.0)))
            slot["ly"] = max(-1.0, min(1.0, float(body.get("ly") or 0.0)))
            btn = str(body.get("btn") or "").strip()[:16]
            if btn:
                slot["seq"] += 1
                slot["buttons"].append({"seq": slot["seq"], "btn": btn, "ts": now})
                slot["buttons"] = slot["buttons"][-16:]
            slot["ts"] = now
            m["updatedAt"] = now
            return {"ok": True, "seq": slot["seq"]}, 200

    def get_inputs(self, match_id, since_seq=0):
        with self.lock:
            now = time.time()
            m = self.matches.get(match_id)
            if not m:
                return {"ok": False, "error": "Match not found."}, 404
            slot = m["remoteInput"].get("blue2") or {"lx": 0.0, "ly": 0.0, "seq": 0, "buttons": [], "ts": 0.0}
            active = (now - slot.get("ts", 0.0)) < 6.0
            fresh_btns = [b for b in slot.get("buttons", []) if b["seq"] > since_seq]
            return {
                "ok": True,
                "active": active,
                "lx": slot["lx"] if active else 0.0,
                "ly": slot["ly"] if active else 0.0,
                "seq": slot["seq"],
                "buttons": fresh_btns,
                "blue2Seat": m["seats"].get("blue2"),
            }, 200


MARIO_COURSES_PATH = os.path.join(ROOT, "mario_maker_courses.json")


class MarioMakerCourseStore:
    def __init__(self):
        self.lock = threading.RLock()
        self.courses = []
        self._load_disk()
        if not self.courses:
            self.courses = self._build_starter_courses()
            self._save_disk()
        print(f"[MarioMaker] Course World ready ({len(self.courses)} clear-checked courses)", flush=True)

    @staticmethod
    def _empty_grid():
        return [[0 for _ in range(64)] for _ in range(14)]

    @classmethod
    def _build_starter_courses(cls):
        # 3 authentic, guaranteed-solvable clear-checked starter community levels!
        def make_level_1():
            g = cls._empty_grid()
            for x in range(64):
                if x not in (16, 17, 36, 37, 38):
                    g[12][x] = 1
                    g[13][x] = 1
            for x in range(8, 13):
                g[8][x] = 2 if x != 10 else 7
            g[11][14] = 11  # Spring
            g[11][22] = 8   # Goomba
            g[11][26] = 9   # Koopa
            g[11][31] = 12  # Checkpoint 1!
            for x in range(34, 41):
                g[9][x] = 4   # Cloud bridge
                g[7][x] = 6   # Coins
            g[11][45] = 5   # Pipe
            g[10][45] = 5
            g[11][50] = 8
            g[11][53] = 9
            g[11][60] = 13  # Goal flagpole!
            return g

        def make_level_2():
            g = cls._empty_grid()
            for x in range(64):
                if x not in (18, 19, 20, 42, 43, 44):
                    g[12][x] = 14 if (8 <= x <= 38) else 1
                    g[13][x] = 1
            g[9][12] = 7
            g[11][16] = 11
            g[11][25] = 8
            g[11][29] = 12  # Checkpoint
            for x in range(32, 37):
                g[8][x] = 3
                g[6][x] = 6
            g[10][43] = 4
            g[11][48] = 9
            g[11][52] = 8
            g[11][60] = 13
            return g

        def make_level_3():
            g = cls._empty_grid()
            for x in range(64):
                if x not in (15, 16, 28, 29, 46, 47):
                    g[12][x] = 1
                    g[13][x] = 1
            g[9][7] = 7
            g[11][13] = 11
            g[11][21] = 10  # Firebar
            g[11][32] = 12  # Checkpoint
            for x in range(35, 42):
                g[8][x] = 2
                g[6][x] = 6
            g[11][44] = 11
            g[11][51] = 9
            g[11][54] = 8
            g[11][60] = 13
            return g

        now = int(time.time() * 1000)
        return [
            {
                "id": "crs_graxdre_meadow",
                "title": "Iloilo Sunset Spring Dash",
                "author": "GraxDRE",
                "theme": "overworld",
                "grid": make_level_1(),
                "checkpoints": 1,
                "clearTimeMs": 18400,
                "plays": 12,
                "clears": 9,
                "wrTimeMs": 15200,
                "wrHolder": "GraxDRE",
                "likes": 7,
                "createdAt": now - 7200000,
            },
            {
                "id": "crs_freder_ice",
                "title": "Ground-Pound Glacier Express",
                "author": "Freder Seric",
                "theme": "ice",
                "grid": make_level_2(),
                "checkpoints": 1,
                "clearTimeMs": 21600,
                "plays": 9,
                "clears": 5,
                "wrTimeMs": 19100,
                "wrHolder": "Freder Seric",
                "likes": 5,
                "createdAt": now - 3600000,
            },
            {
                "id": "crs_imani_castle",
                "title": "Velvet Fortress Firebar Trial",
                "author": "Imani Wanjiku",
                "theme": "castle",
                "grid": make_level_3(),
                "checkpoints": 1,
                "clearTimeMs": 24800,
                "plays": 6,
                "clears": 3,
                "wrTimeMs": 22900,
                "wrHolder": "Imani Wanjiku",
                "likes": 4,
                "createdAt": now - 1800000,
            },
        ]

    def _load_disk(self):
        if not os.path.exists(MARIO_COURSES_PATH):
            return
        try:
            with open(MARIO_COURSES_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, list):
                self.courses = [c for c in data if isinstance(c, dict) and c.get("id") and isinstance(c.get("grid"), list)]
        except Exception:
            pass

    def _save_disk(self):
        try:
            tmp = MARIO_COURSES_PATH + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(self.courses[:80], f)
            os.replace(tmp, MARIO_COURSES_PATH)
        except Exception:
            pass

    def list_courses(self):
        with self.lock:
            return {"ok": True, "courses": list(self.courses)}

    def upload_course(self, body: dict):
        if not body.get("clearChecksPassed"):
            return {"ok": False, "error": "Clear-Check from Start and every Checkpoint is required before uploading!"}, 400
        grid = body.get("grid")
        if not isinstance(grid, list) or len(grid) != 14 or not all(isinstance(r, list) and len(r) == 64 for r in grid):
            return {"ok": False, "error": "Invalid 64x14 course grid"}, 400
        has_goal = any(13 in row for row in grid)
        if not has_goal:
            return {"ok": False, "error": "Course must include a Goal Flagpole!"}, 400
        cp_count = sum(row.count(12) for row in grid)
        title = str(body.get("title") or "Untitled Velvet Course").strip()[:48] or "Untitled Velvet Course"
        author = str(body.get("author") or "Maker").strip()[:28] or "Maker"
        theme = str(body.get("theme") or "overworld").strip()[:20] or "overworld"
        clear_ms = max(1500, min(600000, int(body.get("clearTimeMs") or 20000)))
        course = {
            "id": f"crs_{int(time.time())}_{secrets.token_hex(3)}",
            "title": title,
            "author": author,
            "theme": theme,
            "grid": [[int(c) if isinstance(c, (int, float)) else 0 for c in row] for row in grid],
            "checkpoints": int(cp_count),
            "clearTimeMs": clear_ms,
            "plays": 1,
            "clears": 1,
            "wrTimeMs": clear_ms,
            "wrHolder": author,
            "likes": 1,
            "createdAt": int(time.time() * 1000),
        }
        with self.lock:
            self.courses.insert(0, course)
            self.courses = self.courses[:80]
            self._save_disk()
        return {"ok": True, "course": course}, 200

    def record_play(self, body: dict):
        cid = str(body.get("courseId") or "").strip()
        with self.lock:
            for c in self.courses:
                if c.get("id") == cid:
                    c["plays"] = int(c.get("plays") or 0) + 1
                    self._save_disk()
                    return {"ok": True, "course": c}, 200
        return {"ok": False, "error": "Course not found"}, 404

    def record_clear(self, body: dict):
        cid = str(body.get("courseId") or "").strip()
        player = str(body.get("playerName") or "Player").strip()[:28] or "Player"
        time_ms = max(1000, min(600000, int(body.get("timeMs") or 30000)))
        liked = bool(body.get("liked"))
        with self.lock:
            for c in self.courses:
                if c.get("id") == cid:
                    c["clears"] = int(c.get("clears") or 0) + 1
                    if int(c.get("plays") or 0) < c["clears"]:
                        c["plays"] = c["clears"]
                    if not c.get("wrTimeMs") or time_ms < int(c["wrTimeMs"]):
                        c["wrTimeMs"] = time_ms
                        c["wrHolder"] = player
                    if liked:
                        c["likes"] = int(c.get("likes") or 0) + 1
                    self._save_disk()
                    return {"ok": True, "course": c}, 200
        return {"ok": False, "error": "Course not found"}, 404


class MultiDevicePartyHub:
    """Multi-device Party & Fair-Fight Match Coordinator (max 2 players per device, 2..8+ total players!)."""

    def __init__(self, social):
        self.social = social
        self.lock = threading.Lock()
        self.parties = {}       # party_id -> dict
        self.player_party = {}  # pid -> party_id
        self.invites = []       # list of pending/recent party invites & join requests

    def _clamp_local(self, val):
        try:
            return max(1, min(2, int(val or 1)))
        except Exception:
            return 1

    def _member_info(self, pid, fallback_name="", fallback_dev="🖥️ PC", local_players=1, hero_id=""):
        p = self.social.players.get(pid) or self.social.known_players.get(pid) or {}
        return {
            "playerId": pid,
            "name": str(fallback_name or p.get("name") or "Player")[:32],
            "deviceLabel": str(fallback_dev or p.get("deviceLabel") or "🖥️ PC")[:24],
            "deviceType": str(p.get("deviceType") or "desktop")[:16],
            "localPlayers": self._clamp_local(local_players),
            "heroId": str(hero_id or "")[:32],
            "joinedAt": time.time(),
        }

    def _serialize_party(self, party, online_ids=None):
        if not party:
            return None
        online_set = online_ids if online_ids is not None else set(self.social.players.keys())
        members = []
        total_players = 0
        for m in party["members"].values():
            live = self.social.players.get(m["playerId"]) or self.social.known_players.get(m["playerId"]) or {}
            lp = self._clamp_local(m.get("localPlayers", 1))
            total_players += lp
            members.append(
                {
                    "playerId": m["playerId"],
                    "name": live.get("name") or m.get("name") or "Player",
                    "deviceLabel": live.get("deviceLabel") or m.get("deviceLabel") or "🖥️ PC",
                    "deviceType": live.get("deviceType") or m.get("deviceType") or "desktop",
                    "localPlayers": lp,
                    "heroId": m.get("heroId") or "",
                    "online": m["playerId"] in online_set,
                    "isHost": m["playerId"] == party.get("hostId"),
                }
            )
        members.sort(key=lambda x: (not x["isHost"], x["name"].lower()))
        match_size = max(2, total_players)
        return {
            "id": party["id"],
            "hostId": party["hostId"],
            "members": members,
            "deviceCount": len(members),
            "totalPlayers": total_players,
            "matchSize": match_size,
            "formatLabel": f"{match_size}v{match_size}",
            "activeGame": party.get("activeGame"),
            "updatedAt": party.get("updatedAt", time.time()),
        }

    def _remove_member_locked(self, pid):
        party_id = self.player_party.pop(pid, None)
        if not party_id or party_id not in self.parties:
            return
        party = self.parties[party_id]
        party["members"].pop(pid, None)
        if len(party["members"]) <= 1:
            # Disband when down to 0 or 1 device (solo returns cleanly to AI ally mode!)
            for rem_pid in list(party["members"].keys()):
                self.player_party.pop(rem_pid, None)
            self.parties.pop(party_id, None)
            return
        if party.get("hostId") == pid:
            party["hostId"] = next(iter(party["members"].keys()))
        party["updatedAt"] = time.time()

    def send_invite(self, body):
        from_id = str(body.get("fromId") or "").strip()[:48]
        to_id = str(body.get("toId") or "").strip()[:48]
        kind = str(body.get("kind") or "invite").strip()
        if kind not in ("invite", "join_request"):
            kind = "invite"
        local_players = self._clamp_local(body.get("localPlayers", 1))
        if not from_id or not to_id or from_id == to_id:
            return {"error": "Pick another online player."}, 400
        if self.social._is_blocked(from_id, to_id):
            return {"error": "Cannot connect with this player."}, 403

        with self.lock:
            sender = self.social.players.get(from_id) or self.social.known_players.get(from_id) or {}
            recipient = self.social.players.get(to_id) or self.social.known_players.get(to_id) or {}
            from_name = str(body.get("fromName") or sender.get("name") or "Player")[:32]
            to_name = str(body.get("toName") or recipient.get("name") or "Player")[:32]
            from_dev = str(body.get("deviceLabel") or sender.get("deviceLabel") or "🖥️ PC")[:24]

            # Already in the exact same party?
            p_from = self.player_party.get(from_id)
            p_to = self.player_party.get(to_id)
            if p_from and p_from == p_to:
                return {"ok": True, "alreadyInParty": True, "party": self._serialize_party(self.parties.get(p_from))}, 200

            now = time.time()
            # Deduplicate identical pending invite
            for inv in self.invites:
                if inv["status"] == "pending" and inv["fromId"] == from_id and inv["toId"] == to_id and inv["kind"] == kind:
                    inv["ts"] = now
                    inv["fromLocalPlayers"] = local_players
                    return {"ok": True, "invite": inv}, 200

            inv = {
                "id": f"ptyinv_{int(now * 1000)}_{secrets.token_hex(2)}",
                "kind": kind,
                "fromId": from_id,
                "fromName": from_name,
                "fromDeviceLabel": from_dev,
                "fromLocalPlayers": local_players,
                "toId": to_id,
                "toName": to_name,
                "ts": now,
                "status": "pending",
            }
            self.invites.append(inv)
            if len(self.invites) > 120:
                self.invites = self.invites[-120:]

            note_txt = (
                f"🎮 {from_name} ({from_dev}) invited you to join their Party & play all games together!"
                if kind == "invite"
                else f"🤝 {from_name} ({from_dev}) wants to connect to your game & play together!"
            )
            self.social.notifications.setdefault(to_id, []).append(
                {"kind": "party_invite", "fromId": from_id, "fromName": from_name, "text": note_txt, "ts": now}
            )
            return {"ok": True, "invite": inv}, 200

    def respond_invite(self, body):
        pid = str(body.get("playerId") or "").strip()[:48]
        inv_id = str(body.get("inviteId") or "").strip()[:64]
        decision = str(body.get("decision") or "").strip()
        local_players = self._clamp_local(body.get("localPlayers", 1))
        if not pid or not inv_id:
            return {"error": "Missing invite details."}, 400

        with self.lock:
            inv = next((x for x in self.invites if x["id"] == inv_id and x["toId"] == pid), None)
            if not inv:
                return {"error": "Party invite not found or expired."}, 404
            if inv["status"] != "pending":
                cur_p = self.parties.get(self.player_party.get(pid))
                return {"ok": True, "invite": inv, "party": self._serialize_party(cur_p)}, 200

            now = time.time()
            from_id = inv["fromId"]
            if decision != "accept":
                inv["status"] = "declined"
                self.social.notifications.setdefault(from_id, []).append(
                    {"kind": "party_declined", "fromId": pid, "text": f"🌙 {inv['toName']} declined the party invite for now.", "ts": now}
                )
                return {"ok": True, "invite": inv}, 200

            inv["status"] = "accepted"
            # Determine target party (for join_request, accepter is host; for invite, sender is host)
            preferred_host = pid if inv["kind"] == "join_request" else from_id
            other_id = from_id if preferred_host == pid else pid

            host_party_id = self.player_party.get(preferred_host)
            other_party_id = self.player_party.get(other_id)

            if host_party_id and host_party_id in self.parties:
                party = self.parties[host_party_id]
            elif other_party_id and other_party_id in self.parties:
                party = self.parties[other_party_id]
            else:
                new_id = f"pty_{int(now * 1000)}_{secrets.token_hex(2)}"
                party = {
                    "id": new_id,
                    "hostId": preferred_host,
                    "members": {},
                    "activeGame": None,
                    "updatedAt": now,
                }
                self.parties[new_id] = party

            # Merge any existing party members if other_id was in a different party!
            if other_party_id and other_party_id != party["id"] and other_party_id in self.parties:
                old_party = self.parties.pop(other_party_id)
                for m_pid, m_rec in old_party["members"].items():
                    if len(party["members"]) < 8:
                        party["members"][m_pid] = m_rec
                        self.player_party[m_pid] = party["id"]

            if from_id not in party["members"] and len(party["members"]) < 8:
                party["members"][from_id] = self._member_info(
                    from_id,
                    fallback_name=inv.get("fromName", ""),
                    fallback_dev=inv.get("fromDeviceLabel", "🖥️ PC"),
                    local_players=inv.get("fromLocalPlayers", 1),
                )
                self.player_party[from_id] = party["id"]
            if pid not in party["members"] and len(party["members"]) < 8:
                party["members"][pid] = self._member_info(
                    pid,
                    fallback_name=str(body.get("playerName") or inv.get("toName") or ""),
                    fallback_dev=str(body.get("deviceLabel") or "🖥️ PC"),
                    local_players=local_players,
                )
                self.player_party[pid] = party["id"]

            party["updatedAt"] = now
            pub = self._serialize_party(party)
            self.social.notifications.setdefault(from_id, []).append(
                {
                    "kind": "party_accepted",
                    "fromId": pid,
                    "text": f"🎉 {inv['toName']} accepted! You're now in a {pub['formatLabel']} Party ({pub['totalPlayers']} players) — all games play together!",
                    "ts": now,
                }
            )
            return {"ok": True, "invite": inv, "party": pub}, 200

    def set_local_players(self, body):
        pid = str(body.get("playerId") or "").strip()[:48]
        lp = self._clamp_local(body.get("localPlayers", 1))
        with self.lock:
            party_id = self.player_party.get(pid)
            party = self.parties.get(party_id) if party_id else None
            if party and pid in party["members"]:
                party["members"][pid]["localPlayers"] = lp
                party["updatedAt"] = time.time()
                return {"ok": True, "localPlayers": lp, "party": self._serialize_party(party)}, 200
            return {"ok": True, "localPlayers": lp, "party": None}, 200

    def launch_game(self, body):
        pid = str(body.get("playerId") or "").strip()[:48]
        game_id = str(body.get("gameId") or "").strip()[:64]
        game_title = str(body.get("gameTitle") or game_id)[:64]
        char_id = str(body.get("charId") or "").strip()[:48]
        if not pid or not game_id:
            return {"error": "Missing gameId"}, 400
        with self.lock:
            party_id = self.player_party.get(pid)
            party = self.parties.get(party_id) if party_id else None
            if not party:
                return {"ok": True, "party": None}, 200
            prev_seq = int((party.get("activeGame") or {}).get("seq") or 0)
            launcher = party["members"].get(pid) or {}
            now = time.time()
            party["activeGame"] = {
                "seq": prev_seq + 1,
                "gameId": game_id,
                "gameTitle": game_title,
                "charId": char_id,
                "launchedBy": pid,
                "launchedByName": launcher.get("name") or str(body.get("playerName") or "Teammate")[:32],
                "ts": now,
            }
            party["updatedAt"] = now
            return {"ok": True, "party": self._serialize_party(party)}, 200

    def leave_party(self, body):
        pid = str(body.get("playerId") or "").strip()[:48]
        if not pid:
            return {"ok": True}, 200
        with self.lock:
            self._remove_member_locked(pid)
            return {"ok": True, "party": None}, 200

    def get_snapshot_for_player(self, pid, global_online=None):
        now = time.time()
        with self.lock:
            for inv in self.invites:
                if inv["status"] == "pending" and now - inv.get("ts", 0) > 600:
                    inv["status"] = "expired"
            online_ids = set(self.social.players.keys())
            my_party_id = self.player_party.get(pid)
            my_party = self._serialize_party(self.parties.get(my_party_id), online_ids) if my_party_id else None

            incoming = [
                inv for inv in self.invites
                if inv["toId"] == pid and inv["status"] == "pending" and not self.social._is_blocked(pid, inv["fromId"])
            ]
            outgoing = [
                inv for inv in self.invites
                if inv["fromId"] == pid and now - inv.get("ts", 0) < 300
            ][-6:]

            # Enrich globalOnline list with live party tags so clicking any online player shows their party!
            if isinstance(global_online, list):
                for p in global_online:
                    opid = p.get("id")
                    opty_id = self.player_party.get(opid)
                    opty = self.parties.get(opty_id) if opty_id else None
                    if opty:
                        tot = sum(self._clamp_local(m.get("localPlayers", 1)) for m in opty["members"].values())
                        p["partyId"] = opty_id
                        p["partySize"] = tot
                        p["inMyParty"] = bool(my_party_id and opty_id == my_party_id)
                        p["partyGameTitle"] = (opty.get("activeGame") or {}).get("gameTitle") or ""
                    else:
                        p["partyId"] = ""
                        p["partySize"] = 1
                        p["inMyParty"] = False
                        p["partyGameTitle"] = ""

            return {
                "party": my_party,
                "partyIncoming": incoming,
                "partyOutgoing": outgoing,
            }


class AccessGateManager:
    """Password Login Gate for external (Cloudflare Tunnel / Internet) access.
    Local home-network requests (localhost / LAN without proxy headers) bypass frictionlessly,
    while every external request must authenticate once with a 30-day signed HttpOnly cookie."""

    COOKIE_NAME = "velvet_gate"
    COOKIE_TTL_SEC = 30 * 24 * 3600  # 30 days
    MAX_FAILS = 10
    FAIL_WINDOW_SEC = 300

    def __init__(self, root_dir):
        self.root_dir = root_dir
        self.path = os.path.join(root_dir, "access_auth.json")
        self.lock = threading.Lock()
        self._mtime = 0.0
        self._fails = {}
        self.enabled = True
        self.local_bypass = True
        self.password = ""
        self.hmac_secret = ""
        self._load_or_create()

    def _generate_password(self):
        alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
        p1 = "".join(secrets.choice(alphabet) for _ in range(4))
        p2 = "".join(secrets.choice(alphabet) for _ in range(4))
        return f"Velvet-{p1}-{p2}"

    def _load_or_create(self):
        env_pw = (os.environ.get("VELVET_ACCESS_PASSWORD") or "").strip()
        if os.path.exists(self.path):
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    cfg = json.load(f)
                self.enabled = bool(cfg.get("enabled", True))
                self.local_bypass = bool(cfg.get("localBypass", True))
                self.password = env_pw or str(cfg.get("password") or "").strip()
                self.hmac_secret = str(cfg.get("hmacSecret") or "").strip()
                self._mtime = os.path.getmtime(self.path)
            except Exception:
                pass
        if not self.password:
            self.password = env_pw or self._generate_password()
        if not self.hmac_secret or len(self.hmac_secret) < 24:
            self.hmac_secret = secrets.token_hex(32)
        if not os.path.exists(self.path):
            try:
                with open(self.path, "w", encoding="utf-8") as f:
                    json.dump(
                        {
                            "enabled": self.enabled,
                            "localBypass": self.local_bypass,
                            "password": self.password,
                            "hmacSecret": self.hmac_secret,
                            "note": "Edit 'password' to change your external access password anytime (hot-reloads automatically!).",
                        },
                        f,
                        indent=2,
                    )
                self._mtime = os.path.getmtime(self.path)
            except Exception:
                pass
        print(f"[AuthGate] External Password Gate active (config: {self.path})", flush=True)

    def _maybe_reload(self):
        try:
            if os.path.exists(self.path):
                mt = os.path.getmtime(self.path)
                if mt != self._mtime:
                    self._load_or_create()
        except Exception:
            pass

    @staticmethod
    def _is_private_host(host_str):
        h = (host_str or "").strip().lower()
        if h.startswith("["):
            h = h.split("]")[0].lstrip("[")
        else:
            h = h.split(":")[0]
        if h in ("localhost", "127.0.0.1", "::1", "0.0.0.0"):
            return True
        if h.startswith("192.168.") or h.startswith("10."):
            return True
        if re.match(r"^172\.(1[6-9]|2\d|3[01])\.", h):
            return True
        return False

    def is_external_request(self, handler):
        hdrs = handler.headers
        # Any reverse-proxy / Cloudflare tunnel header ALWAYS marks the request as external!
        if (
            hdrs.get("CF-Connecting-IP")
            or hdrs.get("CF-Ray")
            or hdrs.get("X-Forwarded-For")
            or hdrs.get("X-Forwarded-Host")
        ):
            return True
        host = hdrs.get("Host") or ""
        if host and not self._is_private_host(host):
            return True
        peer_ip = handler.client_address[0] if handler.client_address else ""
        if peer_ip and not self._is_private_host(peer_ip):
            return True
        return False

    def is_https_request(self, handler):
        hdrs = handler.headers
        if (hdrs.get("X-Forwarded-Proto") or "").lower() == "https":
            return True
        if "https" in (hdrs.get("CF-Visitor") or "").lower():
            return True
        return False

    def get_client_ip(self, handler):
        hdrs = handler.headers
        cf_ip = (hdrs.get("CF-Connecting-IP") or "").strip()
        if cf_ip:
            return cf_ip[:64]
        xff = (hdrs.get("X-Forwarded-For") or "").split(",")[0].strip()
        if xff:
            return xff[:64]
        return str(handler.client_address[0] if handler.client_address else "unknown")[:64]

    def _signing_key(self):
        pw_hash = hashlib.sha256(self.password.encode("utf-8")).hexdigest()
        return f"{self.hmac_secret}:{pw_hash}".encode("utf-8")

    def issue_token(self):
        exp = int(time.time()) + self.COOKIE_TTL_SEC
        msg = f"v1.{exp}".encode("utf-8")
        sig = hmac.new(self._signing_key(), msg, hashlib.sha256).hexdigest()
        return f"{exp}.{sig}"

    def verify_token(self, token):
        if not token or "." not in token:
            return False
        try:
            exp_s, sig = token.split(".", 1)
            exp = int(exp_s)
            if exp < int(time.time()):
                return False
            msg = f"v1.{exp}".encode("utf-8")
            expected = hmac.new(self._signing_key(), msg, hashlib.sha256).hexdigest()
            return hmac.compare_digest(sig, expected)
        except Exception:
            return False

    def is_authorized(self, handler):
        self._maybe_reload()
        if not self.enabled or not self.password:
            return True
        if self.local_bypass and not self.is_external_request(handler):
            return True
        cookie_hdr = handler.headers.get("Cookie") or ""
        for part in cookie_hdr.split(";"):
            kv = part.strip()
            if kv.startswith(self.COOKIE_NAME + "="):
                val = kv.split("=", 1)[1].strip().strip('"')
                if self.verify_token(val):
                    return True
        return False

    def check_password(self, ip, candidate):
        self._maybe_reload()
        now = time.time()
        with self.lock:
            hist = [t for t in self._fails.get(ip, []) if now - t < self.FAIL_WINDOW_SEC]
            if len(hist) >= self.MAX_FAILS:
                self._fails[ip] = hist
                return False, True  # rate limited
            ok = bool(candidate) and hmac.compare_digest(str(candidate).strip(), self.password)
            if ok:
                self._fails.pop(ip, None)
                return True, False
            hist.append(now)
            self._fails[ip] = hist
            return False, False

    @staticmethod
    def sanitize_next(raw_next):
        nxt = str(raw_next or "/").strip()
        if not nxt.startswith("/") or nxt.startswith("//") or nxt.startswith("/_auth/"):
            return "/"
        return nxt[:240]

    def render_login_html(self, next_url="/", error_msg=""):
        safe_next = self.sanitize_next(next_url)
        err_html = (
            f'<div class="err">{error_msg}</div>'
            if error_msg
            else ""
        )
        return f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
<title>Velvet &amp; Spotlight · Privater Zugang</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
    padding: 20px; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    background: radial-gradient(circle at 25% 15%, #3b124a 0%, #160922 52%, #090510 100%);
    color: #f8fafc;
  }}
  .card {{
    width: 100%; max-width: 410px; padding: 28px 24px; border-radius: 20px;
    background: rgba(20, 11, 34, 0.92);
    border: 1.5px solid rgba(250, 204, 21, 0.45);
    box-shadow: 0 24px 70px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255,255,255,0.08);
    text-align: center;
  }}
  .badge {{
    display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 800;
    background: rgba(250, 204, 21, 0.16); color: #fde047; border: 1px solid rgba(250, 204, 21, 0.4);
    margin-bottom: 12px;
  }}
  h1 {{ margin: 0 0 6px; font-size: 1.55rem; color: #fff7fb; }}
  p {{ margin: 0 0 20px; font-size: 0.88rem; color: #cbd5e1; line-height: 1.45; }}
  .field {{ position: relative; margin-bottom: 14px; text-align: left; }}
  label {{ display: block; font-size: 0.78rem; font-weight: 700; color: #fde68a; margin-bottom: 6px; }}
  input[type=password], input[type=text] {{
    width: 100%; padding: 13px 44px 13px 14px; border-radius: 12px; font-size: 1rem;
    background: rgba(10, 6, 20, 0.9); color: #ffffff;
    border: 1.5px solid rgba(148, 163, 184, 0.4); outline: none;
  }}
  input:focus {{ border-color: #fde047; box-shadow: 0 0 0 3px rgba(250, 204, 21, 0.2); }}
  .eye {{
    position: absolute; right: 10px; bottom: 10px; background: none; border: none;
    color: #cbd5e1; font-size: 1.05rem; cursor: pointer; padding: 4px 6px;
  }}
  button.submit {{
    width: 100%; padding: 13px 16px; border-radius: 12px; border: none; cursor: pointer;
    font-size: 1rem; font-weight: 800; color: #160a1e;
    background: linear-gradient(90deg, #facc15, #f59e0b, #fb7185);
    box-shadow: 0 8px 24px rgba(250, 204, 21, 0.35);
  }}
  button.submit:hover {{ filter: brightness(1.06); }}
  .err {{
    margin-bottom: 14px; padding: 10px 12px; border-radius: 10px; font-size: 0.84rem; font-weight: 700;
    background: rgba(225, 29, 72, 0.2); border: 1px solid rgba(251, 113, 133, 0.6); color: #fecdd3;
  }}
  .foot {{ margin-top: 16px; font-size: 0.74rem; color: #94a3b8; }}
</style>
</head>
<body>
  <form class="card" method="POST" action="/_auth/login">
    <div class="badge">🔒 VELVET &amp; SPOTLIGHT · HTTPS</div>
    <h1>Privater Zugang</h1>
    <p>Bitte gib das Zugangs-Passwort ein, um Velvet &amp; Spotlight von unterwegs zu öffnen. Dein Gerät bleibt 30 Tage eingeloggt.</p>
    {err_html}
    <input type="hidden" name="next" value="{safe_next}" />
    <div class="field">
      <label for="pw">Zugangs-Passwort</label>
      <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus placeholder="Passwort eingeben…" />
      <button type="button" class="eye" aria-label="Passwort anzeigen" onclick="var i=document.getElementById('pw');i.type=i.type==='password'?'text':'password';">👁️</button>
    </div>
    <button type="submit" class="submit">✨ Einloggen &amp; Spielen</button>
    <div class="foot">Geschützt per HTTPS-Tunnel · Im Heim-WLAN automatisch ohne Passwort</div>
  </form>
</body>
</html>"""


tts_engine = NeuralTTSEngine()
dream_image_studio = DreamImageStudio()
mario_course_store = MarioMakerCourseStore()
world_manager = MultiWorldManager()
social_hub = GlobalPlayerSocialHub(world_manager)
party_hub = MultiDevicePartyHub(social_hub)
arena_matchmaker = ArenaMatchmaker()
access_gate = AccessGateManager(ROOT)


class VelvetHandler(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".webmanifest": "application/manifest+json",
        ".svg": "image/svg+xml",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, format, *args):
        # Keep console clean while polling Co-Op, Live World heartbeats & lightweight offline-sync pings
        req = str(args[0]) if args else ""
        if "/api/coop/" in req or "/api/world/heartbeat" in req or "/api/network" in req or "/api/matchmaking/" in req:
            return
        super().log_message(format, *args)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-World-Id, X-World-Token")
        if self.path.startswith("/sw.js"):
            self.send_header("Service-Worker-Allowed", "/")
            self.send_header("Cache-Control", "no-store")
        elif self.path.endswith((".js", ".css", ".html", ".webmanifest")) or self.path == "/":
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def send_json(self, obj, status=200):
        data = json.dumps(obj).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def read_json(self):
        try:
            length = max(0, min(5_000_000, int(self.headers.get("Content-Length", "0"))))
        except (TypeError, ValueError):
            length = 0
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            return json.loads(raw.decode("utf-8"))
        except Exception:
            return {}

    def _get_world_room(self, qs=None, body=None):
        qs = qs or {}
        body = body or {}
        wid = (
            body.get("worldId")
            or (qs.get("world") or [None])[0]
            or self.headers.get("X-World-Id")
            or "main"
        )
        tok = (
            body.get("worldToken")
            or (qs.get("token") or [None])[0]
            or self.headers.get("X-World-Token")
            or ""
        )
        return world_manager.resolve_room(wid, tok)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)

        if parsed.path == "/favicon.ico":
            self.send_response(204)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        # External Access Password Login / Logout Routes
        if parsed.path == "/_auth/login":
            nxt = (qs.get("next") or ["/"])[0]
            if access_gate.is_authorized(self):
                self.send_response(302)
                self.send_header("Location", access_gate.sanitize_next(nxt))
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            html_bytes = access_gate.render_login_html(next_url=nxt).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(html_bytes)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(html_bytes)
            return

        if parsed.path == "/_auth/logout":
            sec = "; Secure" if access_gate.is_https_request(self) else ""
            self.send_response(302)
            self.send_header("Set-Cookie", f"{access_gate.COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax{sec}")
            self.send_header("Location", "/_auth/login")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        # Protect local server source, binaries, persisted world data, auth config & Windows launcher scripts from HTTP GET
        low_path = parsed.path.lower()
        if (
            low_path.endswith((".py", ".bat", ".tmp", ".exe"))
            or low_path.strip("/") in (
                "world_state.json",
                "worlds_registry.json",
                "global_social.json",
                "mario_maker_courses.json",
                "access_auth.json",
                "public_tunnel_url.txt",
            )
            or low_path.startswith("/worlds/")
            or low_path.startswith("/tools/")
        ):
            self.send_error(403, "Forbidden")
            return

        # Enforce Password Gate for ALL external requests (Cloudflare Tunnel / outside LAN)!
        # Allow /manifest.webmanifest cleanly because mobile browsers fetch PWA manifests without cookies by spec.
        if parsed.path != "/manifest.webmanifest" and not access_gate.is_authorized(self):
            if parsed.path.startswith("/api/"):
                self.send_json({"ok": False, "error": "Authentication required", "loginUrl": "/_auth/login"}, status=401)
                return
            if parsed.path in ("/", "/index.html", "/xbox", "/tv", "/p2"):
                nxt_q = urllib.parse.quote(self.path, safe="/?=&")
                self.send_response(302)
                self.send_header("Location", f"/_auth/login?next={nxt_q}")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            self.send_error(401, "Authentication required")
            return

        # Short couch-friendly URLs for Xbox Series S Edge & 2nd Phone (preserve optional ?world=<id>!)
        w_qs = (qs.get("world") or [None])[0]
        w_suffix = f"&world={urllib.parse.quote(w_qs)}" if w_qs else ""
        if parsed.path in ("/xbox", "/tv"):
            self.send_response(302)
            self.send_header("Location", f"/?tv=xbox&coop=both{w_suffix}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        if parsed.path == "/p2":
            self.send_response(302)
            self.send_header("Location", f"/?coop=p2{w_suffix}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        if parsed.path == "/api/tts/status":
            self.send_json({"ok": True, "neural": HAS_EDGE_TTS})
            return

        if parsed.path == "/api/dream-image/status":
            self.send_json(dream_image_studio.get_status())
            return

        if parsed.path == "/api/mario-maker/courses":
            self.send_json(mario_course_store.list_courses())
            return

        if parsed.path == "/api/matchmaking/status":
            mid = (qs.get("matchId") or [""])[0]
            res, code = arena_matchmaker.get_status(mid)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/matchmaking/open":
            pid = (qs.get("playerId") or [""])[0]
            res, code = arena_matchmaker.list_open(viewer_pid=pid)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/matchmaking/inputs":
            mid = (qs.get("matchId") or [""])[0]
            try:
                since = int((qs.get("since") or ["0"])[0])
            except ValueError:
                since = 0
            res, code = arena_matchmaker.get_inputs(mid, since_seq=since)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/worlds":
            tok_header = self.headers.get("X-World-Token") or ""
            wid_header = self.headers.get("X-World-Id") or ""
            tmap = {wid_header: tok_header} if wid_header and tok_header else {}
            self.send_json({"ok": True, "worlds": world_manager.list_worlds(tmap)})
            return

        if parsed.path == "/api/leaderboards":
            with social_hub.lock:
                lb = social_hub.build_leaderboards(viewer_pid=None)
            self.send_json({"ok": True, "leaderboards": lb})
            return

        if parsed.path == "/api/saveslots/popular":
            with social_hub.lock:
                rows = sorted(
                    social_hub.slot_popularity.values(),
                    key=lambda x: (-int(x.get("uses") or 0), str(x.get("id") or "")),
                )
                standard_id = rows[0]["id"] if rows else "slot_main"
            self.send_json({"ok": True, "standardSlotId": standard_id, "slots": rows})
            return

        if parsed.path == "/api/devices/sync":
            pk = (qs.get("playerKey") or ["p1"])[0]
            inc = (qs.get("includeVault") or ["0"])[0] == "1"
            self.send_json(social_hub.build_device_sync_snapshot(player_key=pk, include_vault=inc))
            return

        if parsed.path == "/api/world/moderation":
            room, err = self._get_world_room(qs=qs)
            if err:
                self.send_json(err, status=403)
                return
            self.send_json(room.get_moderation_snapshot())
            return

        if parsed.path == "/api/network":
            ip = get_lan_ip()
            pub_url = ""
            try:
                p_file = os.path.join(ROOT, "public_tunnel_url.txt")
                if os.path.exists(p_file):
                    pub_url = open(p_file, "r", encoding="utf-8").read().strip()
            except Exception:
                pub_url = ""
            self.send_json({
                "ok": True,
                "serverTime": time.time(),
                "lanIp": ip,
                "port": PORT,
                "lanUrl": f"http://{ip}:{PORT}",
                "publicUrl": pub_url,
                "xboxUrl": f"http://{ip}:{PORT}/xbox",
                "joinP2Url": f"http://{ip}:{PORT}/p2",
                "joinP1Url": f"http://{ip}:{PORT}/?coop=p1",
            })
            return

        if parsed.path == "/api/coop/state":
            room, err = self._get_world_room(qs=qs)
            if err:
                self.send_json(err, status=403)
                return
            role = (qs.get("role") or [None])[0]
            self.send_json(room.get_snapshot(role=role))
            return

        if parsed.path == "/api/coop/minigame":
            room, err = self._get_world_room(qs=qs)
            if err:
                self.send_json(err, status=403)
                return
            try:
                since = int((qs.get("since") or ["0"])[0])
            except (TypeError, ValueError):
                since = 0
            role = (qs.get("role") or [None])[0]
            self.send_json(room.poll_mg_inputs(since=since, role=role))
            return

        if parsed.path == "/api/world/coop_mg/state":
            room, err = self._get_world_room(qs=qs)
            if err:
                self.send_json(err, status=403)
                return
            pid = (qs.get("playerId") or [""])[0]
            self.send_json({"ok": True, "session": room.get_coop_mg_snapshot(pid)})
            return

        # Transparent Photoreal Portrait Fallback + On-Demand Studio Priority Queue:
        # If a newly added character's dedicated .jpg is still queued in the background portrait renderer,
        # immediately prioritize it AND serve a heritage- & gender-matched real editorial studio .jpg
        # with Cache-Control: no-store + X-Portrait-Fallback: 1 so it upgrades automatically once rendered!
        if parsed.path.startswith("/assets/images/") and parsed.path.lower().endswith(".jpg"):
            fname = os.path.basename(parsed.path)
            if fname and not fname.startswith("_") and re.match(r"^[A-Za-z0-9_.\-]+\.jpg$", fname):
                target_path = os.path.join(ROOT, "assets", "images", fname)
                if not os.path.exists(target_path) or os.path.getsize(target_path) < 4096:
                    self._enqueue_priority_portrait(fname)
                    fb_path = self._resolve_portrait_fallback(fname)
                    if fb_path and os.path.exists(fb_path):
                        try:
                            with open(fb_path, "rb") as f:
                                data = f.read()
                            self.send_response(200)
                            self.send_header("Content-Type", "image/jpeg")
                            self.send_header("Content-Length", str(len(data)))
                            self.send_header("Cache-Control", "no-store")
                            self.send_header("X-Portrait-Fallback", "1")
                            self.end_headers()
                            self.wfile.write(data)
                            return
                        except (ConnectionAbortedError, BrokenPipeError, ConnectionResetError):
                            return
                        except Exception:
                            pass

        super().do_GET()

    _portrait_lock = threading.Lock()
    _portrait_fallback_cache = None
    _portrait_queued_set = set()

    @classmethod
    def _enqueue_priority_portrait(cls, fname):
        try:
            with cls._portrait_lock:
                if fname in cls._portrait_queued_set:
                    return
                cls._portrait_queued_set.add(fname)
                qpath = os.path.join(ROOT, "assets", "images", "_priority_portrait_queue.txt")
                with open(qpath, "a", encoding="utf-8") as qf:
                    qf.write(fname + "\n")
        except Exception:
            pass

    @classmethod
    def _resolve_portrait_fallback(cls, fname):
        img_dir = os.path.join(ROOT, "assets", "images")
        with cls._portrait_lock:
            if cls._portrait_fallback_cache is None:
                mpath = os.path.join(img_dir, "_portrait_fallback_map.json")
                try:
                    with open(mpath, "r", encoding="utf-8") as mf:
                        cls._portrait_fallback_cache = json.load(mf)
                except Exception:
                    cls._portrait_fallback_cache = {}
            fb_name = cls._portrait_fallback_cache.get(fname)
        if fb_name:
            cand = os.path.join(img_dir, fb_name)
            if os.path.exists(cand) and os.path.getsize(cand) >= 4096:
                return cand
        default_cand = os.path.join(img_dir, "elena.jpg")
        return default_cand if os.path.exists(default_cand) else None

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)

        # External Access Password Login / Logout POST Endpoints
        if parsed.path == "/_auth/login":
            try:
                length = max(0, min(65536, int(self.headers.get("Content-Length", "0"))))
            except (TypeError, ValueError):
                length = 0
            raw = self.rfile.read(length).decode("utf-8", errors="ignore") if length > 0 else ""
            ctype = (self.headers.get("Content-Type") or "").lower()
            if "application/json" in ctype:
                try:
                    data = json.loads(raw or "{}")
                except Exception:
                    data = {}
                pw = str(data.get("password") or "")
                nxt = access_gate.sanitize_next(data.get("next") or "/")
                want_json = True
            else:
                form = urllib.parse.parse_qs(raw)
                pw = (form.get("password") or [""])[0]
                nxt = access_gate.sanitize_next((form.get("next") or ["/"])[0])
                want_json = "application/json" in (self.headers.get("Accept") or "").lower()

            ip = access_gate.get_client_ip(self)
            ok, limited = access_gate.check_password(ip, pw)
            if limited:
                if want_json:
                    self.send_json({"ok": False, "error": "Zu viele Fehlversuche. Bitte 5 Minuten warten."}, status=429)
                else:
                    html_bytes = access_gate.render_login_html(next_url=nxt, error_msg="⛔ Zu viele Fehlversuche. Bitte 5 Minuten warten.").encode("utf-8")
                    self.send_response(429)
                    self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(html_bytes)))
                    self.send_header("Cache-Control", "no-store")
                    self.end_headers()
                    self.wfile.write(html_bytes)
                return

            if not ok:
                if want_json:
                    self.send_json({"ok": False, "error": "Falsches Passwort."}, status=401)
                else:
                    html_bytes = access_gate.render_login_html(next_url=nxt, error_msg="❌ Falsches Passwort — bitte erneut versuchen.").encode("utf-8")
                    self.send_response(401)
                    self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(html_bytes)))
                    self.send_header("Cache-Control", "no-store")
                    self.end_headers()
                    self.wfile.write(html_bytes)
                return

            tok = access_gate.issue_token()
            sec = "; Secure" if access_gate.is_https_request(self) else ""
            cookie_val = f"{access_gate.COOKIE_NAME}={tok}; Path=/; Max-Age={access_gate.COOKIE_TTL_SEC}; HttpOnly; SameSite=Lax{sec}"
            if want_json:
                payload = json.dumps({"ok": True, "next": nxt}).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(payload)))
                self.send_header("Set-Cookie", cookie_val)
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(payload)
            else:
                self.send_response(303)
                self.send_header("Set-Cookie", cookie_val)
                self.send_header("Location", nxt)
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", "0")
                self.end_headers()
            return

        if parsed.path == "/_auth/logout":
            sec = "; Secure" if access_gate.is_https_request(self) else ""
            self.send_response(303)
            self.send_header("Set-Cookie", f"{access_gate.COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax{sec}")
            self.send_header("Location", "/_auth/login")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        if not access_gate.is_authorized(self):
            self.send_json({"ok": False, "error": "Authentication required", "loginUrl": "/_auth/login"}, status=401)
            return

        if parsed.path == "/api/worlds/create":
            body = self.read_json()
            res, code = world_manager.create_world(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/worlds/join":
            body = self.read_json()
            res, code = world_manager.join_world(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/coop/state":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            rev = room.push_state(
                body.get("state"),
                updated_by=body.get("updatedBy", "p1"),
                sender_id=body.get("senderId", ""),
                note=body.get("note", ""),
            )
            if rev == -1:
                self.send_json({"error": "⛔ You are blocked from modifying this world.", "blocked": True}, status=403)
                return
            self.send_json({"ok": True, "revision": rev})
            return

        if parsed.path == "/api/coop/minigame":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            ev = room.push_mg_input(
                player=body.get("player", "p2"),
                action=body.get("action", "hit"),
                sender_id=body.get("senderId", ""),
            )
            self.send_json({"ok": True, "event": ev})
            return

        if parsed.path == "/api/world/heartbeat":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res = room.heartbeat(body)
            if res.get("ok"):
                global_snap = social_hub.heartbeat(body, room.world_id)
                res.update(global_snap)
                pid = str(body.get("playerId") or "").strip()[:48]
                if pid:
                    res.update(party_hub.get_snapshot_for_player(pid, res.get("globalOnline")))
            self.send_json(res, status=200 if res.get("ok") else 400)
            return

        if parsed.path == "/api/party/invite":
            body = self.read_json()
            res, code = party_hub.send_invite(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/party/respond":
            body = self.read_json()
            res, code = party_hub.respond_invite(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/party/set_local":
            body = self.read_json()
            res, code = party_hub.set_local_players(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/party/launch":
            body = self.read_json()
            res, code = party_hub.launch_game(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/party/leave":
            body = self.read_json()
            res, code = party_hub.leave_party(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/interact":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.send_interaction(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/respond":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.respond_interaction(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/coop_mg/start":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.start_coop_mg(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/coop_mg/pulse":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.pulse_coop_mg(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/block":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.update_block(body)
            if code == 200:
                social_hub.set_block(
                    str(body.get("playerId") or "").strip()[:48],
                    str(body.get("targetId") or "").strip()[:48],
                    str(body.get("targetName") or "").strip()[:32],
                    action=str(body.get("action") or "block"),
                )
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/social/dm/send":
            body = self.read_json()
            res, code = social_hub.send_dm(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/social/dm/read":
            body = self.read_json()
            res, code = social_hub.mark_dm_read(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/social/session/invite":
            body = self.read_json()
            res, code = social_hub.send_session_invite(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/social/session/respond":
            body = self.read_json()
            res, code = social_hub.respond_session_invite(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/story":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.post_story(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/venture/create":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.create_venture(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/venture/member":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.update_venture_membership(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/venture/run":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.run_venture_action(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/date/send":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.send_player_date(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/date/react":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.react_player_date(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/moderation/update":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.update_moderation(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/world/actions/log":
            body = self.read_json()
            room, err = self._get_world_room(body=body)
            if err:
                self.send_json(err, status=403)
                return
            res, code = room.log_world_action(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/saveslots/use":
            body = self.read_json()
            sid = re.sub(r"[^a-zA-Z0-9_-]", "", str(body.get("slotId") or ""))[:40] or "slot_main"
            label = str(body.get("label") or sid)[:40]
            icon = str(body.get("icon") or "💾")[:6]
            with social_hub.lock:
                cur = social_hub.slot_popularity.get(sid) or {"id": sid, "label": label, "icon": icon, "uses": 0, "lastUsed": 0}
                cur["uses"] = int(cur.get("uses") or 0) + 1
                if label:
                    cur["label"] = label
                if icon:
                    cur["icon"] = icon
                cur["lastUsed"] = time.time()
                social_hub.slot_popularity[sid] = cur
                social_hub._save_disk()
                rows = sorted(
                    social_hub.slot_popularity.values(),
                    key=lambda x: (-int(x.get("uses") or 0), str(x.get("id") or "")),
                )
                standard_id = rows[0]["id"] if rows else "slot_main"
            self.send_json({"ok": True, "standardSlotId": standard_id, "slots": rows})
            return

        if parsed.path == "/api/devices/heartbeat":
            body = self.read_json()
            res, code = social_hub.device_heartbeat(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/devices/policy":
            body = self.read_json()
            res, code = social_hub.update_device_policy(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/devices/transfer":
            body = self.read_json()
            res, code = social_hub.transfer_device_buckets(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/matchmaking/join":
            body = self.read_json()
            res, code = arena_matchmaker.join_or_create(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/matchmaking/start_now":
            body = self.read_json()
            mid = str(body.get("matchId") or "").strip()[:48]
            res, code = arena_matchmaker.get_status(mid, force_start=True)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/matchmaking/input":
            body = self.read_json()
            res, code = arena_matchmaker.push_input(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/mario-maker/courses/upload":
            body = self.read_json()
            res, code = mario_course_store.upload_course(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/mario-maker/courses/play":
            body = self.read_json()
            res, code = mario_course_store.record_play(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/mario-maker/courses/clear":
            body = self.read_json()
            res, code = mario_course_store.record_clear(body)
            self.send_json(res, status=code)
            return

        if parsed.path == "/api/dream-image":
            body = self.read_json()
            res = dream_image_studio.generate(body)
            self.send_json(res, status=200)
            return

        if parsed.path == "/api/dream-image/reject":
            body = self.read_json()
            res = dream_image_studio.reject_cached_banner(
                url_path=body.get("url", ""),
                provider=body.get("provider", "pollinations"),
            )
            self.send_json(res, status=200)
            return

        if parsed.path == "/api/tts":
            body = self.read_json()
            audio_bytes, mime = tts_engine.synthesize(
                text=body.get("text", ""),
                neural_voice=body.get("neuralVoice", "en-US-AvaMultilingualNeural"),
                rate_str=body.get("neuralRate", "+0%"),
                pitch_str=body.get("neuralPitch", "+0Hz"),
                volume_str=body.get("neuralVolume", "+0%"),
                sapi_voice=body.get("voice", "Zira"),
                sapi_rate=int(body.get("rate", 0)),
                gender=body.get("gender", ""),
            )
            if not audio_bytes:
                self.send_response(503)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            self.send_response(200)
            self.send_header("Content-Type", mime)
            self.send_header("Content-Length", str(len(audio_bytes)))
            self.end_headers()
            try:
                self.wfile.write(audio_bytes)
            except (ConnectionAbortedError, BrokenPipeError, ConnectionResetError):
                pass
            return

        self.send_response(404)
        self.send_header("Content-Length", "0")
        self.end_headers()


class HighConcurrencyVelvetServer(http.server.ThreadingHTTPServer):
    # Handle 150+ simultaneous HTTP/2 multiplexed ES-module bursts from Cloudflare Tunnel without WSAECONNREFUSED!
    request_queue_size = 512
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    server = HighConcurrencyVelvetServer(("0.0.0.0", PORT), VelvetHandler)
    print(f"Velvet & Spotlight running at http://localhost:{PORT}  |  Wi-Fi LAN: http://{LAN_IP}:{PORT}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
