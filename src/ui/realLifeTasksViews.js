// Velvet & Spotlight — ✅🌟 REAL-WORLD TASK & HABIT TRACKER (WITH IN-GAME REWARDS & STREAKS!)
// Lets you track your real-life chores, study, work, fitness & daily/weekly habits right inside the app,
// earn real Studio Cash, Reputation, Harmony & Voice Praise when you complete them, and keep streaks alive!

import { saveState } from '../engine/state.js';
import { showAllyFlirtToast } from '../engine/allyHypeAnnouncer.js';
import { generateCharacterAllyReaction } from '../engine/characterReactionVoice.js';
import { getActiveAiCompanion } from '../engine/partyManager.js';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export const REAL_TASK_CATEGORIES = [
  { id: 'chores',  icon: '🧹', label: 'Home & Chores',  col: '#4ade80' },
  { id: 'health',  icon: '💪', label: 'Fitness & Health', col: '#38bdf8' },
  { id: 'work',    icon: '💻', label: 'Work & Study',   col: '#facc15' },
  { id: 'couple',  icon: '💖', label: 'Love & Family',  col: '#f472b6' },
  { id: 'errands', icon: '🛒', label: 'Errands & Life', col: '#c084fc' }
];

const QUICK_STARTER_TEMPLATES = [
  { title: 'Tidy & clean my room (10 min)', category: 'chores', recurrence: 'daily', rewardCash: 250 },
  { title: 'Wash dishes & clear kitchen counter', category: 'chores', recurrence: 'daily', rewardCash: 200 },
  { title: 'Drink 2L water & stretch / workout', category: 'health', recurrence: 'daily', rewardCash: 220 },
  { title: 'Focus session: 30 min deep work / study', category: 'work', recurrence: 'daily', rewardCash: 320 },
  { title: 'Do something sweet for my partner / family', category: 'couple', recurrence: 'daily', rewardCash: 280 },
  { title: 'Take out trash & laundry cycle', category: 'chores', recurrence: 'weekly', rewardCash: 300 }
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function ensureRealLifeTasksState(state) {
  if (!state.realLifeTasks || typeof state.realLifeTasks !== 'object') {
    state.realLifeTasks = {
      items: QUICK_STARTER_TEMPLATES.slice(0, 4).map((t, i) => ({
        id: `rlt_${i + 1}`,
        title: t.title,
        category: t.category,
        recurrence: t.recurrence,
        rewardCash: t.rewardCash,
        completedDates: [],
        doneOnce: false,
        streak: 0,
        createdAt: Date.now()
      })),
      totalCompleted: 0,
      bestStreak: 0,
      history: []
    };
  }
  return state.realLifeTasks;
}

export function isTaskDoneToday(task) {
  if (!task) return false;
  if (task.recurrence === 'once') return Boolean(task.doneOnce);
  return Array.isArray(task.completedDates) && task.completedDates.includes(todayKey());
}

export function addRealLifeTask(state, { title, category = 'chores', recurrence = 'daily', rewardCash = 250 }) {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return { error: 'Enter a task title first!' };
  const store = ensureRealLifeTasksState(state);
  const item = {
    id: `rlt_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    title: cleanTitle.slice(0, 120),
    category: REAL_TASK_CATEGORIES.some((c) => c.id === category) ? category : 'chores',
    recurrence: ['once', 'daily', 'weekly'].includes(recurrence) ? recurrence : 'daily',
    rewardCash: Math.max(50, Math.min(1000, Number(rewardCash) || 250)),
    completedDates: [],
    doneOnce: false,
    streak: 0,
    createdAt: Date.now()
  };
  store.items.unshift(item);
  saveState(state);
  return { item };
}

export function toggleRealLifeTaskComplete(state, taskId) {
  const store = ensureRealLifeTasksState(state);
  const task = store.items.find((t) => t.id === taskId);
  if (!task) return { error: 'Task not found.' };
  const td = todayKey();
  const alreadyDone = isTaskDoneToday(task);

  if (alreadyDone) {
    if (task.recurrence === 'once') task.doneOnce = false;
    else task.completedDates = (task.completedDates || []).filter((d) => d !== td);
    task.streak = Math.max(0, (task.streak || 1) - 1);
    saveState(state);
    return { task, completed: false, cashEarned: 0 };
  }

  if (task.recurrence === 'once') task.doneOnce = true;
  else {
    if (!Array.isArray(task.completedDates)) task.completedDates = [];
    if (!task.completedDates.includes(td)) task.completedDates.push(td);
  }
  task.streak = (task.streak || 0) + 1;
  store.totalCompleted = (store.totalCompleted || 0) + 1;
  store.bestStreak = Math.max(store.bestStreak || 0, task.streak);
  const bonusMult = 1 + Math.min(0.6, (task.streak - 1) * 0.1);
  const cashEarned = Math.round((task.rewardCash || 250) * bonusMult);
  state.cash = (state.cash || 0) + cashEarned;
  state.reputation = Math.min(100, (state.reputation || 0) + 1);
  store.history.unshift({ title: task.title, date: td, cashEarned, streak: task.streak });
  if (store.history.length > 25) store.history.pop();
  saveState(state);
  try {
    const comp = getActiveAiCompanion();
    if (comp) {
      const react = generateCharacterAllyReaction(comp, {
        event: task.streak >= 3 ? 'big_play' : 'good_move',
        mood: 'winning',
        gameId: 'real_life_tasks'
      });
      showAllyFlirtToast({
        allyName: comp.name,
        allyIcon: comp.flag || '✅',
        allyCharId: comp.id,
        text: react.text,
        badge: task.streak >= 3 ? `🔥 ${task.streak}-DAY STREAK!` : '✅ REAL-LIFE WIN!',
        emotion: react.emotion,
        speak: true
      });
    }
  } catch {}
  return { task, completed: true, cashEarned };
}

export function deleteRealLifeTask(state, taskId) {
  const store = ensureRealLifeTasksState(state);
  store.items = store.items.filter((t) => t.id !== taskId);
  saveState(state);
  return { ok: true };
}

export function renderRealLifeTasksModal(state, filterCat = 'all') {
  const store = ensureRealLifeTasksState(state);
  const items = filterCat === 'all' ? store.items : store.items.filter((t) => t.category === filterCat);
  const doneTodayCount = store.items.filter(isTaskDoneToday).length;
  const totalCount = store.items.length;
  const pct = totalCount > 0 ? Math.round((doneTodayCount / totalCount) * 100) : 0;

  return `
    <div class="modal-card stack" data-real-tasks-modal="1" style="max-width:920px;gap:12px;padding:16px 18px;background:linear-gradient(155deg,rgba(18,14,38,0.98),rgba(8,10,20,0.99));border-color:rgba(74,222,128,0.6);">
      <div class="between" style="gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-emerald">✅ REAL-WORLD QUEST &amp; HABIT TRACKER</span>
            <span class="tag tag-gold">🔥 Best Streak: ${store.bestStreak || 0}</span>
            <span class="tag tag-violet">🏆 All-Time Done: ${store.totalCompleted || 0}</span>
          </div>
          <h2 style="margin:4px 0 2px;font-size:1.25rem;color:#fff7fb;">Real-World Tasks, Chores &amp; Daily Habits</h2>
          <p class="muted" style="margin:0;font-size:0.78rem;">Check off real-life chores, study &amp; habits to earn <strong>Velvet Studio Cash, Reputation, Streaks &amp; Voiced Partner Praise!</strong></p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕ Close</button>
      </div>

      <!-- Daily Completion Progress Bar -->
      <div class="mini-card stack" style="gap:5px;padding:10px 12px;border-color:rgba(74,222,128,0.45);">
        <div class="between" style="font-size:0.82rem;">
          <strong style="color:#86efac;">Today's Real-Life Progress (${todayKey()})</strong>
          <strong>${doneTodayCount} / ${totalCount} Completed (${pct}%)</strong>
        </div>
        <div class="stat-bar-track" style="height:10px;">
          <div class="stat-bar-fill emerald" style="width:${pct}%;"></div>
        </div>
      </div>

      <!-- Add New Real-World Task Form -->
      <div class="mini-card stack" style="gap:8px;padding:10px 12px;border-color:rgba(250,204,21,0.4);">
        <strong style="font-size:0.84rem;color:#fde047;">➕ Add New Real-World Task or Habit</strong>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <input id="rlt-new-title" class="input-field" placeholder="e.g. Clean desk, Vacuum bedroom, 20 min gym, Call mom…" style="flex:2;min-width:210px;" />
          <select id="rlt-new-cat" class="input-field" style="flex:1;min-width:135px;">
            ${REAL_TASK_CATEGORIES.map((c) => `<option value="${c.id}">${c.icon} ${esc(c.label)}</option>`).join('')}
          </select>
          <select id="rlt-new-rec" class="input-field" style="flex:0.8;min-width:110px;">
            <option value="daily">🔁 Daily</option>
            <option value="weekly">📅 Weekly</option>
            <option value="once">🎯 One-Time</option>
          </select>
          <select id="rlt-new-reward" class="input-field" style="flex:0.7;min-width:105px;">
            <option value="180">Easy ($180)</option>
            <option value="250" selected>Medium ($250)</option>
            <option value="400">Hard ($400)</option>
            <option value="650">Epic ($650)</option>
          </select>
          <button type="button" class="btn btn-gold btn-sm" id="rlt-add-btn">➕ Add Task</button>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          <span class="dim" style="font-size:0.68rem;">Quick Presets:</span>
          ${QUICK_STARTER_TEMPLATES.map((tp, i) => `
            <button type="button" class="btn btn-ghost btn-xs" data-rlt-quick-add="${i}" style="font-size:0.66rem;padding:2px 7px;">+ ${esc(tp.title.slice(0, 26))}</button>
          `).join('')}
        </div>
      </div>

      <!-- Category Filter Strip -->
      <div class="row" style="gap:5px;flex-wrap:wrap;">
        <button type="button" class="btn ${filterCat === 'all' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-rlt-filter="all">🌐 All (${store.items.length})</button>
        ${REAL_TASK_CATEGORIES.map((c) => {
          const cnt = store.items.filter((t) => t.category === c.id).length;
          return `<button type="button" class="btn ${filterCat === c.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-rlt-filter="${c.id}">${c.icon} ${esc(c.label)} (${cnt})</button>`;
        }).join('')}
      </div>

      <!-- Task List -->
      <div class="stack" style="gap:7px;max-height:42vh;overflow-y:auto;padding-right:4px;">
        ${items.length ? items.map((t) => {
          const cat = REAL_TASK_CATEGORIES.find((c) => c.id === t.category) || REAL_TASK_CATEGORIES[0];
          const done = isTaskDoneToday(t);
          const recLbl = t.recurrence === 'daily' ? '🔁 Daily' : t.recurrence === 'weekly' ? '📅 Weekly' : '🎯 Once';
          return `
            <div class="mini-card between" style="gap:10px;padding:9px 12px;border-color:${done ? 'rgba(74,222,128,0.6)' : 'rgba(255,255,255,0.14)'};background:${done ? 'rgba(20,83,45,0.28)' : 'rgba(15,18,32,0.82)'};">
              <div class="row" style="gap:10px;align-items:center;flex:1;min-width:0;">
                <button type="button" class="btn ${done ? 'btn-emerald' : 'btn-gold'} btn-sm" data-rlt-toggle="${esc(t.id)}" style="min-width:42px;font-weight:900;">
                  ${done ? '✓' : '○'}
                </button>
                <div style="min-width:0;">
                  <div style="font-weight:800;font-size:0.88rem;color:${done ? '#86efac' : '#fff7fb'};text-decoration:${done ? 'line-through' : 'none'};">
                    ${cat.icon} ${esc(t.title)}
                  </div>
                  <div class="dim" style="font-size:0.7rem;">
                    ${recLbl} · 💰 +$${t.rewardCash} (+10%/streak) · 🔥 Streak: <strong>${t.streak || 0}</strong>
                  </div>
                </div>
              </div>
              <button type="button" class="btn btn-ghost btn-xs" data-rlt-del="${esc(t.id)}" title="Delete Task">🗑️</button>
            </div>`;
        }).join('') : `<div class="mini-card muted" style="text-align:center;padding:18px;">No tasks in this category yet — add one above!</div>`}
      </div>

      ${store.history?.length ? `
        <div class="dim" style="font-size:0.7rem;">
          Recent Wins: ${store.history.slice(0, 4).map((h) => `✅ ${esc(h.title.slice(0, 26))} (+$${h.cashEarned})`).join(' · ')}
        </div>
      ` : ''}
    </div>
  `;
}

export function getQuickTemplateByIndex(idx) {
  return QUICK_STARTER_TEMPLATES[idx] || QUICK_STARTER_TEMPLATES[0];
}
