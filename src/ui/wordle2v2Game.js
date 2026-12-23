// Velvet & Spotlight — 🔤💖 2v2 VELVET WORDLE RUSH (FIND ALL 4 WORDS!)
// Simultaneous 4-Word Team Wordle Race (Quordle-style!) — 60fps Kawaii Canvas + Xbox / PC / Phone Ready!
//   • Blue Team (You + Partner / Phone 2 / Smart Deduction AI) vs 😈 Evil Rival Duo racing to find ALL 4 secret 5-letter words!
//   • Every guess applies to ALL 4 boards at once with authentic Wordle duplicate-letter Green/Gold/Slate scoring & tile flips!
//   • 4-Quadrant Live QWERTY Keyboard shows per-word letter clues at a glance!
//   • Xbox Controller: Stick/D-Pad Move Keys · [A] Tap Key · [X] Backspace · [RT/RB] Submit · [LB] Smart Word Fill · [Y] Shared Team Hint!
//   • PC Keyboard: Type A–Z, Backspace, Enter directly! · Phone: Direct touch-tap on keys & suggestion chips!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { mapClientToCanvas } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  renderMgQolToolbarHtml,
  safeFrameDt
} from '../engine/minigameAssists.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getArenaAiProfile } from '../engine/teamArenaMmr.js';
import { createAllyHypeSession } from '../engine/allyHypeAnnouncer.js';
import { getActiveP2SeatBadge, getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  drawCuteHeart,
  drawFairyLightGarland,
  drawFloatingScorePop,
  drawOutlinedCallout,
  drawSakuraPetals,
  drawShockwaveRing,
  drawSparkleStar
} from './kawaiiArcadeArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Curated 260+ fun, recognizable 5-letter English target words (cozy, romance, pop-culture, food, nature, classics!)
const RAW_WORD_BANK = [
  'HEART', 'SMILE', 'NURSE', 'MAGIC', 'STAGE', 'MUSIC', 'DANCE', 'QUEEN', 'CROWN', 'SWEET',
  'CHARM', 'DREAM', 'SPARK', 'LIGHT', 'FLAME', 'OCEAN', 'BEACH', 'MANGO', 'LUNCH', 'ADOBO',
  'MANOR', 'ANGEL', 'BLISS', 'SHINE', 'GLORY', 'BRAVE', 'SMART', 'HAPPY', 'PEACE', 'FLIRT',
  'LOVER', 'HONEY', 'SUGAR', 'CANDY', 'PEACH', 'BERRY', 'CLOUD', 'STORM', 'TRAIN', 'PLANE',
  'HOUSE', 'WATER', 'WORLD', 'EARTH', 'PLANT', 'BLOOM', 'TIGER', 'PANDA', 'KOALA', 'WHALE',
  'EAGLE', 'SHARK', 'HORSE', 'ZEBRA', 'PIANO', 'VOICE', 'DRAMA', 'MOVIE', 'ACTOR', 'PRIZE',
  'MEDAL', 'TROOP', 'NINJA', 'POWER', 'LASER', 'ROBOT', 'COMET', 'ORBIT', 'SOLAR', 'LUNAR',
  'FROST', 'SNOWY', 'SUNNY', 'WINDY', 'RIVER', 'CREEK', 'WOODS', 'FIELD', 'STONE', 'JEWEL',
  'PEARL', 'AMBER', 'CORAL', 'IVORY', 'EBONY', 'ROYAL', 'NOBLE', 'GRACE', 'FAITH', 'TRUTH',
  'TRUST', 'LOYAL', 'VOWEL', 'CHORD', 'TEMPO', 'SPICY', 'FRESH', 'CRISP', 'TOAST', 'BREAD',
  'PIZZA', 'PASTA', 'SUSHI', 'CURRY', 'LATTE', 'MOCHA', 'JUICE', 'GRAPE', 'LEMON', 'APPLE',
  'MELON', 'OLIVE', 'ONION', 'CHILI', 'SALAD', 'STEAK', 'BACON', 'DONUT', 'BAGEL', 'CREPE',
  'WAFER', 'TANGO', 'WALTZ', 'SALSA', 'DISCO', 'OPERA', 'CHOIR', 'LYRIC', 'RHYME', 'VERSE',
  'STORY', 'NOVEL', 'COMIC', 'QUEST', 'LEVEL', 'SCORE', 'BONUS', 'COMBO', 'ARENA', 'MATCH',
  'CHAMP', 'TITLE', 'SQUAD', 'GUILD', 'PARTY', 'FEAST', 'CHEER', 'LAUGH', 'BLUSH', 'CRANE',
  'AUDIO', 'SLATE', 'STARE', 'TRACE', 'ADIEU', 'ALERT', 'ALIEN', 'ALIGN', 'ALIVE', 'ALLOW',
  'ALONE', 'ALTAR', 'AMUSE', 'ANGRY', 'ANKLE', 'APRON', 'AROMA', 'ARROW', 'ASSET', 'ATLAS',
  'ATTIC', 'AWAKE', 'AWARD', 'AWARE', 'BADGE', 'BAKER', 'BASIL', 'BATCH', 'BEAST', 'BEGIN',
  'BEING', 'BELLY', 'BENCH', 'BINGO', 'BIRTH', 'BISON', 'BLACK', 'BLADE', 'BLAME', 'BLANK',
  'BLAST', 'BLAZE', 'BLEND', 'BLESS', 'BLIND', 'BLINK', 'BLITZ', 'BLOCK', 'BLOND', 'BOARD',
  'BOAST', 'BONUS', 'BOOST', 'BOOTH', 'BOUND', 'BOXER', 'BRAIN', 'BRAKE', 'BRAND', 'BRASS',
  'BREAK', 'BREED', 'BRICK', 'BRIDE', 'BRIEF', 'BRING', 'BRISK', 'BROAD', 'BROOK', 'BROOM',
  'BROWN', 'BRUSH', 'BUDDY', 'BUILD', 'BUNCH', 'BUNNY', 'BURST', 'CABIN', 'CABLE', 'CACAO',
  'CAMEL', 'CANAL', 'CANOE', 'CARGO', 'CAROL', 'CARRY', 'CARVE', 'CATCH', 'CAUSE', 'CEDAR',
  'CHAIN', 'CHAIR', 'CHALK', 'CHASE', 'CHEAP', 'CHECK', 'CHEEK', 'CHESS', 'CHEST', 'CHICK',
  'CHIEF', 'CHILD', 'CHIME', 'CHIRP', 'CHOSE', 'CIDER', 'CIGAR', 'CINCH', 'CIVIC', 'CLAIM',
  'CLAMP', 'CLASH', 'CLASP', 'CLASS', 'CLEAN', 'CLEAR', 'CLERK', 'CLICK', 'CLIFF', 'CLIMB',
  'CLING', 'CLOAK', 'CLOCK', 'CLONE', 'CLOSE', 'CLOTH', 'CLOWN', 'COACH', 'COAST', 'COBRA',
  'COCOA', 'COLOR', 'COUCH', 'COUGH', 'COUNT', 'COURT', 'COVER', 'CRAFT', 'CRASH', 'CRATE',
  'CRAVE', 'CRAZE', 'CRAZY', 'CREAM', 'CREST', 'CRIME', 'CROOK', 'CROSS', 'CROWD', 'CRUMB',
  'CRUSH', 'CRUST', 'CUBIC', 'CUPID', 'CURLY', 'CURVE', 'CYCLE', 'DAILY', 'DAIRY', 'DAISY',
  'DEALT', 'DEBUT', 'DECAL', 'DECOR', 'DECOY', 'DELTA', 'DELVE', 'DENIM', 'DENSE', 'DEPOT',
  'DEPTH', 'DERBY', 'DETER', 'DIARY', 'DIGIT', 'DINER', 'DINGO', 'DITCH', 'DIVER', 'DIZZY',
  'DODGE', 'DOING', 'DOLLY', 'DOUBT', 'DOUGH', 'DOWEL', 'DOZEN', 'DRAFT', 'DRAIN', 'DRAKE',
  'DRAPE', 'DRAWL', 'DREAD', 'DRESS', 'DRIED', 'DRIFT', 'DRILL', 'DRINK', 'DRIVE', 'DRONE',
  'DROOL', 'DROOP', 'DROVE', 'DROWN', 'DRUID', 'DRYER', 'DUCHY', 'DWELL', 'EAGER', 'EARLY',
  'EASEL', 'EATEN', 'EATER', 'EIGHT', 'EJECT', 'ELATE', 'ELBOW', 'ELDER', 'ELECT', 'ELITE',
  'ELOPE', 'ELUDE', 'EMAIL', 'EMBER', 'EMPTY', 'ENACT', 'ENDOW', 'ENJOY', 'ENEMY', 'ENTER',
  'ENTER', 'ENTRY', 'ENVOY', 'EPOCH', 'EQUAL', 'EQUIP', 'ERASE', 'ERECT', 'ERUPT', 'ESSAY',
  'ETHER', 'ETHIC', 'EVADE', 'EVENT', 'EVERY', 'EVICT', 'EVOKE', 'EXACT', 'EXALT', 'EXCEL',
  'EXERT', 'EXILE', 'EXIST', 'EXPEL', 'EXTOL', 'EXTRA', 'EXULT', 'FABLE', 'FACET', 'FAINT',
  'FAIRY', 'FALSE', 'FANCY', 'FARCE', 'FATAL', 'FATTY', 'FAULT', 'FAUNA', 'FAVOR', 'FEIGN',
  'FELLA', 'FELON', 'FEMUR', 'FENCE', 'FERAL', 'FERRY', 'FETCH', 'FEVER', 'FIBER', 'FIBRE',
  'FICUS', 'FIEND', 'FIERY', 'FIFTH', 'FIFTY', 'FIGHT', 'FILER', 'FILET', 'FILLY', 'FILMY',
  'FILTH', 'FINAL', 'FINCH', 'FINER', 'FIRST', 'FISHY', 'FIXER', 'FIZZY', 'FJORD', 'FLACK',
  'FLAIR', 'FLAKE', 'FLAKY', 'FLANK', 'FLARE', 'FLASH', 'FLASK', 'FLECK', 'FLEET', 'FLESH',
  'FLICK', 'FLIER', 'FLING', 'FLINT', 'FLOAT', 'FLOCK', 'FLOOD', 'FLOOR', 'FLORA', 'FLOSS',
  'FLOUR', 'FLOUT', 'FLOWN', 'FLUFF', 'FLUID', 'FLUKE', 'FLUME', 'FLUNG', 'FLUNK', 'FLUSH',
  'FLUTE', 'FOAMY', 'FOCAL', 'FOCUS', 'FOGGY', 'FOIST', 'FOLIO', 'FOLLY', 'FORAY', 'FORCE',
  'FORGE', 'FORGO', 'FORTE', 'FORTH', 'FORTY', 'FORUM', 'FOUND', 'FOYER', 'FRAIL', 'FRAME',
  'FRANK', 'FRAUD', 'FREAK', 'FREED', 'FREER', 'FRIAR', 'FRIED', 'FRILL', 'FRISK', 'FRITZ',
  'FROCK', 'FROND', 'FRONT', 'FROTH', 'FROWN', 'FROZE', 'FRUIT', 'FUDGE', 'FUGUE', 'FULLY',
  'FUNGI', 'FUNKY', 'FUNNY', 'FUROR', 'FURRY', 'FUSSY', 'FUZZY', 'GAMER', 'GAMMA', 'GAMUT',
  'GAUDY', 'GAUGE', 'GAUNT', 'GAUZE', 'GAVEL', 'GAWKY', 'GECKO', 'GEEKY', 'GEESE', 'GENIE',
  'GENRE', 'GHOST', 'GHOUL', 'GIANT', 'GIDDY', 'GIRLY', 'GIRTH', 'GIVEN', 'GIVER', 'GLAZE',
  'GLADE', 'GLAND', 'GLARE', 'GLASS', 'GLAZE', 'GLEAM', 'GLEAN', 'GLIDE', 'GLINT', 'GLOAT',
  'GLOBE', 'GLOOM', 'GLOSS', 'GLOVE', 'GLYPH', 'GNASH', 'GNOME', 'GODLY', 'GOING', 'GOLEM',
  'GOLLY', 'GONER', 'GOODY', 'GOOEY', 'GOOFY', 'GOOSE', 'GORGE', 'GOUGE', 'GOURD', 'GRACE',
  'GRADE', 'GRAFT', 'GRAIL', 'GRAIN', 'GRAND', 'GRANT', 'GRAPH', 'GRASP', 'GRASS', 'GRATE',
  'GRAVE', 'GRAVY', 'GRAZE', 'GREAT', 'GREED', 'GREEN', 'GREET', 'GRIEF', 'GRILL', 'GRIME',
  'GRIMY', 'GRIND', 'GRIPE', 'GROAN', 'GROIN', 'GROOM', 'GROPE', 'GROSS', 'GROUP', 'GROUT',
  'GROVE', 'GROWL', 'GROWN', 'GRUEL', 'GRUFF', 'GRUNT', 'GUARD', 'GUAVA', 'GUESS', 'GUEST',
  'GUIDE', 'GUILE', 'GUILT', 'GUISE', 'GULCH', 'GULLY', 'GUMBO', 'GUMMY', 'GUPPY', 'GUSTO',
  'GUSTY', 'HABIT', 'HAIRY', 'HALVE', 'HANDY', 'HARDY', 'HAREM', 'HARPY', 'HARRY', 'HARSH',
  'HASTE', 'HASTY', 'HATCH', 'HATER', 'HAUNT', 'HAUTE', 'HAVEN', 'HAVOC', 'HAZEL', 'HEADY',
  'HEARD', 'HEATH', 'HEAVE', 'HEAVY', 'HEDGE', 'HEFTY', 'HEIST', 'HELIX', 'HELLO', 'HENCE',
  'HERON', 'HILLY', 'HINGE', 'HIPPO', 'HIPPY', 'HITCH', 'HOARD', 'HOBBY', 'HOIST', 'HOLLY',
  'HOMER', 'HONOR', 'HORDE', 'HORNY', 'HOTEL', 'HOTLY', 'HOUND', 'HOVEL', 'HOVER', 'HOWDY',
  'HUMAN', 'HUMID', 'HUMOR', 'HUMPH', 'HUMUS', 'HUNCH', 'HUNKY', 'HURRY', 'HUSKY', 'HUSSY',
  'HUTCH', 'HYDRO', 'HYENA', 'HYPER', 'ICILY', 'ICING', 'IDEAL', 'IDIOM', 'IDIOT', 'IGLOO',
  'IDLER', 'IDYLL', 'IGLOO', 'ILIAC', 'IMAGE', 'IMBUE', 'IMPEL', 'IMPLY', 'INANE', 'INBOX',
  'INCUR', 'INDEX', 'INEPT', 'INERT', 'INFER', 'INGOT', 'INLAY', 'INLET', 'INNER', 'INPUT',
  'INTER', 'INTRO', 'IONIC', 'IRATE', 'IRONY', 'ISLET', 'ISSUE', 'ITCHY', 'JAUNT', 'JAZZY',
  'JELLY', 'JERKY', 'JETTY', 'JIFFY', 'JOINT', 'JOIST', 'JOKER', 'JOLLY', 'JOUST', 'JUDGE',
  'JUICY', 'JUMBO', 'JUMPY', 'JUNTA', 'JUNTO', 'JUROR', 'KAPPA', 'KARMA', 'KAYAK', 'KEBAB',
  'KHAKI', 'KINKY', 'KIOSK', 'KITTY', 'KNACK', 'KNAVE', 'KNEAD', 'KNEED', 'KNEEL', 'KNELT',
  'KNIFE', 'KNOCK', 'KNOLL', 'KNOWN', 'KRILL', 'LABEL', 'LABOR', 'LADEN', 'LADLE', 'LAGER',
  'LANCE', 'LANKY', 'LAPEL', 'LAPSE', 'LARGE', 'LARVA', 'LASSO', 'LATCH', 'LATER', 'LATHE',
  'LAYER', 'LEACH', 'LEAFY', 'LEAKY', 'LEANT', 'LEAPT', 'LEARN', 'LEASE', 'LEASH', 'LEAST',
  'LEAVE', 'LEDGE', 'LEECH', 'LEERY', 'LEFTY', 'LEGAL', 'LEGGY', 'LEMUR', 'LEVER', 'LILAC',
  'LIBEL', 'LIEGE', 'LIKEN', 'LILAC', 'LIMBO', 'LIMIT', 'LINEN', 'LINER', 'LINGO', 'LIPID',
  'LITHE', 'LIVER', 'LIVID', 'LLAMA', 'LOAMY', 'LOATH', 'LOBBY', 'LOCAL', 'LOCUS', 'LODGE',
  'LOFTY', 'LOGIC', 'LOGIN', 'LOOPY', 'LOOSE', 'LORRY', 'LOSER', 'LOUSE', 'LOUSY', 'LOWER',
  'LOWLY', 'LUCID', 'LUCKY', 'LUMEN', 'LUMPY', 'LUNGE', 'LUPUS', 'LURCH', 'LURID', 'LUSTY',
  'LYING', 'LYMPH', 'MACAW', 'MACHO', 'MACRO', 'MADAM', 'MADLY', 'MAFIA', 'MAGMA', 'MAPLE',
  'MAIZE', 'MAJOR', 'MAKER', 'MAMBO', 'MAMMA', 'MAMMY', 'MANGA', 'MANGE', 'MANGY', 'MANIA',
  'MANIC', 'MANLY', 'MAPLE', 'MARCH', 'MARRY', 'MARSH', 'MASON', 'MASSE', 'MATEY', 'MAUVE',
  'MAXIM', 'MAYBE', 'MAYOR', 'MEALY', 'MEANT', 'MEATY', 'MECCA', 'MEDIA', 'MEDIC', 'MELEE',
  'MERCY', 'MERGE', 'MERIT', 'MERRY', 'METAL', 'METER', 'METRO', 'MICRO', 'MIDGE', 'MIDST',
  'MIGHT', 'MILKY', 'MIMIC', 'MINCE', 'MINER', 'MINIM', 'MINOR', 'MINTY', 'MINUS', 'MIRTH',
  'MISER', 'MISSY', 'MODAL', 'MODEL', 'MODEM', 'MOGUL', 'MOIST', 'MOLAR', 'MOLDY', 'MONEY',
  'MONTH', 'MOODY', 'MOOSE', 'MORAL', 'MORON', 'MORPH', 'MOSSY', 'MOTEL', 'MOTIF', 'MOTOR',
  'MOTTO', 'MOULT', 'MOUND', 'MOUNT', 'MOURN', 'MOUSE', 'MOUTH', 'MOVER', 'MOWER', 'MUCKY',
  'MUCUS', 'MUDDY', 'MULCH', 'MUMMY', 'MUNCH', 'MURAL', 'MURKY', 'MUSHY', 'MUSKY', 'MUSTY',
  'MYRRH', 'NADIR', 'NAIVE', 'NANNY', 'NASAL', 'NASTY', 'NATAL', 'NAVAL', 'NAVEL', 'NEEDY',
  'NEIGH', 'NERDY', 'NERVE', 'NEVER', 'NEWER', 'NEWLY', 'NICER', 'NICHE', 'NIECE', 'NIGHT',
  'NINNY', 'NINTH', 'NOBLY', 'NOISE', 'NOISY', 'NOMAD', 'NOOSE', 'NORTH', 'NOSEY', 'NOTCH',
  'NUDGE', 'NUTTY', 'NYLON', 'NYMPH', 'OAKEN', 'OBESE', 'OCCUR', 'OCTAL', 'OCTET', 'ODDER',
  'ODDLY', 'OFFAL', 'OFFER', 'OFTEN', 'OLDEN', 'OLDER', 'OMBRE', 'OMEGA', 'ONSET', 'OPINE',
  'OPIUM', 'OPTIC', 'ORDER', 'ORGAN', 'OTHER', 'OTTER', 'OUGHT', 'OUNCE', 'OUTDO', 'OUTER',
  'OUTGO', 'OVARY', 'OVATE', 'OVERT', 'OVINE', 'OVOID', 'OWING', 'OWNER', 'OXIDE', 'OZONE',
  'PADDY', 'PAGAN', 'PAINT', 'PALER', 'PALSY', 'PANEL', 'PANIC', 'PANSY', 'PAPAL', 'PAPER',
  'PARER', 'PARKA', 'PARRY', 'PARSE', 'PATSY', 'PATTY', 'PAUSE', 'PAYEE', 'PAYER', 'PEARL',
  'PECAN', 'PEDAL', 'PENAL', 'PENCE', 'PENNE', 'PENNY', 'PERCH', 'PERIL', 'PERKY', 'PESKY',
  'PESTO', 'PETAL', 'PETTY', 'PHASE', 'PHONE', 'PHONY', 'PHOTO', 'PICKY', 'PIECE', 'PIETY',
  'PIGGY', 'PILOT', 'PINCH', 'PINEY', 'PINKY', 'PINTO', 'PIPER', 'PIQUE', 'PITCH', 'PITHY',
  'PIVOT', 'PIXEL', 'PIXIE', 'PLACE', 'PLAID', 'PLAIN', 'PLAIT', 'PLANK', 'PLATE', 'PLAZA',
  'PLEAD', 'PLEAT', 'PLIED', 'PLIER', 'PLUCK', 'PLUMB', 'PLUME', 'PLUMP', 'PLUNK', 'PLUSH',
  'POESY', 'POINT', 'POISE', 'POKER', 'POLAR', 'POLKA', 'POLYP', 'POOCH', 'POPPY', 'PORCH',
  'POSER', 'POSIT', 'POSSE', 'POUCH', 'POUND', 'POUTY', 'PRANK', 'PRAWN', 'PREEN', 'PRESS',
  'PRICE', 'PRICK', 'PRIDE', 'PRIED', 'PRIME', 'PRIMO', 'PRINT', 'PRIOR', 'PRISM', 'PRIVY',
  'PROBE', 'PRONE', 'PRONG', 'PROOF', 'PROSE', 'PROUD', 'PROVE', 'PROWL', 'PROXY', 'PRUDE',
  'PRUNE', 'PSALM', 'PUDGY', 'PUFFY', 'PULPY', 'PULSE', 'PUNCH', 'PUPAL', 'PUPIL', 'PUPPY',
  'PUPPY', 'PUREE', 'PURER', 'PURGE', 'PURSE', 'PUSHY', 'PUTTY', 'PYGMY', 'QUACK', 'QUAIL',
  'QUAKE', 'QUALM', 'QUARK', 'QUART', 'QUASH', 'QUASI', 'QUEER', 'QUELL', 'QUERY', 'QUEUE',
  'QUICK', 'QUIET', 'QUILL', 'QUILT', 'QUIRK', 'QUITE', 'QUOTA', 'QUOTE', 'QUOTH', 'RABBI',
  'RABID', 'RACER', 'RADAR', 'RADII', 'RADIO', 'RAINY', 'RAISE', 'RAJAH', 'RALLY', 'RALPH',
  'RAMEN', 'RANCH', 'RANDY', 'RANGE', 'RAPID', 'RARER', 'RASPY', 'RATIO', 'RATTY', 'RAVEN',
  'RAYON', 'RAZOR', 'REACH', 'REACT', 'READY', 'REALM', 'REARM', 'REBAR', 'REBEL', 'REBUS',
  'REBUT', 'RECAP', 'RECUR', 'RECUT', 'REEDY', 'REFER', 'REFIT', 'REGAL', 'REHAB', 'REIGN',
  'RELAX', 'RELAY', 'RELIC', 'REMIT', 'RENAL', 'RENEW', 'REPAY', 'REPEL', 'REPLY', 'RERUN',
  'RESET', 'RESIN', 'RETCH', 'RETRO', 'RETRY', 'REUSE', 'REVEL', 'REVUE', 'RHINO', 'RIDER',
  'RIDGE', 'RIFLE', 'RIGHT', 'RIGID', 'RIGOR', 'RINSE', 'RIPEN', 'RIPER', 'RISEN', 'RISER',
  'RISKY', 'RIVAL', 'RIVET', 'ROACH', 'ROAST', 'ROBIN', 'ROCKY', 'RODEO', 'ROGER', 'ROGUE',
  'ROOMY', 'ROOST', 'ROTOR', 'ROUGE', 'ROUGH', 'ROUND', 'ROUSE', 'ROUTE', 'ROVER', 'ROWDY',
  'ROWER', 'RUDDY', 'RUDER', 'RUGBY', 'RULER', 'RUMBA', 'RUMOR', 'RUPEE', 'RURAL', 'RUSTY',
  'SADLY', 'SAFER', 'SAINT', 'SALLY', 'SALON', 'SALTY', 'SALVE', 'SALVO', 'SANDY', 'SANER',
  'SAPPY', 'SASSY', 'SATIN', 'SATYR', 'SAUCE', 'SAUCY', 'SAUNA', 'SAUTE', 'SAVOR', 'SAVOY',
  'SAVVY', 'SCALD', 'SCALE', 'SCALP', 'SCALY', 'SCAMP', 'SCANT', 'SCARE', 'SCARF', 'SCARY',
  'SCENE', 'SCENT', 'SCION', 'SCOFF', 'SCOLD', 'SCONE', 'SCOOP', 'SCOPE', 'SCORN', 'SCOUR',
  'SCOUT', 'SCOWL', 'SCRAM', 'SCRAP', 'SCREE', 'SCREW', 'SCRUB', 'SCRUM', 'SCUBA', 'SEDAN',
  'SEEDY', 'SEGUE', 'SEIZE', 'SENSE', 'SEPIA', 'SERIF', 'SERUM', 'SERVE', 'SETUP', 'SEVEN',
  'SEVEN', 'SEVER', 'SEWER', 'SHACK', 'SHADE', 'SHADY', 'SHAFT', 'SHAKE', 'SHAKY', 'SHALE',
  'SHALL', 'SHALT', 'SHAME', 'SHANK', 'SHAPE', 'SHARD', 'SHARE', 'SHARP', 'SHAVE', 'SHAWL',
  'SHEAR', 'SHEEN', 'SHEEP', 'SHEER', 'SHEET', 'SHEIK', 'SHELF', 'SHELL', 'SHIED', 'SHIFT',
  'SHINY', 'SHIRE', 'SHIRK', 'SHIRT', 'SHOAL', 'SHOCK', 'SHONE', 'SHOOK', 'SHOOT', 'SHORE',
  'SHORN', 'SHORT', 'SHOUT', 'SHOVE', 'SHOWN', 'SHOWY', 'SHREW', 'SHRUB', 'SHRUG', 'SHUCK',
  'SHUNT', 'SHUSH', 'SHYLY', 'SIEGE', 'SIEVE', 'SIGHT', 'SIGMA', 'SILKY', 'SILLY', 'SINCE',
  'SINEW', 'SINGE', 'SIREN', 'SISSY', 'SIXTH', 'SIXTY', 'SKATE', 'SKIER', 'SKIFF', 'SKILL',
  'SKIMP', 'SKIRT', 'SKULK', 'SKULL', 'SKUNK', 'SLACK', 'SLAIN', 'SLANG', 'SLANT', 'SLASH',
  'SLEEK', 'SLEEP', 'SLEET', 'SLEPT', 'SLICE', 'SLICK', 'SLIDE', 'SLIME', 'SLIMY', 'SLING',
  'SLINK', 'SLOOP', 'SLOPE', 'SLOSH', 'SLOTH', 'SLUMP', 'SLUNG', 'SLUNK', 'SLURP', 'SLUSH',
  'SLYLY', 'SMACK', 'SMALL', 'SMASH', 'SMEAR', 'SMELL', 'SMELT', 'SMIRK', 'SMITE', 'SMITH',
  'SMOCK', 'SMOKE', 'SMOKY', 'SMOTE', 'SNACK', 'SNAIL', 'SNAKE', 'SNAKY', 'SNARE', 'SNARL',
  'SNEAK', 'SNEER', 'SNIDE', 'SNIFF', 'SNIPE', 'SNOOP', 'SNORE', 'SNORT', 'SNOUT', 'SNUCK',
  'SNUFF', 'SOAPY', 'SOBER', 'SOGGY', 'SOLID', 'SOLVE', 'SONAR', 'SONIC', 'SOOTH', 'SOOTY',
  'SORRY', 'SOUND', 'SOUTH', 'SOWER', 'SPACE', 'SPADE', 'SPANK', 'SPARE', 'SPASM', 'SPAWN',
  'SPEAK', 'SPEAR', 'SPECK', 'SPEED', 'SPELL', 'SPELT', 'SPEND', 'SPENT', 'SPICE', 'SPIED',
  'SPIEL', 'SPIKE', 'SPIKY', 'SPILL', 'SPILT', 'SPINE', 'SPINY', 'SPIRE', 'SPITE', 'SPLAT',
  'SPLIT', 'SPOIL', 'SPOKE', 'SPOOF', 'SPOOK', 'SPOOL', 'SPOON', 'SPORE', 'SPORT', 'SPOUT',
  'SPRAY', 'SPREE', 'SPRIG', 'SPUNK', 'SPURN', 'SPURT', 'SQUAT', 'SQUIB', 'STACK', 'STAFF',
  'STAID', 'STAIN', 'STAIR', 'STAKE', 'STALE', 'STALK', 'STALL', 'STAMP', 'STAND', 'STANK',
  'STARK', 'START', 'STASH', 'STATE', 'STAVE', 'STEAD', 'STEAM', 'STEED', 'STEEL', 'STEEP',
  'STEER', 'STEIN', 'STERN', 'STICK', 'STIFF', 'STILL', 'STILT', 'STING', 'STINK', 'STINT',
  'STOCK', 'STOIC', 'STOKE', 'STOLE', 'STOMP', 'STONY', 'STOOD', 'STOOL', 'STOOP', 'STORE',
  'STORK', 'STOUT', 'STOVE', 'STRAP', 'STRAW', 'STRAY', 'STRIP', 'STRUT', 'STUCK', 'STUDY',
  'STUFF', 'STUMP', 'STUNG', 'STUNK', 'STUNT', 'STYLE', 'SUAVE', 'SUING', 'SUITE', 'SULKY',
  'SULLY', 'SUMAC', 'SUPER', 'SURER', 'SURGE', 'SURLY', 'SWAMI', 'SWAMP', 'SWARM', 'SWASH',
  'SWATH', 'SWEAR', 'SWEAT', 'SWEEP', 'SWELL', 'SWEPT', 'SWIFT', 'SWILL', 'SWINE', 'SWING',
  'SWIRL', 'SWISH', 'SWOON', 'SWOOP', 'SWORD', 'SWORE', 'SWORN', 'SWUNG', 'SYNOD', 'SYRUP',
  'TABBY', 'TABLE', 'TABOO', 'TACIT', 'TACKY', 'TAFFY', 'TAINT', 'TAKEN', 'TAKER', 'TALLY',
  'TALON', 'TAMER', 'TANGY', 'TAPER', 'TAPIR', 'TARDY', 'TAROT', 'TASTE', 'TASTY', 'TATTY',
  'TAUNT', 'TAWNY', 'TEACH', 'TEARY', 'TEASE', 'TEDDY', 'TEETH', 'TENET', 'TENOR', 'TENSE',
  'TENTH', 'TEPEE', 'TEPID', 'TERRA', 'TERSE', 'TESTY', 'THANK', 'THEFT', 'THEIR', 'THEME',
  'THERE', 'THESE', 'THETA', 'THICK', 'THIEF', 'THIGH', 'THING', 'THINK', 'THIRD', 'THONG',
  'THORN', 'THOSE', 'THREE', 'THREW', 'THROB', 'THROW', 'THRUM', 'THUMB', 'THUMP', 'THYME',
  'TIARA', 'TIBIA', 'TIDAL', 'TIGHT', 'TILDE', 'TIMER', 'TIMID', 'TIPSY', 'TITAN', 'TITHE',
  'TODAY', 'TODDY', 'TOKEN', 'TONAL', 'TONGA', 'TONIC', 'TOOTH', 'TOPAZ', 'TOPIC', 'TORCH',
  'TORSO', 'TORUS', 'TOTAL', 'TOTEM', 'TOUCH', 'TOUGH', 'TOWEL', 'TOWER', 'TOXIC', 'TOXIN',
  'TRACK', 'TRACT', 'TRADE', 'TRAIL', 'TRAIT', 'TRAMP', 'TRASH', 'TRAWL', 'TREAD', 'TREAT',
  'TREND', 'TRIAD', 'TRIAL', 'TRIBE', 'TRICE', 'TRICK', 'TRIED', 'TRIPE', 'TRITE', 'TROLL',
  'TROPE', 'TROUT', 'TROVE', 'TRUCE', 'TRUCK', 'TRUER', 'TRULY', 'TRUMP', 'TRUNK', 'TRUSS',
  'TRYST', 'TUBAL', 'TUBER', 'TULIP', 'TULLE', 'TUMOR', 'TUNIC', 'TURBO', 'TUTOR', 'TWANG',
  'TWEAK', 'TWEED', 'TWEET', 'TWICE', 'TWINE', 'TWIRL', 'TWIST', 'TWIXT', 'TYING', 'UDDER',
  'ULCER', 'ULTRA', 'UMBRA', 'UNCLE', 'UNCUT', 'UNDER', 'UNDID', 'UNDUE', 'UNFED', 'UNFIT',
  'UNIFY', 'UNION', 'UNITE', 'UNITY', 'UNLIT', 'UNMET', 'UNSET', 'UNTIE', 'UNTIL', 'UNWED',
  'UNZIP', 'UPPER', 'UPSET', 'URBAN', 'USAGE', 'USHER', 'USING', 'USUAL', 'USURP', 'UTTER',
  'UTILE', 'UTTER', 'VAGUE', 'VALET', 'VALID', 'VALOR', 'VALUE', 'VALVE', 'VAPID', 'VAPOR',
  'VAULT', 'VAUNT', 'VEGAN', 'VENOM', 'VENUE', 'VERGE', 'VERSO', 'VERVE', 'VICAR', 'VIDEO',
  'VIGIL', 'VIGOR', 'VILLA', 'VINYL', 'VIOLA', 'VIPER', 'VIRAL', 'VIRUS', 'VISIT', 'VISOR',
  'VISTA', 'VITAL', 'VIVID', 'VIXEN', 'VOCAL', 'VODKA', 'VOGUE', 'VOILA', 'VOTER', 'VOUCH',
  'VOUCH', 'VYING', 'WACKY', 'WAGER', 'WAGON', 'WAIST', 'WAIVE', 'WARTY', 'WASTE', 'WATCH',
  'WAVER', 'WAXEN', 'WEARY', 'WEAVE', 'WEDGE', 'WEEDY', 'WEIGH', 'WEIRD', 'WELCH', 'WELSH',
  'WENCH', 'WHACK', 'WHARF', 'WHEAT', 'WHEEL', 'WHELP', 'WHERE', 'WHICH', 'WHIFF', 'WHILE',
  'WHINE', 'WHINY', 'WHIRL', 'WHISK', 'WHITE', 'WHOLE', 'WHOOP', 'WHOSE', 'WIDEN', 'WIDER',
  'WIDOW', 'WIDTH', 'WIELD', 'WIGHT', 'WILLY', 'WIMPY', 'WINCE', 'WINCH', 'WISER', 'WISPY',
  'WITCH', 'WITTY', 'WOKEN', 'WOMAN', 'WOMEN', 'WOODY', 'WOOER', 'WOOLY', 'WOOZY', 'WORDY',
  'WORRY', 'WORSE', 'WORST', 'WORTH', 'WOULD', 'WOUND', 'WOVEN', 'WRACK', 'WRATH', 'WREAK',
  'WRECK', 'WREST', 'WRING', 'WRIST', 'WRITE', 'WRONG', 'WROTE', 'WRUNG', 'WRYLY', 'YACHT',
  'YEARN', 'YEAST', 'YIELD', 'YOUNG', 'YOUTH', 'ZESTY', 'ZONAL'
];

// Deduplicated clean 5-letter dictionary!
export const WORDLE_WORDS = Array.from(
  new Set(RAW_WORD_BANK.filter((w) => /^[A-Z]{5}$/.test(w)))
);

// High-priority cozy/fun starter & target words (first 160 words are extra-recognizable favorites!)
const TARGET_POOL = WORDLE_WORDS.slice(0, 180);

// Exact authentic Wordle duplicate-letter evaluation ('green' | 'yellow' | 'gray')
export function evaluateWordleGuess(guess, target) {
  const g = String(guess || '').toUpperCase();
  const t = String(target || '').toUpperCase();
  const out = ['gray', 'gray', 'gray', 'gray', 'gray'];
  const counts = {};
  for (let i = 0; i < 5; i++) {
    if (g[i] === t[i]) {
      out[i] = 'green';
    } else {
      const ch = t[i];
      counts[ch] = (counts[ch] || 0) + 1;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (out[i] === 'green') continue;
    const ch = g[i];
    if (counts[ch] > 0) {
      out[i] = 'yellow';
      counts[ch] -= 1;
    }
  }
  return out;
}

// Check if a candidate word satisfies ALL past guesses on a given board!
function wordMatchesBoardClues(candidate, board) {
  for (const row of board.rows) {
    const evals = evaluateWordleGuess(row.word, candidate);
    for (let i = 0; i < 5; i++) {
      if (evals[i] !== row.colors[i]) return false;
    }
  }
  // Also obey any revealed Hint locked green letters
  for (const idxStr of Object.keys(board.hintGreens || {})) {
    const idx = Number(idxStr);
    if (candidate[idx] !== board.hintGreens[idx]) return false;
  }
  return true;
}

// Smart Wordle AI Deduction Engine — picks real candidate words satisfying clues (scales naturally with MMR!)
function pickSmartDeductionWord(boards, usedWords, skill = 0.55) {
  const unsolved = boards.filter((b) => !b.solved);
  if (!unsolved.length) return null;

  // On turn 0, open with classic rich-vowel Wordle starters!
  if (boards[0].rows.length === 0) {
    const openers = ['CRANE', 'SLATE', 'AUDIO', 'HEART', 'STARE', 'TRACE', 'SHINE', 'DREAM'];
    return openers[Math.floor(Math.random() * openers.length)];
  }

  // Sort unsolved boards by closest-to-solved (fewest remaining candidates!)
  const boardCandidates = unsolved
    .map((b) => {
      const cands = WORDLE_WORDS.filter((w) => !usedWords.has(w) && wordMatchesBoardClues(w, b));
      return { board: b, cands };
    })
    .filter((x) => x.cands.length > 0)
    .sort((a, b) => a.cands.length - b.cands.length);

  if (boardCandidates.length > 0) {
    const easiest = boardCandidates[0];
    // If only 1-2 candidates remain, solve it cleanly (or slight chance to explore at low MMR)
    if (easiest.cands.length <= 2 && Math.random() < 0.45 + skill * 0.52) {
      return easiest.cands[0];
    }
    // Otherwise pick a high-value candidate from the tightest board (smarter MMR picks tighter)
    const pool = easiest.cands;
    if (Math.random() < 0.35 + skill * 0.6) {
      return pool[Math.floor(Math.random() * Math.min(pool.length, Math.max(2, Math.round((1 - skill) * 14))))];
    }
  }

  // Fallback: high-information unguessed vowel/consonant explorer word
  const fresh = TARGET_POOL.filter((w) => !usedWords.has(w));
  return fresh[Math.floor(Math.random() * fresh.length)] || 'MAGIC';
}

const KB_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['⌫', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '↵']
];

let activeWordleCleanup = null;
export function cleanupWordle2v2() {
  gamepad.setMinigameHandler(null);
  if (typeof activeWordleCleanup === 'function') {
    try { activeWordleCleanup(); } catch {}
    activeWordleCleanup = null;
  }
}

export function mountWordle2v2Game(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'Freder', p2Name = 'GraxDRE', skillCalibration = null, onComplete } = opts;
  cleanupWordle2v2();

  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const [evil1, evil2] = getEvilRivalDuo('arcade_wordle', charDef?.id || 'graxdre');
  const playerMmr = Math.round(Number(skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000));
  const enemyMmr = Math.round(Number(opts?.enemyMmr || skillCalibration?.enemyMmr || playerMmr));
  const aiProf = getArenaAiProfile(enemyMmr);
  const wordleHype = createAllyHypeSession({
    allyName: partnerLabel,
    allyIcon: '🔤',
    allyCharId: charDef?.id || null,
    enemies: [evil1, evil2],
    isAiAlly: !coop,
    gameId: 'arcade_wordle',
    rapidWindowMs: 8500
  });

  const W = 1080;
  const H = 508;
  const MAX_GUESSES = 9;
  const TIME_LIMIT = 180;

  // Pick 4 distinct secret 5-letter words that BOTH teams race to find!
  const shuffledTargets = [...TARGET_POOL];
  for (let i = shuffledTargets.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledTargets[i], shuffledTargets[j]] = [shuffledTargets[j], shuffledTargets[i]];
  }
  const secretWords = shuffledTargets.slice(0, 4);

  const makeTeamBoards = () =>
    secretWords.map((word, idx) => ({
      idx,
      target: word,
      rows: [], // [{ word, colors, actor, revealT }]
      solved: false,
      solvedAtTurn: -1,
      hintGreens: {} // { posIdx: 'A' }
    }));

  const blueBoards = makeTeamBoards();
  const evilBoards = makeTeamBoards();
  const blueUsedWords = new Set();
  const evilUsedWords = new Set();

  // Key status per board: keyStatus[letter] = [b0, b1, b2, b3] where val in '' | 'gray' | 'yellow' | 'green'
  const keyStatus = {};
  const STATUS_RANK = { '': 0, gray: 1, yellow: 2, green: 3 };

  let currentInput = '';
  let inputShakeT = 0;
  let blueGuesses = 0;
  let evilGuesses = 0;
  let blueScore = 0;
  let evilScore = 0;
  let hintCharge = 100; // Starts READY + 1 bonus team hint!
  let freeHints = 1;
  let timeLeft = TIME_LIMIT;
  let paused = false;
  let finished = false;
  let animT = 0;
  let lastTs = performance.now();
  let raf = null;

  // Xbox / Keyboard / Phone 2 Keyboard Reticles!
  let p1Kb = { r: 0, c: 2 };
  let p2Kb = { r: 1, c: 5 };
  let p2HumanTs = 0;
  let p2RemoteMoveCd = 0;

  // Smart AI Partner & Evil Rival deduction cadences scaled cleanly to live MMR!
  const partnerThinkSec = Math.max(7.5, 14.5 - aiProf.skill * 6.0);
  const evilThinkSec = Math.max(7.2, 15.2 - aiProf.skill * 6.8);
  let partnerThinkAcc = 0;
  let evilThinkAcc = 0;
  let suggestIdx = 0;
  let smartSuggestions = ['CRANE', 'AUDIO', 'HEART'];

  let sparks = [];
  let rings = [];
  let callouts = [];
  let feedLine = `🔤 Find ALL 4 hidden 5-letter words before 😈 ${evil1.short} & ${evil2.short}! Type on keyboard, tap keys, or use Xbox Stick + [A]!`;

  // Precomputed clickable hitboxes for on-screen QWERTY keys & suggestion pills!
  let keyHitboxes = [];
  let chipHitboxes = [];

  function addCallout(text, x, y, col = '#fef08a') {
    if (callouts.length >= 14) callouts.shift();
    callouts.push({ text, x, y, col, life: 1.4 });
  }

  function spawnSparkBurst(x, y, col = '#fef08a', count = 14) {
    const room = Math.max(0, 72 - sparks.length);
    const n = Math.min(count, room);
    for (let i = 0; i < n; i++) {
      const ang = (i / Math.max(1, n)) * Math.PI * 2 + Math.random() * 0.5;
      const spd = 60 + Math.random() * 145;
      sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        col,
        size: 3.5 + Math.random() * 3,
        heart: i % 3 === 0,
        life: 1
      });
    }
    if (rings.length >= 24) rings.shift();
    rings.push({ x, y, r: 8, col, life: 1 });
  }

  function refreshSmartSuggestions() {
    const picks = [];
    const seen = new Set(blueUsedWords);
    // Pick up to 3 smart deduction candidates across unsolved boards!
    const unsolved = blueBoards.filter((b) => !b.solved);
    for (const b of unsolved) {
      if (picks.length >= 3) break;
      const cands = WORDLE_WORDS.filter((w) => !seen.has(w) && wordMatchesBoardClues(w, b));
      if (cands.length > 0) {
        const chosen = cands[Math.floor(Math.random() * Math.min(cands.length, 4))];
        picks.push(chosen);
        seen.add(chosen);
      }
    }
    const starters = ['CRANE', 'AUDIO', 'SLATE', 'HEART', 'MAGIC', 'SMILE'];
    for (const st of starters) {
      if (picks.length >= 3) break;
      if (!seen.has(st)) {
        picks.push(st);
        seen.add(st);
      }
    }
    smartSuggestions = picks;
    suggestIdx = 0;
  }
  refreshSmartSuggestions();

  function countSolved(boards) {
    return boards.filter((b) => b.solved).length;
  }

  function countGreens(boards) {
    let total = 0;
    boards.forEach((b) => {
      if (b.solved) total += 5;
      else {
        const foundPos = new Set(Object.keys(b.hintGreens).map(Number));
        b.rows.forEach((row) => {
          row.colors.forEach((c, i) => { if (c === 'green') foundPos.add(i); });
        });
        total += foundPos.size;
      }
    });
    return total;
  }

  function finishMatch(reason = 'complete') {
    if (finished) return;
    finished = true;
    cleanupWordle2v2();
    const bSolved = countSolved(blueBoards);
    const eSolved = countSolved(evilBoards);
    const bGreens = countGreens(blueBoards);
    const eGreens = countGreens(evilBoards);
    const won =
      reason === 'blue_all_found'
        ? true
        : reason === 'evil_all_found'
        ? false
        : bSolved > eSolved || (bSolved === eSolved && (bGreens > eGreens || (bGreens === eGreens && blueScore >= evilScore)));

    const pct = Math.max(
      46,
      Math.min(100, Math.round((won ? 76 : 48) + bSolved * 6 + Math.min(10, Math.floor((MAX_GUESSES - blueGuesses) * 2))))
    );
    const wordsReveal = secretWords.join(' · ');
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      streak: bSolved,
      coopBonus: true,
      won,
      outcomeSummary: `Blue found ${bSolved}/4 words vs Evil ${eSolved}/4 · Secret Words: ${wordsReveal}`,
      practiceMode: false
    });
  }

  function submitGuessForTeam(side, rawWord, actorName, { clearInput = true } = {}) {
    if (finished || paused) return false;
    const word = String(rawWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (word.length !== 5) {
      if (side === 'blue') {
        inputShakeT = 0.35;
        audio.playWarning();
        addCallout('Need 5 Letters!', 390, 326, '#fda4af');
      }
      return false;
    }
    // Gentle anti-spam check (must contain at least 1 vowel A/E/I/O/U/Y)
    if (!/[AEIOUY]/.test(word)) {
      if (side === 'blue') {
        inputShakeT = 0.35;
        audio.playWarning();
        addCallout('Use a Real Word!', 390, 326, '#fda4af');
      }
      return false;
    }

    const boards = side === 'blue' ? blueBoards : evilBoards;
    const usedSet = side === 'blue' ? blueUsedWords : evilUsedWords;
    if (side === 'blue' && blueGuesses >= MAX_GUESSES) return false;
    if (side === 'evil' && evilGuesses >= MAX_GUESSES) return false;

    // Real-time AI Coaching: gently catch human player reusing a letter already confirmed gray across ALL unsolved boards!
    if (side === 'blue' && clearInput && blueGuesses >= 2) {
      const unsolvedIdx = boards.map((b, i) => (!b.solved ? i : -1)).filter((i) => i >= 0);
      if (unsolvedIdx.length > 0) {
        const deadUsed = [...new Set(word.split(''))].filter((ch) => {
          const stArr = keyStatus[ch];
          return stArr && unsolvedIdx.every((bi) => stArr[bi] === 'gray');
        });
        if (deadUsed.length > 0) {
          wordleHype.coach('coach_wordle_dead_letter', { detail: `you reused gray letter ${deadUsed[0]}`, cooldownMs: 18000 });
        }
      }
    }

    usedSet.add(word);
    if (side === 'blue') {
      blueGuesses += 1;
      if (clearInput) currentInput = '';
    } else {
      evilGuesses += 1;
    }

    let newSolved = 0;
    let totalGreens = 0;
    let totalYellows = 0;

    boards.forEach((b, bIdx) => {
      if (b.solved) return;
      const colors = evaluateWordleGuess(word, b.target);
      b.rows.push({ word, colors, actor: actorName, revealT: 0 });
      colors.forEach((col, pos) => {
        if (col === 'green') totalGreens += 1;
        else if (col === 'yellow') totalYellows += 1;
        if (side === 'blue') {
          const ch = word[pos];
          if (!keyStatus[ch]) keyStatus[ch] = ['', '', '', ''];
          if (STATUS_RANK[col] > STATUS_RANK[keyStatus[ch][bIdx]]) {
            keyStatus[ch][bIdx] = col;
          }
        }
      });
      if (word === b.target) {
        b.solved = true;
        b.solvedAtTurn = side === 'blue' ? blueGuesses : evilGuesses;
        newSolved += 1;
        if (side === 'blue') {
          const bx = 24 + (bIdx % 2) * 372 + 180;
          const by = 44 + Math.floor(bIdx / 2) * 142 + 64;
          spawnSparkBurst(bx, by, '#34d399', 24);
          addCallout(`✅ FOUND "${b.target}"!!`, bx, by - 12, '#9cf5d2');
        }
      }
    });

    const pts = newSolved * 320 + totalGreens * 28 + totalYellows * 12;
    if (side === 'blue') {
      blueScore += pts;
      hintCharge = Math.min(100, hintCharge + totalGreens * 8 + totalYellows * 4 + newSolved * 30);
      if (newSolved > 0) {
        audio.playArcadeFoley('jewel_bomb', Math.min(5, newSolved + 2));
        screenAuraFlash('emerald');
        screenPunch();
        gamepad.rumble('big');
        burstGoldConfetti(window.innerWidth * 0.4, window.innerHeight * 0.35, 18);
        feedLine = `🎉 ${actorName} CRACKED ${newSolved} WORD${newSolved > 1 ? 'S' : ''} with "${word}"! (${countSolved(blueBoards)}/4 found!)`;
        wordleHype.setMatchState({ myScore: countSolved(blueBoards), enemyScore: countSolved(evilBoards) });
        wordleHype.onKill({ count: newSolved, victimName: `"${word}"`, allowSingleFlirt: true });
      } else {
        audio.playArcadeFoley('jewel_match', totalGreens > 0 ? 3 : 1);
        feedLine = `🔤 ${actorName} guessed "${word}" → ${totalGreens} 🟩 Green · ${totalYellows} 🟨 Gold clues across the 4 words!`;
        if (totalGreens >= 3) wordleHype.onGoodMove({ kind: 'good_move' });
      }
      refreshSmartSuggestions();
    } else {
      evilScore += pts;
      if (newSolved > 0) {
        audio.playWarning();
        addCallout(`😈 ${evil1.short} FOUND ${countSolved(evilBoards)}/4!`, 924, 210, '#fda4af');
        wordleHype.setMatchState({ myScore: countSolved(blueBoards), enemyScore: countSolved(evilBoards) });
        wordleHype.onPlayerHurt({ amount: newSolved * 8, sourceName: `${evil1.short} solved a word` });
      }
    }

    updateHud(true);

    // Check immediate 4/4 Victory or 9-guess finish!
    if (countSolved(blueBoards) >= 4) {
      addCallout('🏆 ALL 4 WORDS FOUND!!', W / 2, H / 2 - 20, '#fef08a');
      setTimeout(() => finishMatch('blue_all_found'), 950);
      return true;
    }
    if (countSolved(evilBoards) >= 4) {
      addCallout('😈 EVIL FOUND ALL 4!!', W / 2, H / 2 - 20, '#fb7185');
      setTimeout(() => finishMatch('evil_all_found'), 950);
      return true;
    }
    if (blueGuesses === MAX_GUESSES - 2 && countSolved(blueBoards) < 4) {
      wordleHype.tactical('wordle_low_tries', { cooldownMs: 20000 });
    }
    if (blueGuesses >= MAX_GUESSES) {
      setTimeout(() => finishMatch('out_of_guesses'), 950);
    }
    return true;
  }

  function triggerTeamHint() {
    if (finished || paused) return;
    if (hintCharge < 100 && freeHints <= 0) {
      audio.playWarning();
      addCallout('Charge Hint with Clues!', 924, 385, '#fda4af');
      return;
    }
    // Pick the unsolved word with the fewest revealed green positions!
    const unsolved = blueBoards.filter((b) => !b.solved);
    if (!unsolved.length) return;

    let bestBoard = unsolved[0];
    let bestPos = -1;
    let lowestKnown = 99;

    for (const b of unsolved) {
      const knownPos = new Set(Object.keys(b.hintGreens).map(Number));
      b.rows.forEach((row) => row.colors.forEach((c, i) => { if (c === 'green') knownPos.add(i); }));
      if (knownPos.size < lowestKnown) {
        for (let i = 0; i < 5; i++) {
          if (!knownPos.has(i)) {
            lowestKnown = knownPos.size;
            bestBoard = b;
            bestPos = i;
            break;
          }
        }
      }
    }
    if (bestPos < 0) return;

    if (hintCharge >= 100) hintCharge = 0;
    else freeHints = Math.max(0, freeHints - 1);

    const revealedChar = bestBoard.target[bestPos];
    bestBoard.hintGreens[bestPos] = revealedChar;
    if (!keyStatus[revealedChar]) keyStatus[revealedChar] = ['', '', '', ''];
    keyStatus[revealedChar][bestBoard.idx] = 'green';

    const bx = 24 + (bestBoard.idx % 2) * 372 + 180;
    const by = 44 + Math.floor(bestBoard.idx / 2) * 142 + 64;
    spawnSparkBurst(bx, by, '#fef08a', 20);
    audio.playArcadeFoley('lantern_reveal');
    screenAuraFlash('gold');
    addCallout(`💡 WORD #${bestBoard.idx + 1}: #${bestPos + 1} = "${revealedChar}"!`, bx, by - 16, '#fef08a');
    feedLine = `💡 Shared Team Hint locked in "${revealedChar}" at slot ${bestPos + 1} of Word #${bestBoard.idx + 1}!`;
    refreshSmartSuggestions();
    updateHud(true);
  }

  function pressKeyChar(ch, actorName = p1Name) {
    if (finished || paused) return;
    if (ch === '⌫') {
      if (currentInput.length > 0) {
        currentInput = currentInput.slice(0, -1);
        audio.playArcadeFoley('move');
      }
    } else if (ch === '↵') {
      submitGuessForTeam('blue', currentInput, actorName);
    } else if (/^[A-Z]$/.test(ch)) {
      if (currentInput.length < 5) {
        currentInput += ch;
        audio.playArcadeFoley('jewel_swap');
      }
    }
  }

  function applySmartWordChip(word) {
    if (finished || paused || !word) return;
    currentInput = String(word).slice(0, 5).toUpperCase();
    audio.playSpark();
    addCallout(`✨ Loaded "${currentInput}"`, 390, 326, '#fef08a');
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="width:100%;max-width:min(1260px, 100%);box-sizing:border-box;overflow-x:hidden;border-color:rgba(56,211,153,0.72);background:linear-gradient(155deg, rgba(22,12,42,0.99), rgba(10,12,26,0.99));">
      <div class="between" style="margin-bottom:4px;gap:6px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-emerald">🔤💖 2v2 WORDLE RUSH · FIND ALL 4 WORDS!</span>
          <span class="tag tag-gold" id="w2v2-p2-seat">${esc(getActiveP2SeatBadge(playerMmr))}</span>
          <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          <button id="w2v2-hint-btn" class="btn btn-gold btn-xs">💡 Team Hint [Y]</button>
          <button id="w2v2-finish-now" class="btn btn-ghost btn-xs">✓ Finish</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml({ showPause: true })}

      <div class="mg-hud" style="margin-bottom:5px;">
        <div class="metric-pill">💎 Blue Found: <strong id="w2v2-blue" style="color:#9cf5d2;">0 / 4</strong></div>
        <div class="metric-pill" style="border-color:rgba(244,63,94,0.58);">😈 Evil Found: <strong id="w2v2-evil" style="color:#fda4af;">0 / 4</strong></div>
        <div class="metric-pill">📝 Guesses Left: <strong id="w2v2-left" style="color:#fef08a;">${MAX_GUESSES}</strong></div>
        <div class="metric-pill">💡 Hint: <strong id="w2v2-hint" style="color:#fde047;">READY!</strong></div>
        <div class="metric-pill">⏱ Time: <strong id="w2v2-time" style="color:var(--gold-soft);">${TIME_LIMIT}s</strong></div>
      </div>

      <canvas id="wordle-2v2-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:pointer;border-color:rgba(56,211,153,0.58);background:#120822;"></canvas>

      <div class="between" style="margin-top:5px;gap:8px;flex-wrap:wrap;align-items:center;">
        <div id="w2v2-banter" style="flex:1;font-size:0.76rem;color:#e6fff6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${esc(feedLine)}
        </div>
        <div class="dim" style="font-size:0.69rem;">
          <strong>🎮 Xbox:</strong> Stick Move · <strong>[A]</strong> Letter · <strong>[X]</strong> Delete · <strong>[RT/RB]</strong> Submit · <strong>[LB]</strong> Smart Word · <strong>[Y]</strong> Team Hint · <strong>PC:</strong> Type A-Z + Enter
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('wordle-2v2-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const blueEl = document.getElementById('w2v2-blue');
  const evilEl = document.getElementById('w2v2-evil');
  const leftEl = document.getElementById('w2v2-left');
  const hintEl = document.getElementById('w2v2-hint');
  const timeEl = document.getElementById('w2v2-time');
  const banterEl = document.getElementById('w2v2-banter');
  const seatEl = document.getElementById('w2v2-p2-seat');
  const hintBtn = document.getElementById('w2v2-hint-btn');

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_wordle',
    gameTitle: '2v2 Velvet Wordle Rush (Find All 4 Words!)',
    charId: charDef?.id || '',
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountWordle2v2Game(container, opts),
    onTeamBoost: (pulse) => {
      if (finished) return;
      hintCharge = 100;
      freeHints += 1;
      addCallout('💡 CO-OP FREE HINT!', W * 0.36, 200, '#fef08a');
      feedLine = `🤝 ${pulse?.fromName || partnerLabel} sent a FREE Team Wordle Hint! Press [Y] to reveal a letter!`;
      updateHud(true);
    }
  });

  let lastHudSig = '';
  function updateHud(force = false) {
    const bS = countSolved(blueBoards);
    const eS = countSolved(evilBoards);
    const gLeft = Math.max(0, MAX_GUESSES - blueGuesses);
    const tSec = Math.ceil(Math.max(0, timeLeft));
    const hReady = hintCharge >= 100 || freeHints > 0;
    const hTxt = hReady ? `READY (${freeHints + (hintCharge >= 100 ? 1 : 0)})` : `${Math.round(hintCharge)}%`;
    const seatTxt = getActiveP2SeatBadge(playerMmr);
    const sig = `${bS}|${eS}|${gLeft}|${hTxt}|${tSec}|${seatTxt}|${feedLine}`;
    if (!force && sig === lastHudSig) return;
    lastHudSig = sig;
    if (blueEl) blueEl.textContent = `${bS} / 4`;
    if (evilEl) evilEl.textContent = `${eS} / 4`;
    if (leftEl) leftEl.textContent = String(gLeft);
    if (hintEl) hintEl.textContent = hTxt;
    if (timeEl) timeEl.textContent = `${tSec}s`;
    if (seatEl) seatEl.textContent = seatTxt;
    if (banterEl) banterEl.textContent = feedLine;
    if (hintBtn) hintBtn.disabled = !hReady;
  }

  document.getElementById('w2v2-hint-btn')?.addEventListener('click', triggerTeamHint);
  document.getElementById('w2v2-finish-now')?.addEventListener('click', () => finishMatch('cashout'));

  // Direct Mouse / Phone Touch Tapping on QWERTY Keys & Smart Suggestion Chips!
  canvas.addEventListener('pointerdown', (e) => {
    if (finished || paused) return;
    const { x: mx, y: my } = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);

    for (const chip of chipHitboxes) {
      if (mx >= chip.x && mx <= chip.x + chip.w && my >= chip.y && my <= chip.y + chip.h) {
        if (chip.kind === 'hint') {
          triggerTeamHint();
        } else {
          applySmartWordChip(chip.word);
        }
        return;
      }
    }
    for (const kh of keyHitboxes) {
      if (mx >= kh.x && mx <= kh.x + kh.w && my >= kh.y && my <= kh.y + kh.h) {
        p1Kb = { r: kh.r, c: kh.c };
        pressKeyChar(kh.key, p1Name);
        return;
      }
    }
  });

  // Direct PC Keyboard Typing (A-Z, Backspace, Enter, Tab for Smart Suggestion, Ctrl+H for Hint!)
  const onKey = (e) => {
    if (finished) return;
    if (e.key === 'Escape') return;
    if (e.key === 'Backspace') { e.preventDefault(); pressKeyChar('⌫', p1Name); return; }
    if (e.key === 'Enter') { e.preventDefault(); pressKeyChar('↵', p1Name); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      if (smartSuggestions.length) {
        applySmartWordChip(smartSuggestions[suggestIdx % smartSuggestions.length]);
        suggestIdx += 1;
      }
      return;
    }
    if (e.key === '1' && e.altKey) { triggerTeamHint(); return; }
    if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      pressKeyChar(e.key.toUpperCase(), p1Name);
    }
  };
  window.addEventListener('keydown', onKey);

  // 🎮 EXACT XBOX CONTROLLER 1P + 2P COUCH CO-OP WORDLE CONTROLS!
  const moveKbCursor = (cur, dr, dc) => {
    cur.r = (cur.r + dr + KB_ROWS.length) % KB_ROWS.length;
    const rowLen = KB_ROWS[cur.r].length;
    cur.c = Math.max(0, Math.min(rowLen - 1, cur.c + dc));
    audio.playArcadeFoley('move');
  };

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (finished) return;
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      if (btn === 'VIEW') { mountWordle2v2Game(container, opts); return; }
      if (paused) return;

      const isP2 = slot === 1;
      if (isP2) p2HumanTs = performance.now();
      const cur = isP2 ? p2Kb : p1Kb;
      const actor = isP2 ? partnerLabel : p1Name;

      if (btn === 'UP') moveKbCursor(cur, -1, 0);
      else if (btn === 'DOWN') moveKbCursor(cur, 1, 0);
      else if (btn === 'LEFT') {
        const rowLen = KB_ROWS[cur.r].length;
        cur.c = (cur.c - 1 + rowLen) % rowLen;
        audio.playArcadeFoley('move');
      } else if (btn === 'RIGHT') {
        const rowLen = KB_ROWS[cur.r].length;
        cur.c = (cur.c + 1) % rowLen;
        audio.playArcadeFoley('move');
      } else if (btn === 'A') {
        const ch = KB_ROWS[cur.r]?.[cur.c];
        if (ch) pressKeyChar(ch, actor);
      } else if (btn === 'X' || btn === 'B') {
        pressKeyChar('⌫', actor);
      } else if (btn === 'RT' || btn === 'RB') {
        pressKeyChar('↵', actor);
      } else if (btn === 'LB') {
        if (smartSuggestions.length) {
          applySmartWordChip(smartSuggestions[suggestIdx % smartSuggestions.length]);
          suggestIdx += 1;
        }
      } else if (btn === 'Y') {
        triggerTeamHint();
      }
    },
    { dasMs: 155, arrMs: 68, consumeRb: true }
  );

  // Phone 2 (/p2) Remote Controls!
  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    if (finished || paused) return;
    p2HumanTs = performance.now();
    if (btn === 'A') {
      const ch = KB_ROWS[p2Kb.r]?.[p2Kb.c];
      if (ch) pressKeyChar(ch, partnerLabel);
    } else if (btn === 'B' || btn === 'X') {
      pressKeyChar('⌫', partnerLabel);
    } else if (btn === 'RT' || btn === 'RB') {
      pressKeyChar('↵', partnerLabel);
    } else if (btn === 'Y') {
      triggerTeamHint();
    } else if (btn === 'LB' && smartSuggestions.length && (gamepad.getCount ? gamepad.getCount() : 0) < 2) {
      applySmartWordChip(smartSuggestions[suggestIdx % smartSuggestions.length]);
      suggestIdx += 1;
    }
  });

  function tileBgFor(status) {
    if (status === 'green') return '#16a34a';
    if (status === 'yellow') return '#d97706';
    if (status === 'gray') return '#334155';
    return 'rgba(255,255,255,0.08)';
  }

  function drawBlueWordBoard(b, bx, by, bw, bh) {
    ctx.save();
    ctx.fillStyle = b.solved ? 'rgba(16, 62, 46, 0.92)' : 'rgba(22, 12, 44, 0.92)';
    ctx.strokeStyle = b.solved ? '#34d399' : 'rgba(196, 181, 253, 0.42)';
    ctx.lineWidth = b.solved ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();

    // Header badge: WORD #1 + Locked Hint Preview + Solved Crown!
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = b.solved ? '#9cf5d2' : '#fde68a';
    ctx.fillText(b.solved ? `✅ WORD #${b.idx + 1}: ${b.target}!` : `🔤 WORD #${b.idx + 1}`, bx + 10, by + 13);

    // Compact live Green Pattern preview at top-right (e.g. _ E _ R T) so players see ALL known greens at once!
    const knownPattern = [];
    for (let i = 0; i < 5; i++) {
      let ch = b.hintGreens[i] || '';
      if (!ch) {
        for (const r of b.rows) {
          if (r.colors[i] === 'green') { ch = r.word[i]; break; }
        }
      }
      knownPattern.push(b.solved ? b.target[i] : ch || '·');
    }
    ctx.textAlign = 'right';
    ctx.font = '900 11px "Plus Jakarta Sans", monospace';
    ctx.fillStyle = b.solved ? '#fef08a' : '#86efac';
    ctx.fillText(knownPattern.join(' '), bx + bw - 10, by + 13);

    // 2 columns of compact guess rows (up to 9 rows cleanly visible without shrinking letters!)
    // Left half: Guesses 1..5 · Right half: Guesses 6..9 + Live Typing Row!
    const tileW = 29;
    const tileH = 19;
    const gapX = 3;
    const gapY = 3.5;

    for (let slot = 0; slot < MAX_GUESSES; slot++) {
      const colGroup = slot < 5 ? 0 : 1;
      const rowInGroup = slot < 5 ? slot : slot - 5;
      const gx = bx + 10 + colGroup * 174;
      const gy = by + 24 + rowInGroup * (tileH + gapY);

      const pastRow = b.rows[slot];
      const isLiveRow = !b.solved && slot === b.rows.length;

      for (let i = 0; i < 5; i++) {
        const tx = gx + i * (tileW + gapX);
        if (pastRow) {
          const flip = Math.min(1, Math.max(0, (pastRow.revealT - i * 0.06) * 4.5));
          const scaleY = flip < 0.5 ? 1 - flip * 2 : (flip - 0.5) * 2;
          ctx.save();
          ctx.translate(tx + tileW / 2, gy + tileH / 2);
          ctx.scale(1, Math.max(0.12, scaleY));
          ctx.fillStyle = flip >= 0.5 ? tileBgFor(pastRow.colors[i]) : '#3b2458';
          ctx.strokeStyle = flip >= 0.5 && pastRow.colors[i] === 'green' ? '#86efac' : 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(-tileW / 2, -tileH / 2, tileW, tileH, 4.5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(pastRow.word[i] || '', 0, 0.5);
          ctx.restore();
        } else if (isLiveRow) {
          const ch = currentInput[i] || '';
          const hintCh = !ch && b.hintGreens[i] ? b.hintGreens[i] : '';
          ctx.fillStyle = ch ? 'rgba(254, 240, 138, 0.22)' : hintCh ? 'rgba(22, 163, 74, 0.25)' : 'rgba(255,255,255,0.06)';
          ctx.strokeStyle = ch ? '#fef08a' : hintCh ? '#4ade80' : 'rgba(255,255,255,0.28)';
          ctx.lineWidth = ch ? 1.8 : 1.1;
          ctx.beginPath();
          ctx.roundRect(tx, gy, tileW, tileH, 4.5);
          ctx.fill();
          ctx.stroke();
          if (ch || hintCh) {
            ctx.fillStyle = ch ? '#ffffff' : 'rgba(134, 239, 172, 0.72)';
            ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(ch || hintCh, tx + tileW / 2, gy + tileH / 2 + 0.5);
          }
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.035)';
          ctx.strokeStyle = 'rgba(255,255,255,0.1)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(tx, gy, tileW, tileH, 4.5);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    // Slot 10 (bottom right mini-space of each card): quick status tag
    const tagX = bx + 184;
    const tagY = by + 24 + 4 * (tileH + gapY);
    ctx.fillStyle = b.solved ? 'rgba(52,211,153,0.22)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, 157, tileH, 6);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = b.solved ? '#9cf5d2' : '#cbd5e1';
    ctx.fillText(
      b.solved ? `SOLVED IN ${b.solvedAtTurn} GUESSES! ✨` : `${MAX_GUESSES - blueGuesses} TRIES LEFT`,
      tagX + 78.5,
      tagY + tileH / 2
    );
    ctx.restore();
  }

  function drawEvilRadarPanel(px, py, pw, ph) {
    ctx.save();
    ctx.fillStyle = 'rgba(34, 10, 28, 0.94)';
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 14);
    ctx.fill();
    ctx.stroke();

    drawOutlinedCallout(ctx, '⚔️ 2v2 WORD RACE', px + pw / 2, py + 20, '#fef08a', 14, 1, 1);

    // Blue vs Evil Word Progress Bars
    const bS = countSolved(blueBoards);
    const eS = countSolved(evilBoards);
    ctx.textAlign = 'center';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#9cf5d2';
    ctx.fillText(`💎 BLUE (${p1Name.slice(0, 7)} + ${partnerLabel.slice(0, 7)}): ${bS}/4`, px + pw / 2, py + 44);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < bS ? '#34d399' : 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.roundRect(px + 22 + i * 60, py + 53, 52, 10, 5);
      ctx.fill();
    }

    ctx.fillStyle = '#fda4af';
    ctx.fillText(`😈 EVIL (${evil1.short.slice(0, 6)} + ${evil2.short.slice(0, 6)}): ${eS}/4`, px + pw / 2, py + 82);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < eS ? '#f43f5e' : 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.roundRect(px + 22 + i * 60, py + 91, 52, 10, 5);
      ctx.fill();
    }

    // Live Evil 2×2 Mini-Board Clue Radar (colored tiles ONLY — never spoils letters!)
    ctx.fillStyle = '#fecdd3';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('😈 EVIL TEAM LIVE CLUE RADAR', px + pw / 2, py + 120);

    evilBoards.forEach((eb, idx) => {
      const mx = px + 16 + (idx % 2) * 126;
      const my = py + 132 + Math.floor(idx / 2) * 108;
      const mw = 116;
      const mh = 100;
      ctx.fillStyle = eb.solved ? 'rgba(159, 18, 57, 0.5)' : 'rgba(14, 6, 22, 0.78)';
      ctx.strokeStyle = eb.solved ? '#fb7185' : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = eb.solved ? 1.8 : 1;
      ctx.beginPath();
      ctx.roundRect(mx, my, mw, mh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = eb.solved ? '#fda4af' : '#94a3b8';
      ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(eb.solved ? `😈 #${idx + 1} SOLVED!` : `WORD #${idx + 1}`, mx + mw / 2, my + 12);

      for (let r = 0; r < MAX_GUESSES; r++) {
        const erow = eb.rows[r];
        for (let c = 0; c < 5; c++) {
          ctx.fillStyle = erow ? tileBgFor(erow.colors[c]) : 'rgba(255,255,255,0.06)';
          ctx.beginPath();
          ctx.roundRect(mx + 12 + c * 19, my + 20 + r * 8.2, 16, 6.2, 2);
          ctx.fill();
        }
      }
    });

    // Shared Team Hint Meter + AI Partner Live Thought Bar
    const hy = py + 356;
    const hReady = hintCharge >= 100 || freeHints > 0;
    ctx.fillStyle = hReady ? 'rgba(250, 204, 21, 0.22)' : 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = hReady ? '#fde047' : 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(px + 14, hy, pw - 28, 48, 10);
    ctx.fill();
    ctx.stroke();
    chipHitboxes.push({ kind: 'hint', x: px + 14, y: hy, w: pw - 28, h: 48 });

    ctx.fillStyle = hReady ? '#fef08a' : '#e2e8f0';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      hReady ? `💡 TEAM HINT [Y] READY! (${freeHints + (hintCharge >= 100 ? 1 : 0)})` : `💡 TEAM HINT (${Math.round(hintCharge)}%)`,
      px + pw / 2,
      hy + 17
    );
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(px + 28, hy + 29, pw - 56, 9, 4.5);
    ctx.fill();
    ctx.fillStyle = hReady ? '#fde047' : '#34d399';
    ctx.beginPath();
    ctx.roundRect(px + 28, hy + 29, (pw - 56) * Math.min(1, hReady ? 1 : hintCharge / 100), 9, 4.5);
    ctx.fill();

    // Partner AI Status Box
    const ay = py + 414;
    ctx.fillStyle = 'rgba(16, 44, 42, 0.85)';
    ctx.strokeStyle = 'rgba(56, 211, 153, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(px + 14, ay, pw - 28, 52, 10);
    ctx.fill();
    ctx.stroke();

    const p2Ctrl = getSeat2LiveControl({ p2HumanTs });
    const partnerHuman = p2Ctrl.isHuman || performance.now() - p2HumanTs < 5000;
    ctx.fillStyle = '#9cf5d2';
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      partnerHuman ? `🎮 ${partnerLabel.slice(0, 11)} LIVE CO-OP!` : `🤖 ${partnerLabel.slice(0, 10)} DEDUCING...`,
      px + pw / 2,
      ay + 17
    );
    const aiProg = partnerHuman ? 1 : Math.min(1, partnerThinkAcc / partnerThinkSec);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(px + 28, ay + 30, pw - 56, 8, 4);
    ctx.fill();
    ctx.fillStyle = partnerHuman ? '#ff7eb6' : '#38d399';
    ctx.beginPath();
    ctx.roundRect(px + 28, ay + 30, (pw - 56) * aiProg, 8, 4);
    ctx.fill();

    ctx.restore();
  }

  function drawTypingAndKeyboard() {
    keyHitboxes = [];
    // Active Word Typing Strip + 3 Smart Suggestion Chips (y = 328..360)
    const stripY = 326;
    const shakeX = inputShakeT > 0 ? Math.sin(animT * 65) * 6 : 0;

    // 5 Big Glowing Active Input Tiles on left of strip
    for (let i = 0; i < 5; i++) {
      const tx = 26 + i * 44 + shakeX;
      const ch = currentInput[i] || '';
      ctx.fillStyle = ch ? 'rgba(254, 240, 138, 0.25)' : 'rgba(255, 255, 255, 0.08)';
      ctx.strokeStyle = ch ? '#fef08a' : 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = ch ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.roundRect(tx, stripY, 38, 34, 8);
      ctx.fill();
      ctx.stroke();
      if (ch) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 19px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch, tx + 19, stripY + 18);
      }
    }

    // 3 Clickable / [LB]-selectable Smart Deduction Word Pills (hidden on 2 controllers so no suggestions are given!)
    const suppressWordSuggestions = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2;
    if (suppressWordSuggestions) {
      ctx.fillStyle = '#bae6fd';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎮🎮 2P Team Wordle — Freder Seric & GraxDRE!', 262, stripY + 17);
    } else {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('✨ SMART [LB]:', 258, stripY + 17);

      smartSuggestions.forEach((w, idx) => {
        const cx = 342 + idx * 140;
        const cw = 130;
        const ch = 30;
        const cy = stripY + 2;
        const active = currentInput === w;
        ctx.fillStyle = active ? 'rgba(56, 211, 153, 0.34)' : 'rgba(255, 255, 255, 0.09)';
        ctx.strokeStyle = active ? '#34d399' : 'rgba(254, 240, 138, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cw, ch, 15);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`✨ ${w}`, cx + cw / 2, cy + ch / 2 + 0.5);
        chipHitboxes.push({ kind: 'word', word: w, x: cx, y: cy, w: cw, h: ch });
      });
    }

    // Sleek 4-Quadrant Kawaii QWERTY Keyboard (y = 368..496)
    const kbTop = 368;
    const keyH = 38;
    const gap = 6;
    const leftCenterX = 396;
    const p2Ctrl = getSeat2LiveControl({ p2HumanTs });
    const showP2Cur = coop || p2Ctrl.isHuman || performance.now() - p2HumanTs < 5000;

    KB_ROWS.forEach((row, rIdx) => {
      const keyWs = row.map((k) => (k === '⌫' || k === '↵' ? 84 : 64));
      const totalW = keyWs.reduce((a, b) => a + b, 0) + (row.length - 1) * gap;
      let kx = leftCenterX - totalW / 2;
      const ky = kbTop + rIdx * (keyH + 5);

      row.forEach((key, cIdx) => {
        const kw = keyWs[cIdx];
        const isAction = key === '⌫' || key === '↵';
        const st = keyStatus[key] || ['', '', '', ''];
        const allGray = !isAction && st.every((s) => s === 'gray');

        ctx.save();
        ctx.fillStyle =
          key === '↵'
            ? currentInput.length === 5
              ? '#16a34a'
              : 'rgba(22, 163, 74, 0.42)'
            : key === '⌫'
            ? 'rgba(225, 29, 72, 0.48)'
            : allGray
            ? 'rgba(30, 41, 59, 0.65)'
            : 'rgba(48, 28, 78, 0.92)';
        ctx.strokeStyle = key === '↵' && currentInput.length === 5 ? '#86efac' : 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(kx, ky, kw, keyH, 8);
        ctx.fill();
        ctx.stroke();

        // 4 Mini Per-Board Color Quadrants inside each letter key (authentic Quordle clarity!)
        if (!isAction) {
          const quadCoords = [
            [kx + 3, ky + 3],
            [kx + kw - 15, ky + 3],
            [kx + 3, ky + keyH - 11],
            [kx + kw - 15, ky + keyH - 11]
          ];
          for (let q = 0; q < 4; q++) {
            if (!st[q]) continue;
            ctx.fillStyle = tileBgFor(st[q]);
            ctx.beginPath();
            ctx.roundRect(quadCoords[q][0], quadCoords[q][1], 12, 8, 2.5);
            ctx.fill();
          }
        }

        // Crisp Key Label
        ctx.fillStyle = allGray ? '#94a3b8' : '#ffffff';
        ctx.font = isAction ? '900 13px "Plus Jakarta Sans", sans-serif' : '900 15px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(key === '↵' ? 'ENTER ↵' : key === '⌫' ? 'DEL ⌫' : key, kx + kw / 2, ky + keyH / 2 + 0.5);

        // P1 Gold Cursor & P2 Rose Cursor Highlights!
        const isP1 = p1Kb.r === rIdx && p1Kb.c === cIdx;
        const isP2 = showP2Cur && p2Kb.r === rIdx && p2Kb.c === cIdx;
        if (isP1) {
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(kx - 1.5, ky - 1.5, kw + 3, keyH + 3, 9);
          ctx.stroke();
        }
        if (isP2) {
          ctx.strokeStyle = '#ff7eb6';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.roundRect(kx + 1.5, ky + 1.5, kw - 3, keyH - 3, 7);
          ctx.stroke();
        }
        ctx.restore();

        keyHitboxes.push({ key, r: rIdx, c: cIdx, x: kx, y: ky, w: kw, h: keyH });
        kx += kw + gap;
      });
    });
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupWordle2v2(); return; }
    const dt = safeFrameDt(ts, lastTs, 0.045);
    lastTs = ts;
    animT += dt;
    if (inputShakeT > 0) inputShakeT = Math.max(0, inputShakeT - dt);

    // Animate tile flip reveals cleanly
    blueBoards.forEach((b) => b.rows.forEach((r) => { if (r.revealT < 1.2) r.revealT += dt * 1.8; }));

    if (!paused) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        finishMatch('time_up');
        return;
      }

      // Phone 2 Live Stick Keyboard Navigation!
      const p2Ctrl = getSeat2LiveControl({ p2HumanTs });
      if (p2Ctrl.isHuman) p2HumanTs = performance.now();
      if (p2Ctrl.source === 'phone2') {
        p2RemoteMoveCd -= dt;
        if (p2RemoteMoveCd <= 0 && (Math.abs(p2Ctrl.lx) > 0.38 || Math.abs(p2Ctrl.ly) > 0.38)) {
          if (Math.abs(p2Ctrl.lx) > Math.abs(p2Ctrl.ly)) {
            const rl = KB_ROWS[p2Kb.r].length;
            p2Kb.c = (p2Kb.c + Math.sign(p2Ctrl.lx) + rl) % rl;
          } else {
            moveKbCursor(p2Kb, Math.sign(p2Ctrl.ly), 0);
          }
          p2RemoteMoveCd = 0.17;
        }
      }

      // 🤖 Smart Same-MMR AI Partner Deduction (plays GraxDRE when solo on Xbox!)
      if (!p2Ctrl.isHuman && performance.now() - p2HumanTs > 5000 && blueGuesses < MAX_GUESSES) {
        partnerThinkAcc += dt;
        if (partnerThinkAcc >= partnerThinkSec) {
          partnerThinkAcc = 0;
          const aiWord = pickSmartDeductionWord(blueBoards, blueUsedWords, aiProf.skill);
          if (aiWord) {
            // Preserve P1's currently typed letters when the AI ally submits its own guess!
            submitGuessForTeam('blue', aiWord, `🤖 ${partnerLabel}`, { clearInput: false });
          }
        }
      }

      // 😈 Live MMR-Matched Evil Rival Duo Deducing the Exact Same 4 Words!
      if (evilGuesses < MAX_GUESSES && countSolved(evilBoards) < 4) {
        evilThinkAcc += dt;
        if (evilThinkAcc >= evilThinkSec) {
          evilThinkAcc = 0;
          const eWord = pickSmartDeductionWord(evilBoards, evilUsedWords, aiProf.skill * 0.94);
          if (eWord) {
            submitGuessForTeam('evil', eWord, evilGuesses % 2 === 0 ? evil1.short : evil2.short);
          }
        }
      }

      updateHud();
    }

    // --- RENDER KAWAII 60FPS 2v2 WORDLE RUSH ARENA ---
    const bgG = ctx.createLinearGradient(0, 0, W, H);
    bgG.addColorStop(0, '#1e0e38');
    bgG.addColorStop(0.55, '#130b26');
    bgG.addColorStop(1, '#2a0d24');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, W, H);
    drawSakuraPetals(ctx, W, H, animT, 10, 0.22);
    drawFairyLightGarland(ctx, 16, W - 16, 4, animT, 16);

    chipHitboxes = [];

    // Header Title above Blue 2×2 Grid
    drawOutlinedCallout(
      ctx,
      `💎 YOUR TEAM (${p1Name.slice(0, 8)} + ${partnerLabel.slice(0, 8)}) — FIND ALL 4 WORDS!`,
      396,
      24,
      '#9cf5d2',
      13,
      1,
      1
    );

    // Draw Blue Team's 4 Simultaneous Wordle Boards (2×2 Grid)
    blueBoards.forEach((b, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      drawBlueWordBoard(b, 20 + col * 378, 38 + row * 141, 368, 134);
    });

    // Draw Active Typing Strip, Smart Suggestion Chips & 4-Quadrant QWERTY Keyboard
    drawTypingAndKeyboard();

    // Draw Right Evil Team Live Radar, Score Race & Team Hint Panel
    drawEvilRadarPanel(784, 18, 280, 476);

    // Shockwaves, Sparkles & Pop-Up Callouts!
    rings = rings.filter((rg) => rg.life > 0.04);
    rings.forEach((rg) => {
      rg.r += dt * 95;
      rg.life -= dt * 2.3;
      drawShockwaveRing(ctx, rg.x, rg.y, rg.r, rg.col, rg.life, 3.6);
    });
    sparks = sparks.filter((sp) => sp.life > 0.04);
    sparks.forEach((sp, idx) => {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 260 * dt;
      sp.life -= dt * 2.0;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life);
      if (sp.heart) drawCuteHeart(ctx, sp.x, sp.y, sp.size * 1.4, sp.col, '#ffffff', false);
      else drawSparkleStar(ctx, sp.x, sp.y, sp.size * 1.4, '#fef08a', animT * 6 + idx);
      ctx.restore();
    });
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => {
      co.y -= dt * 36;
      co.life -= dt * 1.15;
      drawFloatingScorePop(ctx, co.text, co.x, co.y, co.col || '#fef08a', co.life, 17);
    });

    if (paused) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '⏸ WORDLE RUSH PAUSED',
        subtitle: 'Press [Start / P] to Resume · [View] to Restart',
        accent: '#34d399'
      });
    }

    raf = requestAnimationFrame(frame);
  }

  updateHud(true);
  raf = requestAnimationFrame(frame);
  activeWordleCleanup = () => {
    finished = true;
    try { wordleHype.destroy(); } catch {}
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    unsubRemoteP2();
    unbindQol();
  };
}
