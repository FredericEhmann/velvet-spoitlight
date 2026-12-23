// Velvet & Spotlight — Weekly Goals & Permanent Career Trophies
// Rewards EVERY playstyle (Karaoke, Casting, Musicals, Dating/Court, MyGM, Esports, Bands, Creator Studio & Co-Op!)

export const WEEKLY_GOALS = [
  {
    id: 'wg-hustle',
    icon: '⚡',
    label: 'Complete 2 Tasks This Week',
    rewardCash: 350,
    rewardRep: 2,
    check: (st) => (st.satisfaction?.weeklyTasksDone || 0) >= 2
  },
  {
    id: 'wg-heart',
    icon: '💫',
    label: 'Connect with Cast (Date, Story, Hangout or Meeting)',
    rewardCash: 300,
    rewardRep: 3,
    check: (st) => Boolean(st.satisfaction?.weeklySocialDone)
  },
  {
    id: 'wg-empire',
    icon: '🏆',
    label: 'Grow Your Empire (MyGM, Show, Game, Club, Band or Create)',
    rewardCash: 450,
    rewardRep: 3,
    check: (st) => Boolean(st.satisfaction?.weeklyEmpireDone)
  }
];

export const EMPIRE_TROPHIES = [
  {
    id: 'tr-first-win',
    icon: '✦',
    title: 'Curtain Raiser',
    desc: 'Complete your very first studio task.',
    rewardCash: 250,
    check: (st) => (st.satisfaction?.tasksCompletedTotal || 0) >= 1
  },
  {
    id: 'tr-streak-3',
    icon: '🔥',
    title: 'Unstoppable Momentum',
    desc: 'Hit a 3x Boss Momentum Streak in a single week.',
    rewardCash: 400,
    check: (st) => (st.satisfaction?.streak || 0) >= 3
  },
  {
    id: 'tr-mogul-10k',
    icon: '💰',
    title: 'Velvet Bankroll',
    desc: 'Hold $10,000+ cash in your studio vault.',
    rewardCash: 500,
    check: (st) => st.cash >= 10000
  },
  {
    id: 'tr-reputation-50',
    icon: '⭐',
    title: 'Talk of the City',
    desc: 'Reach 50+ Studio Reputation.',
    rewardCash: 600,
    check: (st) => st.reputation >= 50
  },
  {
    id: 'tr-mygm-champ',
    icon: '🤼',
    title: 'Championship Promoter',
    desc: 'Commission a Wrestling Title and air a MyGM show.',
    rewardCash: 650,
    check: (st) => (st.empire?.mygm?.showsRun || 0) >= 1 && Object.keys(st.empire?.mygm?.ownedTitles || {}).length >= 1
  },
  {
    id: 'tr-esports-owner',
    icon: '🚀',
    title: 'Esports & Sports Baron',
    desc: 'Found any Esports or Sports Club franchise.',
    rewardCash: 450,
    check: (st) => Object.keys(st.empire?.clubs || {}).length >= 1
  },
  {
    id: 'tr-game-dev',
    icon: '🎮',
    title: 'Hit Game Director',
    desc: 'Ship an indie game from Velvet Interactive.',
    rewardCash: 500,
    check: (st) => (st.empire?.gamemaker?.games?.length || 0) >= 1
  },
  {
    id: 'tr-band-coach',
    icon: '🎸',
    title: 'Band Whisperer',
    desc: 'Coach & headline a Live Band Showcase gig.',
    rewardCash: 500,
    check: (st) => (st.bands?.gigHistory?.length || 0) >= 1
  },
  {
    id: 'tr-world-builder',
    icon: '✨',
    title: 'World Architect',
    desc: 'Create custom content inside Creator Studio.',
    rewardCash: 450,
    check: (st) =>
      Object.values(st.customContent || {}).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0) >= 1
  },
  {
    id: 'tr-velvet-court',
    icon: '👑',
    title: 'Velvet Sovereign',
    desc: 'Welcome 2+ partners into a Velvet Court or reach 95% Couple Synergy.',
    rewardCash: 600,
    check: (st) =>
      Object.values(st.roster || {}).filter((r) => r.inCourt).length >= 2 ||
      Object.values(st.coop?.p2Bonds || {}).filter((b) => b.inCourt).length >= 2 ||
      (st.coop?.coupleBond || 0) >= 95
  },
  {
    id: 'tr-storyteller',
    icon: '📖',
    title: 'Heart & Legacy',
    desc: 'Advance any character\'s Personal Story chapter.',
    rewardCash: 350,
    check: (st) =>
      Object.values(st.roster || {}).some((r) => (r.storyChapter || 0) >= 1) ||
      Object.values(st.coop?.p2Bonds || {}).some((b) => (b.storyChapter || 0) >= 1)
  },
  {
    id: 'tr-veteran-15',
    icon: '🏆',
    title: 'Total Entertainment Boss',
    desc: 'Complete 15 total studio tasks across your empire.',
    rewardCash: 900,
    check: (st) => (st.satisfaction?.tasksCompletedTotal || 0) >= 15
  }
];

export function recordTaskAndCheckRewards(state, { category = 'studio' } = {}) {
  if (!state.satisfaction) {
    state.satisfaction = {
      streak: 0,
      tasksCompletedTotal: 0,
      weeklyTasksDone: 0,
      weeklySocialDone: false,
      weeklyEmpireDone: false,
      weeklyGoalsClaimed: [],
      unlockedTrophies: []
    };
  }
  const sat = state.satisfaction;
  sat.streak = Math.min(12, (sat.streak || 0) + 1);
  sat.tasksCompletedTotal = (sat.tasksCompletedTotal || 0) + 1;
  sat.weeklyTasksDone = (sat.weeklyTasksDone || 0) + 1;
  if (category === 'social') sat.weeklySocialDone = true;
  if (category === 'empire' || category === 'creator') sat.weeklyEmpireDone = true;

  // Momentum Streak Bonus Cash when chaining 2+ completed tasks!
  let streakBonusCash = 0;
  if (sat.streak >= 2) {
    streakBonusCash = sat.streak * 45;
    state.cash += streakBonusCash;
  }

  const newGoals = [];
  WEEKLY_GOALS.forEach((g) => {
    if (!sat.weeklyGoalsClaimed.includes(g.id) && g.check(state)) {
      sat.weeklyGoalsClaimed.push(g.id);
      state.cash += g.rewardCash;
      state.reputation = Math.min(100, state.reputation + g.rewardRep);
      newGoals.push(g);
    }
  });

  const newTrophies = [];
  EMPIRE_TROPHIES.forEach((t) => {
    if (!sat.unlockedTrophies.includes(t.id) && t.check(state)) {
      sat.unlockedTrophies.push(t.id);
      state.cash += t.rewardCash;
      state.reputation = Math.min(100, state.reputation + 2);
      newTrophies.push(t);
    }
  });

  return {
    streak: sat.streak,
    streakBonusCash,
    newGoals,
    newTrophies
  };
}
