(() => {
  "use strict";

  const SPRINT_DURATION = 60;
  const ACCURACY_TOTAL = 20;
  const DAILY_TOTAL = 10;
  const DUEL_TOTAL = 10;
  const PLACEMENT_TOTAL = 10;
  const SURVIVAL_LIVES = 3;
  const STORAGE_KEY = "mathpop_progress_v1";
  const SETTINGS_KEY = "mathpop_settings_v1";
  const ONBOARD_KEY = "mathpop_onboarded_v1";

  function migrateOldStorage() {
    const pairs = [
      ["mathsprint_progress_v2", STORAGE_KEY],
      ["mathsprint_settings_v1", SETTINGS_KEY],
      ["mathsprint_onboarded_v1", ONBOARD_KEY]
    ];
    try {
      for (const [oldKey, newKey] of pairs) {
        if (localStorage.getItem(newKey) === null) {
          const oldVal = localStorage.getItem(oldKey);
          if (oldVal !== null) {
            localStorage.setItem(newKey, oldVal);
          }
        }
        if (localStorage.getItem(oldKey) !== null) {
          localStorage.removeItem(oldKey);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  const ONBOARD_STEPS = [
    {
      icon: "🫧",
      title: "Pop the Right Bubble",
      desc: "Tap the floating bubble with the correct answer, or press keys 1–6 on your keyboard. Only one attempt per question!"
    },
    {
      icon: "⏱️",
      title: "Beat the 5-Second Timer",
      desc: "Each question has a 5s timer (or 7.5s in Relaxed mode). Faster answers earn up to +100 speed bonus, scaled by accuracy."
    },
    {
      icon: "🧠",
      title: "Train Smart & Duel Friends",
      desc: "Missed or slow answers go to Weak-Fact Trainer. Set a Daily Goal, review mistakes after each round, or play 2-Player Duel!"
    }
  ];

  const TOPIC_LABELS = {
    arithmetic: "+ − × ÷",
    powers: "x² & x³",
    roots: "√ & ∛",
    percent: "%",
    fractions: "Fractions",
    bodmas: "BODMAS",
    missing: "Missing ?"
  };

  const BADGE_DEFS = [
    { id: "first_sprint", icon: "🚀", name: "First Sprint", desc: "Complete your first session" },
    { id: "perfect_run", icon: "🎯", name: "Sharpshooter", desc: "100% accuracy (5+ questions)" },
    { id: "streak_10", icon: "🔥", name: "On Fire", desc: "Reach a streak of 10" },
    { id: "speed_demon", icon: "⚡", name: "Lightning", desc: "Avg response under 2.0s" },
    { id: "century_club", icon: "💯", name: "Century Club", desc: "Score 300+ in one session" },
    { id: "survivor", icon: "❤️", name: "Survivor", desc: "Solve 15+ in Survival" },
    { id: "daily_3", icon: "📅", name: "Consistent", desc: "3-day play streak" },
    { id: "all_rounder", icon: "🧠", name: "All-Rounder", desc: "Practice all 7 topics" }
  ];

  const MODES = {
    speed: {
      label: "Speed Run",
      cta: "Start Speed Run",
      resultTag: "Speed Run Complete",
      usesDifficulty: true,
      desc: "60 seconds on the clock. Base points + speed & streak bonuses."
    },
    practice: {
      label: "Practice",
      cta: "Start Practice",
      resultTag: "Practice Complete",
      usesDifficulty: true,
      desc: "Untimed practice with step-by-step explanations on mistakes."
    },
    accuracy: {
      label: "Accuracy",
      cta: "Start 20-Q Challenge",
      resultTag: "Accuracy Challenge",
      usesDifficulty: true,
      desc: "20 questions, no timer. Focus on precision and clean streaks."
    },
    survival: {
      label: "Survival",
      cta: "Start Survival",
      resultTag: "Survival Complete",
      usesDifficulty: false,
      desc: "3 lives. Difficulty rises every 5 correct answers."
    },
    bubble: {
      label: "Bubble Pop",
      cta: "Start Bubble Pop",
      resultTag: "Bubble Pop Complete",
      usesDifficulty: true,
      desc: "60s & 3 lives. Pop the bubble with the right answer!"
    },
    daily: {
      label: "Daily",
      cta: "Start Daily Challenge",
      resultTag: "Daily Challenge",
      usesDifficulty: false,
      desc: "10 questions seeded by today's date. Same set all day."
    },
    weak: {
      label: "Weak Facts",
      cta: "Train Weak Facts",
      resultTag: "Weak Facts Mastered",
      usesDifficulty: false,
      desc: "Practice wrong, timed-out & slow (>70% time) facts until mastered twice."
    },
    duel: {
      label: "Duel",
      cta: "Start 2-Player Duel",
      resultTag: "Duel Complete",
      usesDifficulty: true,
      desc: "Two players take turns on one device with identical 10-question sets."
    },
    adventure: {
      label: "Adventure",
      cta: "Open Adventure Map",
      resultTag: "Adventure Level",
      usesDifficulty: false,
      desc: "30 levels of rising difficulty. Earn 1★ (60%), 2★ (80%), or 3★ (95%)."
    }
  };

  const DIFFICULTY_ORDER = ["easy", "medium", "hard", "expert"];
  const ALL_TOPICS = ["arithmetic", "powers", "roots", "percent", "fractions", "bodmas", "missing"];

  const DIFFICULTIES = {
    easy: {
      label: "Easy",
      basePoints: 10,
      desc: "Small numbers, whole-number division, no negative answers.",
      add: [1, 20],
      sub: [2, 25],
      mul: [2, 9],
      div: [2, 9, 2, 9],
      allowNegative: false
    },
    medium: {
      label: "Medium",
      basePoints: 20,
      desc: "Two-digit +, − (negatives possible), × and ÷ up to 15.",
      add: [10, 99],
      sub: [10, 99],
      mul: [3, 15, 2, 12],
      div: [2, 12, 2, 15],
      allowNegative: true
    },
    hard: {
      label: "Hard",
      basePoints: 35,
      desc: "Larger mental arithmetic, negatives, × and ÷ up to 25.",
      add: [25, 250],
      sub: [20, 250],
      mul: [6, 25, 4, 19],
      div: [4, 19, 4, 25],
      allowNegative: true
    },
    expert: {
      label: "Expert",
      basePoints: 50,
      desc: "3-digit +, − (negatives possible), and tough × / ÷.",
      add: [100, 999],
      sub: [100, 999],
      mul: [12, 49, 11, 29],
      div: [6, 29, 11, 49],
      allowNegative: true
    }
  };

  const ADVENTURE_TIERS = [
    {
      maxLevel: 5,
      diff: "easy",
      timeSec: 10,
      topics: ["arithmetic"],
      ops: ["+", "−"],
      add: [1, 20],
      sub: [1, 20],
      allowNegative: false
    },
    {
      maxLevel: 10,
      diff: "medium",
      timeSec: 9,
      topics: ["arithmetic"],
      ops: ["+", "−", "×"],
      add: [1, 100],
      sub: [1, 100],
      mul: [2, 5, 2, 10],
      allowNegative: true
    },
    {
      maxLevel: 15,
      diff: "medium",
      timeSec: 8,
      topics: ["arithmetic"],
      ops: ["×", "÷"],
      mul: [2, 12, 2, 12],
      div: [2, 12, 2, 12],
      allowNegative: false
    },
    {
      maxLevel: 20,
      diff: "hard",
      timeSec: 10,
      topics: ["arithmetic", "powers", "roots", "missing"],
      ops: ["×"],
      mul: [10, 99, 2, 9],
      powersMode: "squares",
      rootsMode: "squares",
      allowNegative: true
    },
    {
      maxLevel: 25,
      diff: "hard",
      timeSec: 12,
      topics: ["percent", "fractions", "powers"],
      powersMode: "cubes",
      allowNegative: true
    },
    {
      maxLevel: 30,
      diff: "expert",
      timeSec: 14,
      topics: ["bodmas", ...ALL_TOPICS],
      allowNegative: true
    }
  ];

  const ADVENTURE_LEVELS = Array.from({ length: 30 }, (_, i) => {
    const level = i + 1;
    const tier = ADVENTURE_TIERS.find((t) => level <= t.maxLevel) || ADVENTURE_TIERS[ADVENTURE_TIERS.length - 1];
    const isBoss = level % 5 === 0;
    return {
      level,
      diff: tier.diff,
      timeSec: tier.timeSec,
      questions: isBoss ? 8 : 10,
      isBoss,
      topics: tier.topics,
      ops: tier.ops || ["+", "−", "×", "÷"],
      add: tier.add || DIFFICULTIES[tier.diff].add,
      sub: tier.sub || DIFFICULTIES[tier.diff].sub,
      mul: tier.mul || DIFFICULTIES[tier.diff].mul,
      div: tier.div || DIFFICULTIES[tier.diff].div,
      allowNegative: tier.allowNegative,
      powersMode: tier.powersMode || "both",
      rootsMode: tier.rootsMode || "both"
    };
  });

  const QUESTION_SECONDS = 5;

  const BUBBLE_CONFIG = {
    easy: { count: 4, speed: 34 },
    medium: { count: 5, speed: 46 },
    hard: { count: 6, speed: 58 },
    expert: { count: 6, speed: 72 }
  };

  const BUBBLE_STYLES = [
    { id: "classic", name: "Tan & Caramel", cost: 0 },
    { id: "espresso", name: "Espresso", cost: 40 },
    { id: "honey", name: "Golden Honey", cost: 60 },
    { id: "sage", name: "Olive Sage", cost: 80 }
  ];

  const AVATARS = [
    { id: "owl", icon: "🦉", name: "Wise Owl", cost: 0 },
    { id: "fox", icon: "🦊", name: "Swift Fox", cost: 30 },
    { id: "lion", icon: "🦁", name: "Bold Lion", cost: 50 },
    { id: "dragon", icon: "🐉", name: "Math Dragon", cost: 100 }
  ];

  const WEEKLY_MISSIONS = [
    { id: "m_sessions", title: "Sprint Regular", desc: "Play 5 rounds", field: "sessions", target: 5, reward: 30 },
    { id: "m_correct", title: "Sharp Mind", desc: "Answer 50 correctly", field: "correct", target: 50, reward: 40 },
    { id: "m_streak", title: "Streak Master", desc: "Reach a 10-streak", field: "bestStreak", target: 10, reward: 50 }
  ];

  const screens = {
    home: document.getElementById("screen-home"),
    game: document.getElementById("screen-game"),
    results: document.getElementById("screen-results"),
    adventure: document.getElementById("screen-adventure"),
    dashboard: document.getElementById("screen-dashboard")
  };

  const el = {
    homeDayStreak: document.getElementById("home-day-streak"),
    homeModeName: document.getElementById("home-mode-name"),
    btnPickMode: document.getElementById("btn-pick-mode"),
    modeModal: document.getElementById("mode-modal"),
    btnCloseMode: document.getElementById("btn-close-mode"),
    btnPickTopics: document.getElementById("btn-pick-topics"),
    homeTopicsSummary: document.getElementById("home-topics-summary"),
    topicModal: document.getElementById("topic-modal"),
    btnCloseTopic: document.getElementById("btn-close-topic"),
    btnDoneTopic: document.getElementById("btn-done-topic"),
    dailyGoalText: document.getElementById("daily-goal-text"),
    dailyGoalBar: document.getElementById("daily-goal-bar"),
    btnEditGoal: document.getElementById("btn-edit-goal"),
    goalModal: document.getElementById("goal-modal"),
    btnCloseGoal: document.getElementById("btn-close-goal"),
    inputGoalQ: document.getElementById("input-goal-q"),
    inputGoalAcc: document.getElementById("input-goal-acc"),
    btnSaveGoal: document.getElementById("btn-save-goal"),
    modePills: document.getElementById("mode-pills"),
    dailyPillSub: document.getElementById("daily-pill-sub"),
    weakPillSub: document.getElementById("weak-pill-sub"),
    advPillSub: document.getElementById("adv-pill-sub"),
    btnAdvHome: document.getElementById("btn-adv-home"),
    advTotalStars: document.getElementById("adv-total-stars"),
    advGrid: document.getElementById("adv-grid"),
    difficultyGroup: document.getElementById("difficulty-group"),
    btnPlacement: document.getElementById("btn-placement"),
    difficultyPills: document.getElementById("difficulty-pills"),
    topicPills: document.getElementById("topic-pills"),
    practiceTimerGroup: document.getElementById("practice-timer-group"),
    btnPracticeTimer: document.getElementById("btn-practice-timer"),
    homeDiffDesc: document.getElementById("home-diff-desc"),
    btnStart: document.getElementById("btn-start"),
    btnOpenDash: document.getElementById("btn-open-dash"),
    btnTutorial: document.getElementById("btn-tutorial"),
    btnShop: document.getElementById("btn-shop"),
    homeAvatar: document.getElementById("home-avatar"),
    homeCoins: document.getElementById("home-coins"),
    shopModal: document.getElementById("shop-modal"),
    btnCloseShop: document.getElementById("btn-close-shop"),
    shopCoins: document.getElementById("shop-coins"),
    shopStyles: document.getElementById("shop-styles"),
    shopAvatars: document.getElementById("shop-avatars"),
    onboardingModal: document.getElementById("onboarding-modal"),
    btnOnboardSkip: document.getElementById("btn-onboard-skip"),
    btnOnboardNext: document.getElementById("btn-onboard-next"),
    onboardDots: document.getElementById("onboard-dots"),
    onboardIcon: document.getElementById("onboard-icon"),
    onboardTitle: document.getElementById("onboard-title"),
    onboardDesc: document.getElementById("onboard-desc"),
    btnSettings: document.getElementById("btn-settings"),
    settingsModal: document.getElementById("settings-modal"),
    btnCloseSettings: document.getElementById("btn-close-settings"),
    toggleSound: document.getElementById("toggle-sound"),
    toggleTheme: document.getElementById("toggle-theme"),
    toggleLargeText: document.getElementById("toggle-large-text"),
    toggleRelaxedTimer: document.getElementById("toggle-relaxed-timer"),
    toggleReducedMotion: document.getElementById("toggle-reduced-motion"),
    backupStatus: document.getElementById("backup-status"),
    btnExportBackup: document.getElementById("btn-export-backup"),
    btnImportBackup: document.getElementById("btn-import-backup"),
    inputImportBackup: document.getElementById("input-import-backup"),
    placementModal: document.getElementById("placement-modal"),
    btnClosePlacement: document.getElementById("btn-close-placement"),
    btnApplyPlacement: document.getElementById("btn-apply-placement"),
    placementResultTitle: document.getElementById("placement-result-title"),
    placementResultDesc: document.getElementById("placement-result-desc"),
    btnQuit: document.getElementById("btn-quit"),
    btnPause: document.getElementById("btn-pause"),
    btnRestart: document.getElementById("btn-restart"),
    pauseOverlay: document.getElementById("pause-overlay"),
    btnResume: document.getElementById("btn-resume"),
    btnPauseRestart: document.getElementById("btn-pause-restart"),
    btnPauseQuit: document.getElementById("btn-pause-quit"),
    duelHandoffOverlay: document.getElementById("duel-handoff-overlay"),
    duelP1Summary: document.getElementById("duel-p1-summary"),
    btnDuelP2: document.getElementById("btn-duel-p2"),
    btnDuelQuit: document.getElementById("btn-duel-quit"),
    hudDiff: document.getElementById("hud-diff"),
    hudScorePill: document.getElementById("hud-score-pill"),
    hudScore: document.getElementById("hud-score"),
    hudStreakPill: document.getElementById("hud-streak-pill"),
    hudStreak: document.getElementById("hud-streak"),
    timerBarBg: document.getElementById("timer-bar-bg"),
    timerBar: document.getElementById("timer-bar"),
    timerText: document.getElementById("timer-text"),
    hudQProgress: document.getElementById("hud-q-progress"),
    btnSkipPlacement: document.getElementById("btn-skip-placement"),
    btnFinishPractice: document.getElementById("btn-finish-practice"),
    bubbleLives: document.getElementById("bubble-lives"),
    ghostRaceBar: document.getElementById("ghost-race-bar"),
    ghostYouText: document.getElementById("ghost-you-text"),
    ghostDiffText: document.getElementById("ghost-diff-text"),
    bossBarWrap: document.getElementById("boss-bar-wrap"),
    bossHpText: document.getElementById("boss-hp-text"),
    bossHpFill: document.getElementById("boss-hp-fill"),
    bubbleArena: document.getElementById("bubble-arena"),
    bubbleReviewBadge: document.getElementById("bubble-review-badge"),
    bubbleQuestionText: document.getElementById("bubble-question-text"),
    bubbleFeedback: document.getElementById("bubble-feedback"),
    bubbleExplain: document.getElementById("bubble-explain"),
    btnNextQuestion: document.getElementById("btn-next-question"),
    bubbleField: document.getElementById("bubble-field"),
    powerupBar: document.getElementById("powerup-bar"),
    puFreeze: document.getElementById("pu-freeze"),
    puFreezeCnt: document.getElementById("pu-freeze-cnt"),
    puFifty: document.getElementById("pu-fifty"),
    puFiftyCnt: document.getElementById("pu-fifty-cnt"),
    puSecond: document.getElementById("pu-second"),
    puSecondCnt: document.getElementById("pu-second-cnt"),
    resModeTag: document.getElementById("res-mode-tag"),
    resScoreLabel: document.getElementById("res-score-label"),
    resScore: document.getElementById("res-score"),
    resPbBadge: document.getElementById("res-pb-badge"),
    resDuelCard: document.getElementById("res-duel-card"),
    resDuelWinner: document.getElementById("res-duel-winner"),
    resDuelP1: document.getElementById("res-duel-p1"),
    resDuelP1Acc: document.getElementById("res-duel-p1-acc"),
    resDuelP2: document.getElementById("res-duel-p2"),
    resDuelP2Acc: document.getElementById("res-duel-p2-acc"),
    resAccuracy: document.getElementById("res-accuracy"),
    resSpeed: document.getElementById("res-speed"),
    resBest: document.getElementById("res-best"),
    resCorrect: document.getElementById("res-correct"),
    resWrong: document.getElementById("res-wrong"),
    resTimeout: document.getElementById("res-timeout"),
    resReviewCard: document.getElementById("res-review-card"),
    resReviewCount: document.getElementById("res-review-count"),
    resReviewList: document.getElementById("res-review-list"),
    btnNextLevel: document.getElementById("btn-next-level"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnAdvMap: document.getElementById("btn-adv-map"),
    btnResDash: document.getElementById("btn-res-dash"),
    btnHome: document.getElementById("btn-home"),
    advCompleteModal: document.getElementById("adv-complete-modal"),
    btnCloseAdvComplete: document.getElementById("btn-close-adv-complete"),
    btnAdvCompleteMap: document.getElementById("btn-adv-complete-map"),
    advCompleteDesc: document.getElementById("adv-complete-desc"),
    btnDashHome: document.getElementById("btn-dash-home"),
    dashStreak: document.getElementById("dash-streak"),
    dashSessions: document.getElementById("dash-sessions"),
    dashBest: document.getElementById("dash-best"),
    dashWeekLabel: document.getElementById("dash-week-label"),
    dashMissions: document.getElementById("dash-missions"),
    dashBests: document.getElementById("dash-bests"),
    dashChart: document.getElementById("dash-chart"),
    dashTrendSub: document.getElementById("dash-trend-sub"),
    dashHeatmap: document.getElementById("dash-heatmap"),
    dashBadges: document.getElementById("dash-badges"),
    dashBadgeCount: document.getElementById("dash-badge-count"),
    dashMistakes: document.getElementById("dash-mistakes"),
    btnClearMistakes: document.getElementById("btn-clear-mistakes")
  };

  const state = {
    currentScreen: "home",
    mode: "speed",
    difficulty: "easy",
    adaptiveDiff: "easy",
    practiceTimer: false,
    topics: ["arithmetic"],
    rawPoints: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    quickCorrectStreak: 0,
    wrongStreak: 0,
    correctCount: 0,
    wrongCount: 0,
    timeoutCount: 0,
    attemptCount: 0,
    lives: SURVIVAL_LIVES,
    totalResponseMs: 0,
    questionStartTime: 0,
    questionTimeAllowed: 10,
    questionTimeLeft: 10,
    questionEndTime: 0,
    sprintTimeLeft: SPRINT_DURATION,
    sprintEndTime: 0,
    paused: false,
    pausedSprintRemainingMs: 0,
    pausedQuestionRemainingMs: 0,
    pausedQuestionElapsedMs: 0,
    timerId: null,
    nextTimerId: null,
    rng: Math.random,
    settings: { sound: true, theme: "light", largeText: false, relaxedTimer: false, reducedMotion: false },
    audioCtx: null,
    reviewQueue: [],
    weakSessionQueue: [],
    onboardStep: 0,
    duelTurn: 1,
    duelSeed: "",
    duelP1Result: null,
    adventureLevel: 1,
    testUnlockAll: typeof location !== "undefined" && location.search.includes("test=unlock"),
    advHeaderTaps: 0,
    isPlacement: false,
    isBossRound: false,
    bossHp: 0,
    bossMaxHp: 0,
    freezeUntil: 0,
    secondChanceActive: false,
    usedPowerupThisRun: false,
    ghostTargetRun: null,
    sessionScoreLog: [],
    fieldW: 320,
    fieldH: 360,
    bubbles: [],
    bubbleRafId: null,
    bubbleLastTime: 0,
    bubbleLocked: false,
    sessionTopicStats: {},
    sessionMistakes: [],
    currentQuestion: null,
    lastQuestionKey: null,
    awaitingNext: false
  };

  // ---------- Settings & Offline Web Audio ----------
  function loadSettings() {
    const prefersReduced = Boolean(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          state.settings = {
            sound: parsed.sound !== false,
            theme: parsed.theme === "dark" ? "dark" : "light",
            largeText: Boolean(parsed.largeText),
            relaxedTimer: Boolean(parsed.relaxedTimer),
            reducedMotion: typeof parsed.reducedMotion === "boolean" ? parsed.reducedMotion : prefersReduced
          };
        }
      } else {
        state.settings.reducedMotion = prefersReduced;
      }
    } catch {
      state.settings.reducedMotion = prefersReduced;
    }
    applySettings();
  }

  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
    } catch {
      // Ignore storage errors
    }
  }

  function applySettings() {
    const root = document.documentElement;
    root.setAttribute("data-theme", state.settings.theme);
    root.setAttribute("data-large-text", String(state.settings.largeText));
    root.setAttribute("data-reduced-motion", String(Boolean(state.settings.reducedMotion)));
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", state.settings.theme === "dark" ? "#2A1B10" : "#F5EBDD");
    }
    el.toggleSound.textContent = state.settings.sound ? "ON" : "OFF";
    el.toggleSound.classList.toggle("on", state.settings.sound);
    el.toggleTheme.textContent = state.settings.theme === "dark" ? "DARK" : "LIGHT";
    el.toggleTheme.classList.toggle("on", state.settings.theme === "dark");
    el.toggleLargeText.textContent = state.settings.largeText ? "ON" : "OFF";
    el.toggleLargeText.classList.toggle("on", state.settings.largeText);
    el.toggleRelaxedTimer.textContent = state.settings.relaxedTimer ? "ON" : "OFF";
    el.toggleRelaxedTimer.classList.toggle("on", state.settings.relaxedTimer);
    el.toggleReducedMotion.textContent = state.settings.reducedMotion ? "ON" : "OFF";
    el.toggleReducedMotion.classList.toggle("on", state.settings.reducedMotion);
  }

  function playSound(type) {
    if (!state.settings.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!state.audioCtx) {
        state.audioCtx = new AudioCtx();
      }
      if (state.audioCtx.state === "suspended") {
        state.audioCtx.resume();
      }
      const ctx = state.audioCtx;
      const now = ctx.currentTime;

      const tone = (freq, dur, wave = "sine", vol = 0.08, delay = 0) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(vol, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur);
      };

      if (type === "tap") {
        tone(520, 0.04, "triangle", 0.035);
      } else if (type === "correct") {
        tone(587.33, 0.09, "sine", 0.08, 0);
        tone(880, 0.14, "sine", 0.09, 0.06);
      } else if (type === "wrong") {
        tone(220, 0.16, "sawtooth", 0.06, 0);
        tone(165, 0.2, "sawtooth", 0.05, 0.08);
      } else if (type === "combo3") {
        tone(587.33, 0.08, "sine", 0.08, 0);
        tone(739.99, 0.09, "sine", 0.08, 0.05);
        tone(880, 0.14, "sine", 0.09, 0.1);
      } else if (type === "combo5") {
        tone(523.25, 0.08, "triangle", 0.09, 0);
        tone(659.25, 0.08, "triangle", 0.09, 0.05);
        tone(783.99, 0.1, "triangle", 0.09, 0.1);
        tone(1046.5, 0.16, "sine", 0.1, 0.15);
      } else if (type === "combo10") {
        tone(523.25, 0.07, "triangle", 0.09, 0);
        tone(659.25, 0.07, "triangle", 0.09, 0.04);
        tone(783.99, 0.07, "triangle", 0.09, 0.08);
        tone(1046.5, 0.1, "sine", 0.1, 0.12);
        tone(1318.5, 0.2, "sine", 0.11, 0.17);
      } else if (type === "finish") {
        tone(523.25, 0.1, "sine", 0.08, 0);
        tone(659.25, 0.1, "sine", 0.08, 0.08);
        tone(783.99, 0.18, "sine", 0.09, 0.16);
      }
    } catch {
      // Ignore audio errors
    }
  }

  // ---------- Storage & Date Seed Helpers ----------
  function getTodayKey(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getWeekKey() {
    const d = new Date();
    const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    utc.setUTCDate(utc.getUTCDate() + 4 - (utc.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
    return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }

  function createDefaultProgress() {
    return {
      bestScore: 0,
      lastAccuracy: null,
      dailyDate: null,
      dailyScore: null,
      dailyGoal: { targetQuestions: 20, targetAccuracy: 80 },
      dailyProgress: { date: null, questions: 0, correct: 0 },
      dailyStreak: { count: 0, lastPlayDate: null },
      bestByMode: { speed: 0, practice: 0, accuracy: 0, survival: 0, bubble: 0, daily: 0, weak: 0, duel: 0, adventure: 0 },
      relaxedBestByMode: { speed: 0, practice: 0, accuracy: 0, survival: 0, bubble: 0, daily: 0, weak: 0, duel: 0, adventure: 0 },
      personalBests: {},
      ghostRuns: {},
      adventure: { unlockedLevel: 1, stars: {} },
      powerups: { freeze: 1, fifty: 1, second: 1 },
      coins: 0,
      unlockedStyles: ["classic"],
      equippedStyle: "classic",
      unlockedAvatars: ["owl"],
      equippedAvatar: "owl",
      weekly: { weekKey: null, sessions: 0, correct: 0, bestStreak: 0, claimed: [] },
      weakFacts: [],
      history: [],
      topicStats: {},
      mistakes: [],
      badges: []
    };
  }

  function sanitizeProgress(parsed) {
    const def = createDefaultProgress();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return def;
    }
    const num = (v, fallback = 0) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : fallback);
    const obj = (v, fallback) => (v && typeof v === "object" && !Array.isArray(v) ? { ...fallback, ...v } : { ...fallback });
    return {
      ...def,
      bestScore: num(parsed.bestScore, 0),
      lastAccuracy: typeof parsed.lastAccuracy === "number" && Number.isFinite(parsed.lastAccuracy) ? parsed.lastAccuracy : null,
      dailyDate: typeof parsed.dailyDate === "string" ? parsed.dailyDate : null,
      dailyScore: typeof parsed.dailyScore === "number" && Number.isFinite(parsed.dailyScore) ? parsed.dailyScore : null,
      dailyGoal: {
        targetQuestions: Math.max(5, Math.min(200, num(parsed.dailyGoal?.targetQuestions, 20))),
        targetAccuracy: Math.max(50, Math.min(100, num(parsed.dailyGoal?.targetAccuracy, 80)))
      },
      dailyProgress: obj(parsed.dailyProgress, def.dailyProgress),
      dailyStreak: obj(parsed.dailyStreak, def.dailyStreak),
      bestByMode: obj(parsed.bestByMode, def.bestByMode),
      relaxedBestByMode: obj(parsed.relaxedBestByMode, def.relaxedBestByMode),
      personalBests: obj(parsed.personalBests, {}),
      ghostRuns: obj(parsed.ghostRuns, {}),
      adventure: {
        unlockedLevel: Math.max(1, Math.min(30, num(parsed.adventure?.unlockedLevel, 1))),
        stars: obj(parsed.adventure?.stars, {})
      },
      powerups: obj(parsed.powerups, def.powerups),
      coins: num(parsed.coins, 0),
      unlockedStyles: Array.isArray(parsed.unlockedStyles) && parsed.unlockedStyles.length ? parsed.unlockedStyles : ["classic"],
      equippedStyle: typeof parsed.equippedStyle === "string" ? parsed.equippedStyle : "classic",
      unlockedAvatars: Array.isArray(parsed.unlockedAvatars) && parsed.unlockedAvatars.length ? parsed.unlockedAvatars : ["owl"],
      equippedAvatar: typeof parsed.equippedAvatar === "string" ? parsed.equippedAvatar : "owl",
      weekly: obj(parsed.weekly, def.weekly),
      weakFacts: Array.isArray(parsed.weakFacts) ? parsed.weakFacts.filter((x) => x && typeof x.text === "string" && Number.isInteger(x.answer)) : [],
      history: Array.isArray(parsed.history) ? parsed.history.filter((x) => x && typeof x.accuracy === "number") : [],
      topicStats: obj(parsed.topicStats, {}),
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.filter((x) => x && typeof x.text === "string") : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : []
    };
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultProgress();
      return sanitizeProgress(JSON.parse(raw));
    } catch {
      return createDefaultProgress();
    }
  }

  function writeProgress(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors in restricted/offline modes
    }
  }

  function getPersonalBestKey() {
    const level = MODES[state.mode].usesDifficulty ? state.difficulty : "auto";
    const topicsKey = state.mode === "daily" ? "daily" : [...state.topics].sort().join(",");
    const relaxedTag = state.settings.relaxedTimer ? "|relaxed" : "";
    return `${state.mode}|${level}|${topicsKey}${relaxedTag}`;
  }

  function saveStats(score, accuracy, avgMs) {
    const data = loadStats();
    const today = getTodayKey(0);
    const yesterday = getTodayKey(-1);

    let isNewPb = false;
    let contextBest = 0;

    if (score !== null && !state.usedPowerupThisRun) {
      if (state.settings.relaxedTimer) {
        data.relaxedBestByMode[state.mode] = Math.max(data.relaxedBestByMode[state.mode] || 0, score);
      } else {
        data.bestScore = Math.max(data.bestScore || 0, score);
        data.bestByMode[state.mode] = Math.max(data.bestByMode[state.mode] || 0, score);
      }

      const pbKey = getPersonalBestKey();
      const prevBest = data.personalBests[pbKey] ?? null;
      if (state.attemptCount > 0 && (prevBest === null || score > prevBest)) {
        data.personalBests[pbKey] = score;
        if (state.sessionScoreLog.length > 0) {
          data.ghostRuns[pbKey] = [...state.sessionScoreLog];
        }
        isNewPb = true;
        contextBest = score;
      } else {
        contextBest = prevBest ?? score;
      }

      if (state.mode === "daily") {
        data.dailyScore = Math.max(data.dailyDate === today ? (data.dailyScore || 0) : 0, score);
        data.dailyDate = today;
      }
    }

    data.lastAccuracy = accuracy;

    if (state.attemptCount > 0) {
      if (data.dailyProgress.date !== today) {
        data.dailyProgress = { date: today, questions: 0, correct: 0 };
      }
      data.dailyProgress.questions += state.attemptCount;
      data.dailyProgress.correct += state.correctCount;

      if (data.dailyStreak.lastPlayDate === today) {
        // already counted today
      } else if (data.dailyStreak.lastPlayDate === yesterday) {
        data.dailyStreak.count += 1;
        data.dailyStreak.lastPlayDate = today;
      } else {
        data.dailyStreak.count = 1;
        data.dailyStreak.lastPlayDate = today;
      }

      data.history.push({
        date: today,
        mode: state.mode,
        score: score ?? 0,
        accuracy,
        avgMs
      });
      if (data.history.length > 30) {
        data.history = data.history.slice(-30);
      }
    }

    // Merge session topic stats
    Object.entries(state.sessionTopicStats).forEach(([topic, s]) => {
      const cur = data.topicStats[topic] || { correct: 0, total: 0 };
      data.topicStats[topic] = {
        correct: cur.correct + s.correct,
        total: cur.total + s.total
      };
    });

    // Prepend session mistakes (keep newest 25)
    if (state.sessionMistakes.length > 0) {
      data.mistakes = [...state.sessionMistakes.reverse(), ...data.mistakes].slice(0, 25);
    }

    // Award coins for playing (no real-money purchases)
    if (state.attemptCount > 0) {
      data.coins = (data.coins || 0) + state.correctCount * 2 + 5;

      // Update Weekly Missions
      const wk = getWeekKey();
      if (data.weekly.weekKey !== wk) {
        data.weekly = { weekKey: wk, sessions: 0, correct: 0, bestStreak: 0, claimed: [] };
      }
      data.weekly.sessions += 1;
      data.weekly.correct += state.correctCount;
      data.weekly.bestStreak = Math.max(data.weekly.bestStreak || 0, state.bestStreak);
    }

    // Evaluate badges
    const unlocked = new Set(data.badges);
    if (state.attemptCount > 0) unlocked.add("first_sprint");
    if (accuracy === 100 && state.attemptCount >= 5) unlocked.add("perfect_run");
    if (state.bestStreak >= 10) unlocked.add("streak_10");
    if (state.attemptCount >= 5 && avgMs > 0 && avgMs < 2000) unlocked.add("speed_demon");
    if (score !== null && score >= 300) unlocked.add("century_club");
    if (state.mode === "survival" && state.correctCount >= 15) unlocked.add("survivor");
    if (data.dailyStreak.count >= 3) unlocked.add("daily_3");
    if (ALL_TOPICS.every((t) => (data.topicStats[t]?.total || 0) > 0)) unlocked.add("all_rounder");
    data.badges = Array.from(unlocked);

    writeProgress(data);
    return { isNewPb, contextBest };
  }

  function renderHomeStats() {
    const stats = loadStats();
    el.homeDayStreak.textContent = `${stats.dailyStreak?.count || 0}🔥`;
    const today = getTodayKey();
    if (stats.dailyDate === today && stats.dailyScore !== null) {
      el.dailyPillSub.textContent = `Done today · Best ${stats.dailyScore}`;
    } else {
      el.dailyPillSub.textContent = `10 questions · ${today}`;
    }
    const wfCount = stats.weakFacts.length;
    el.weakPillSub.textContent = wfCount === 0
      ? "No weak facts yet"
      : `${wfCount} fact${wfCount === 1 ? "" : "s"} to master`;

    const totalAdvStars = Object.values(stats.adventure?.stars || {}).reduce((s, v) => s + v, 0);
    el.advPillSub.textContent = `30 levels · ${totalAdvStars} / 90 ★`;

    el.homeCoins.textContent = stats.coins || 0;
    const eqAvatar = AVATARS.find((a) => a.id === stats.equippedAvatar) || AVATARS[0];
    el.homeAvatar.textContent = eqAvatar.icon;

    const goalQ = stats.dailyGoal?.targetQuestions || 20;
    const goalAcc = stats.dailyGoal?.targetAccuracy || 80;
    const prog = stats.dailyProgress?.date === today ? stats.dailyProgress : { questions: 0, correct: 0 };
    const todayAcc = prog.questions > 0 ? Math.round((prog.correct / prog.questions) * 100) : 0;
    const pct = Math.min(100, Math.round((prog.questions / goalQ) * 100));
    const met = prog.questions >= goalQ && todayAcc >= goalAcc;
    el.dailyGoalText.textContent = met
      ? `✓ ${prog.questions}/${goalQ} Q · ${todayAcc}% (Goal Met!)`
      : `${prog.questions}/${goalQ} Q · ${prog.questions > 0 ? `${todayAcc}%` : "—"} (Target ${goalAcc}%)`;
    el.dailyGoalBar.style.width = `${pct}%`;
  }

  function renderTrendChart(history) {
    const recent = history.slice(-12);
    if (recent.length < 2) {
      el.dashChart.innerHTML = `<div class="chart-empty">Complete at least 2 sessions to see your accuracy trend.</div>`;
      return;
    }
    const w = 300;
    const h = 90;
    const padX = 12;
    const padY = 12;
    const stepX = (w - padX * 2) / (recent.length - 1);

    const pts = recent.map((item, idx) => {
      const x = padX + idx * stepX;
      const y = padY + ((100 - item.accuracy) / 100) * (h - padY * 2);
      return { x, y, acc: item.accuracy };
    });

    const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const circles = pts
      .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="var(--accent)" />`)
      .join("");

    el.dashChart.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-label="Accuracy trend chart">
        <line x1="${padX}" y1="${padY}" x2="${w - padX}" y2="${padY}" stroke="var(--border)" stroke-dasharray="3 3" />
        <line x1="${padX}" y1="${h / 2}" x2="${w - padX}" y2="${h / 2}" stroke="var(--border)" stroke-dasharray="3 3" />
        <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="var(--border)" stroke-dasharray="3 3" />
        <polyline fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />
        ${circles}
      </svg>
    `;
  }

  function renderDashboard() {
    const data = loadStats();
    el.dashStreak.textContent = `${data.dailyStreak.count || 0}🔥`;
    el.dashSessions.textContent = data.history.length;
    el.dashBest.textContent = data.bestScore || 0;

    // Weekly Missions
    const wk = getWeekKey();
    const weekly = data.weekly?.weekKey === wk
      ? data.weekly
      : { weekKey: wk, sessions: 0, correct: 0, bestStreak: 0, claimed: [] };
    el.dashWeekLabel.textContent = wk;
    el.dashMissions.innerHTML = WEEKLY_MISSIONS.map((m) => {
      const val = Math.min(m.target, weekly[m.field] || 0);
      const done = val >= m.target;
      const claimed = (weekly.claimed || []).includes(m.id);
      const pct = Math.round((val / m.target) * 100);
      const btnLabel = claimed ? "✓ Claimed" : done ? `Claim +${m.reward} 🪙` : `${val} / ${m.target}`;
      return `
        <div class="mission-item">
          <div class="mission-top">
            <span>${m.title} <span style="color:var(--text-muted);font-weight:600;">(${m.desc})</span></span>
            <button class="mission-claim-btn" type="button" data-claim-mission="${m.id}" ${!done || claimed ? "disabled" : ""}>${btnLabel}</button>
          </div>
          <div class="timer-bar-bg">
            <div class="timer-bar-fill" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    }).join("");

    // Personal Bests (standard + relaxed if any)
    const hasRelaxed = Object.values(data.relaxedBestByMode || {}).some((v) => v > 0);
    el.dashBests.innerHTML = Object.entries(MODES)
      .map(([key, cfg]) => {
        const std = data.bestByMode[key] || 0;
        const rel = data.relaxedBestByMode?.[key] || 0;
        const relSub = hasRelaxed && rel > 0 ? `<div class="b-label" style="margin-top:2px;">Relaxed: ${rel}</div>` : "";
        return `
          <div class="best-item">
            <div class="b-label">${cfg.label}</div>
            <div class="b-val">${std}</div>
            ${relSub}
          </div>
        `;
      })
      .join("");

    // Trend Chart
    renderTrendChart(data.history);

    // Weak-Area Heatmap
    el.dashHeatmap.innerHTML = ALL_TOPICS.map((topic) => {
      const s = data.topicStats[topic] || { correct: 0, total: 0 };
      const acc = s.total > 0 ? Math.round((s.correct / s.total) * 100) : null;
      let cls = "";
      if (acc !== null) {
        cls = acc >= 85 ? "good" : acc >= 65 ? "mid" : "weak";
      }
      return `
        <div class="heat-cell ${cls}">
          <div class="heat-name">${TOPIC_LABELS[topic]}</div>
          <div class="heat-meta">
            <div class="heat-acc">${acc !== null ? `${acc}%` : "—"}</div>
            <div class="heat-cnt">${s.correct}/${s.total}</div>
          </div>
        </div>
      `;
    }).join("");

    // Badges
    const unlocked = new Set(data.badges);
    el.dashBadgeCount.textContent = `${unlocked.size} / ${BADGE_DEFS.length}`;
    el.dashBadges.innerHTML = BADGE_DEFS.map((b) => `
      <div class="badge-item ${unlocked.has(b.id) ? "unlocked" : ""}">
        <div class="badge-icon">${b.icon}</div>
        <div class="badge-info">
          <div class="badge-name">${b.name}</div>
          <div class="badge-desc">${b.desc}</div>
        </div>
      </div>
    `).join("");

    // Mistake Review
    if (data.mistakes.length === 0) {
      el.dashMistakes.innerHTML = `<div class="chart-empty">No recent mistakes logged. Great work!</div>`;
    } else {
      el.dashMistakes.innerHTML = data.mistakes
        .slice(0, 12)
        .map((m) => `
          <div class="mistake-item">
            <div class="mistake-top">
              <span>${m.text}</span>
              <span class="mistake-ans">You: ${m.userAnswer} → <strong>${m.answer}</strong></span>
            </div>
            <div class="mistake-explain">${m.explain}</div>
          </div>
        `)
        .join("");
    }
  }

  function createSeededRng(seedStr) {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i += 1) {
      h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    let a = h >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function updateHomeSelectionUI() {
    const modeCfg = MODES[state.mode];
    const modeIcons = {
      speed: "⚡", practice: "📘", accuracy: "🎯", survival: "❤️",
      bubble: "🫧", daily: "📅", weak: "🧠", duel: "⚔️", adventure: "🗺️"
    };
    el.homeModeName.textContent = `${modeIcons[state.mode] || ""} ${modeCfg.label}`;
    el.difficultyGroup.classList.toggle("hidden", !modeCfg.usesDifficulty);
    el.btnPickTopics.style.display = (state.mode === "adventure" || state.mode === "weak") ? "none" : "";
    el.practiceTimerGroup.classList.toggle("hidden", state.mode !== "practice");
    el.btnPracticeTimer.textContent = state.practiceTimer ? "ON" : "OFF";
    el.btnPracticeTimer.classList.toggle("on", state.practiceTimer);
    el.btnStart.textContent = modeCfg.cta;

    if (state.topics.length === ALL_TOPICS.length) {
      el.homeTopicsSummary.textContent = "All 7 topics";
    } else {
      el.homeTopicsSummary.textContent = state.topics.map((t) => TOPIC_LABELS[t] || t).join(", ");
    }

    if (modeCfg.usesDifficulty && state.mode !== "speed") {
      el.homeDiffDesc.textContent = `${modeCfg.desc} (${DIFFICULTIES[state.difficulty].label})`;
    } else {
      el.homeDiffDesc.textContent = modeCfg.desc;
    }
  }

  // ---------- Screen Navigation ----------
  function showScreen(name) {
    if (!screens[name]) return;
    Object.entries(screens).forEach(([key, node]) => {
      node.classList.toggle("active", key === name);
    });
    state.currentScreen = name;
    if (name === "home") {
      renderHomeStats();
    } else if (name === "adventure") {
      renderAdventureMap();
    } else if (name === "dashboard") {
      renderDashboard();
    }
  }

  // ---------- Question Generation ----------
  function randInt(min, max) {
    return Math.floor(state.rng() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[randInt(0, arr.length - 1)];
  }

  function gcd(x, y) {
    let a = Math.abs(x);
    let b = Math.abs(y);
    while (b !== 0) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function renderAdventureMap() {
    const data = loadStats();
    const unlocked = state.testUnlockAll ? 30 : (data.adventure?.unlockedLevel || 1);
    const starsMap = data.adventure?.stars || {};
    const totalStars = Object.values(starsMap).reduce((s, v) => s + v, 0);
    el.advTotalStars.textContent = state.testUnlockAll
      ? `${totalStars} / 90 ★ (TEST)`
      : `${totalStars} / 90 ★`;

    el.advGrid.innerHTML = ADVENTURE_LEVELS.map((lvl) => {
      const isLocked = lvl.level > unlocked;
      const earned = starsMap[lvl.level] || 0;
      const starStr = "★".repeat(earned) + "☆".repeat(3 - earned);
      return `
        <button class="adv-node ${isLocked ? "locked" : ""} ${lvl.isBoss ? "boss" : ""}" type="button" data-adv-level="${lvl.level}" ${isLocked ? "disabled" : ""}>
          <span class="adv-node-num">${lvl.isBoss ? "👑 " : ""}${lvl.level}</span>
          <span class="adv-node-meta">${lvl.isBoss ? "Boss · 8HP" : `${lvl.questions}Q`} · ${lvl.timeSec}s</span>
          <span class="adv-node-stars">${isLocked ? "🔒" : starStr}</span>
        </button>
      `;
    }).join("");
  }

  function getActiveDifficultyKey() {
    if (state.isPlacement) {
      const qIdx = state.attemptCount;
      if (qIdx < 3) return "easy";
      if (qIdx < 6) return "medium";
      if (qIdx < 8) return "hard";
      return "expert";
    }
    if (state.mode === "adventure") {
      return ADVENTURE_LEVELS[state.adventureLevel - 1]?.diff || "easy";
    }
    if (state.mode === "daily") {
      const qIdx = state.attemptCount;
      if (qIdx < 3) return "easy";
      if (qIdx < 6) return "medium";
      if (qIdx < 9) return "hard";
      return "expert";
    }
    if (state.mode === "duel") {
      return state.difficulty;
    }
    return state.adaptiveDiff;
  }

  function genArithmetic(cfg) {
    const ops = cfg.ops || ["+", "−", "×", "÷"];
    const op = pick(ops);
    let a, b, answer;

    if (op === "+") {
      a = randInt(cfg.add[0], cfg.add[1]);
      b = randInt(cfg.add[0], cfg.add[1]);
      answer = a + b;
    } else if (op === "−") {
      a = randInt(cfg.sub[0], cfg.sub[1]);
      b = cfg.allowNegative ? randInt(cfg.sub[0], cfg.sub[1]) : randInt(cfg.sub[0], a);
      answer = a - b;
    } else if (op === "×") {
      const minB = cfg.mul.length === 4 ? cfg.mul[2] : cfg.mul[0];
      const maxB = cfg.mul.length === 4 ? cfg.mul[3] : cfg.mul[1];
      a = randInt(cfg.mul[0], cfg.mul[1]);
      b = randInt(minB, maxB);
      answer = a * b;
    } else {
      b = randInt(cfg.div[0], cfg.div[1]);
      const q = randInt(cfg.div[2], cfg.div[3]);
      a = b * q;
      answer = q;
    }

    return {
      text: `${a} ${op} ${b}`,
      answer,
      explain: op === "÷"
        ? `${a} ÷ ${b} = ${answer} (because ${b} × ${answer} = ${a})`
        : `${a} ${op} ${b} = ${answer}`
    };
  }

  function genPowers(diffKey, powersMode = "both") {
    const useCube = powersMode === "cubes" ? true : powersMode === "squares" ? false : randInt(0, 1) === 1;
    if (!useCube) {
      const ranges = { easy: [2, 12], medium: [6, 20], hard: [11, 30], expert: [15, 50] };
      const [lo, hi] = ranges[diffKey];
      const n = randInt(lo, hi);
      const answer = n * n;
      return {
        text: `${n}²`,
        answer,
        explain: `${n}² = ${n} × ${n} = ${answer}`
      };
    }
    const ranges = { easy: [2, 5], medium: [2, 9], hard: [4, 12], expert: [5, 15] };
    const [lo, hi] = ranges[diffKey];
    const n = randInt(lo, hi);
    const answer = n * n * n;
    return {
      text: `${n}³`,
      answer,
      explain: `${n}³ = ${n} × ${n} × ${n} = ${answer}`
    };
  }

  function genRoots(diffKey, rootsMode = "both") {
    const useCube = rootsMode === "cubes" ? true : rootsMode === "squares" ? false : randInt(0, 2) === 0;
    if (!useCube) {
      const ranges = { easy: [2, 12], medium: [5, 20], hard: [10, 30], expert: [15, 50] };
      const [lo, hi] = ranges[diffKey];
      const n = randInt(lo, hi);
      const sq = n * n;
      return {
        text: `√${sq}`,
        answer: n,
        explain: `√${sq} = ${n} (because ${n} × ${n} = ${sq})`
      };
    }
    const ranges = { easy: [2, 5], medium: [2, 9], hard: [4, 12], expert: [5, 15] };
    const [lo, hi] = ranges[diffKey];
    const n = randInt(lo, hi);
    const cb = n * n * n;
    return {
      text: `∛${cb}`,
      answer: n,
      explain: `∛${cb} = ${n} (because ${n} × ${n} × ${n} = ${cb})`
    };
  }

  function genPercent(diffKey) {
    const pctPool = {
      easy: [10, 20, 25, 50],
      medium: [5, 10, 15, 20, 25, 30, 40, 50, 75],
      hard: [5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80],
      expert: [4, 8, 12, 15, 16, 20, 24, 25, 30, 35, 40, 45, 55, 60, 65, 75, 80, 85]
    };
    const p = pick(pctPool[diffKey]);
    const step = 100 / gcd(p, 100);
    const kMax = diffKey === "easy" ? 5 : diffKey === "medium" ? 10 : diffKey === "hard" ? 16 : 25;
    const k = randInt(1, kMax);
    const n = k * step;
    const answer = (p * n) / 100;
    return {
      text: `${p}% of ${n}`,
      answer,
      explain: `${p}% of ${n} = (${p} × ${n}) ÷ 100 = ${answer}`
    };
  }

  function genFractions(diffKey) {
    const useOf = randInt(0, 1) === 0;
    const dens = { easy: [2, 3, 4, 5], medium: [2, 3, 4, 5, 6, 8], hard: [3, 4, 5, 6, 7, 8, 9], expert: [4, 5, 6, 7, 8, 9, 11, 12] };
    const d = pick(dens[diffKey]);

    if (useOf) {
      const num = randInt(1, d - 1);
      const kMax = diffKey === "easy" ? 6 : diffKey === "medium" ? 12 : diffKey === "hard" ? 18 : 25;
      const k = randInt(2, kMax);
      const n = d * k;
      const answer = num * k;
      return {
        text: `${num}/${d} of ${n}`,
        answer,
        explain: `(${n} ÷ ${d}) × ${num} = ${k} × ${num} = ${answer}`
      };
    }

    // Whole-number fraction addition: a/d + b/d = q
    const qMax = diffKey === "easy" ? 4 : diffKey === "medium" ? 6 : 9;
    const q = randInt(1, qMax);
    const totalNum = q * d;
    const a = randInt(1, totalNum - 1);
    const b = totalNum - a;
    return {
      text: `${a}/${d} + ${b}/${d}`,
      answer: q,
      explain: `(${a} + ${b}) / ${d} = ${totalNum}/${d} = ${q}`
    };
  }

  function genBodmas(diffKey, cfg) {
    const pattern = randInt(0, 2);
    if (pattern === 0) {
      // a + b × c
      const b = randInt(2, diffKey === "easy" ? 9 : 15);
      const c = randInt(2, diffKey === "easy" ? 9 : 12);
      const a = randInt(1, diffKey === "easy" ? 20 : 60);
      const answer = a + b * c;
      return {
        text: `${a} + ${b} × ${c}`,
        answer,
        explain: `Multiply first: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${answer}`
      };
    }
    if (pattern === 1) {
      // (a + b) × c
      const a = randInt(2, diffKey === "easy" ? 10 : 25);
      const b = randInt(2, diffKey === "easy" ? 10 : 25);
      const c = randInt(2, diffKey === "easy" ? 6 : 12);
      const answer = (a + b) * c;
      return {
        text: `(${a} + ${b}) × ${c}`,
        answer,
        explain: `Brackets first: ${a} + ${b} = ${a + b}, then ${a + b} × ${c} = ${answer}`
      };
    }
    // a × b − c (keep >= 0 on Easy)
    const a = randInt(2, diffKey === "easy" ? 9 : 15);
    const b = randInt(2, diffKey === "easy" ? 9 : 15);
    const prod = a * b;
    const c = cfg.allowNegative ? randInt(2, prod + 20) : randInt(1, prod);
    const answer = prod - c;
    return {
      text: `${a} × ${b} − ${c}`,
      answer,
      explain: `Multiply first: ${a} × ${b} = ${prod}, then ${prod} − ${c} = ${answer}`
    };
  }

  function genMissing(cfg) {
    const op = pick(["+", "−", "×", "÷"]);
    const pos = randInt(0, 1); // 0: ? op b = res, 1: a op ? = res

    if (op === "+") {
      const a = randInt(cfg.add[0], cfg.add[1]);
      const b = randInt(cfg.add[0], cfg.add[1]);
      const res = a + b;
      const answer = pos === 0 ? a : b;
      return {
        text: pos === 0 ? `? + ${b} = ${res}` : `${a} + ? = ${res}`,
        answer,
        explain: `${res} − ${pos === 0 ? b : a} = ${answer}`
      };
    }
    if (op === "−") {
      const a = randInt(cfg.sub[0], cfg.sub[1]);
      const b = cfg.allowNegative ? randInt(cfg.sub[0], cfg.sub[1]) : randInt(1, a);
      const res = a - b;
      const answer = pos === 0 ? a : b;
      return {
        text: pos === 0 ? `? − ${b} = ${res}` : `${a} − ? = ${res}`,
        answer,
        explain: pos === 0 ? `${res} + ${b} = ${answer}` : `${a} − (${res}) = ${answer}`
      };
    }
    if (op === "×") {
      const minB = cfg.mul.length === 4 ? cfg.mul[2] : cfg.mul[0];
      const maxB = cfg.mul.length === 4 ? cfg.mul[3] : cfg.mul[1];
      const a = randInt(cfg.mul[0], cfg.mul[1]);
      const b = randInt(minB, maxB);
      const res = a * b;
      const answer = pos === 0 ? a : b;
      return {
        text: pos === 0 ? `? × ${b} = ${res}` : `${a} × ? = ${res}`,
        answer,
        explain: `${res} ÷ ${pos === 0 ? b : a} = ${answer}`
      };
    }
    const b = randInt(cfg.div[0], cfg.div[1]);
    const q = randInt(cfg.div[2], cfg.div[3]);
    const a = b * q;
    const answer = pos === 0 ? a : b;
    return {
      text: pos === 0 ? `? ÷ ${b} = ${q}` : `${a} ÷ ? = ${q}`,
      answer,
      explain: pos === 0 ? `${b} × ${q} = ${answer}` : `${a} ÷ ${q} = ${answer}`
    };
  }

  function generateQuestion() {
    if (state.mode === "weak" && state.weakSessionQueue.length > 0) {
      let idx = state.weakSessionQueue.findIndex((item) => item.text !== state.lastQuestionKey);
      if (idx === -1) idx = 0;
      const item = state.weakSessionQueue[idx];
      state.lastQuestionKey = item.text;
      state.currentQuestion = {
        text: item.text,
        answer: item.answer,
        explain: item.explain,
        topic: item.topic,
        diffKey: item.diffKey,
        isReview: false,
        isWeakFact: true,
        remaining: 2 - (item.streak || 0)
      };
      state.questionStartTime = Date.now();
      el.bubbleQuestionText.textContent = item.text;
      el.bubbleQuestionText.classList.remove("pop");
      void el.bubbleQuestionText.offsetWidth;
      el.bubbleQuestionText.classList.add("pop");
      el.bubbleReviewBadge.textContent = `🧠 Weak Fact (${item.streak || 0}/2)`;
      el.bubbleReviewBadge.classList.add("visible");
      return;
    }

    if (state.mode !== "daily" && state.mode !== "duel" && state.reviewQueue.length > 0) {
      state.reviewQueue.forEach((item) => {
        item.wait -= 1;
      });
      const readyIdx = state.reviewQueue.findIndex(
        (item) => item.wait <= 0 && item.text !== state.lastQuestionKey
      );
      if (readyIdx !== -1) {
        const [item] = state.reviewQueue.splice(readyIdx, 1);
        state.lastQuestionKey = item.text;
        state.currentQuestion = {
          text: item.text,
          answer: item.answer,
          explain: item.explain,
          topic: item.topic,
          diffKey: item.diffKey,
          isReview: true,
          remaining: item.remaining
        };
        state.questionStartTime = Date.now();
        el.bubbleQuestionText.textContent = item.text;
        el.bubbleReviewBadge.textContent = `↻ Review (${3 - item.remaining}/2)`;
        el.bubbleReviewBadge.classList.add("visible");
        return;
      }
    }

    el.bubbleReviewBadge.classList.remove("visible");

    const diffKey = getActiveDifficultyKey();
    const advLvl = state.mode === "adventure" ? ADVENTURE_LEVELS[state.adventureLevel - 1] : null;
    const cfg = advLvl || DIFFICULTIES[diffKey];
    const activeTopics = advLvl
      ? advLvl.topics
      : (state.topics.length > 0 ? state.topics : ["arithmetic"]);
    let q;
    let chosenTopic;

    do {
      chosenTopic = pick(activeTopics);
      if (chosenTopic === "powers") q = genPowers(diffKey, advLvl?.powersMode || "both");
      else if (chosenTopic === "roots") q = genRoots(diffKey, advLvl?.rootsMode || "both");
      else if (chosenTopic === "percent") q = genPercent(diffKey);
      else if (chosenTopic === "fractions") q = genFractions(diffKey);
      else if (chosenTopic === "bodmas") q = genBodmas(diffKey, cfg);
      else if (chosenTopic === "missing") q = genMissing(DIFFICULTIES[diffKey]);
      else q = genArithmetic(cfg);
    } while (q.text === state.lastQuestionKey);

    state.lastQuestionKey = q.text;
    state.currentQuestion = {
      text: q.text,
      answer: q.answer,
      explain: q.explain,
      topic: chosenTopic,
      diffKey,
      isReview: false,
      remaining: 0
    };
    state.questionStartTime = Date.now();
    el.bubbleQuestionText.textContent = q.text;
    el.bubbleQuestionText.classList.remove("pop");
    void el.bubbleQuestionText.offsetWidth;
    el.bubbleQuestionText.classList.add("pop");
  }

  function getQuestionTimeAllowed() {
    if (!state.isPlacement && state.mode === "practice" && !state.practiceTimer) {
      return null;
    }
    const base = state.mode === "adventure"
      ? (ADVENTURE_LEVELS[state.adventureLevel - 1]?.timeSec || QUESTION_SECONDS)
      : QUESTION_SECONDS;
    return state.settings.relaxedTimer ? base * 1.5 : base;
  }

  // ---------- Game Lifecycle ----------
  function clearTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    if (state.nextTimerId !== null) {
      clearTimeout(state.nextTimerId);
      state.nextTimerId = null;
    }
    if (state.bubbleRafId !== null) {
      cancelAnimationFrame(state.bubbleRafId);
      state.bubbleRafId = null;
    }
  }

  function renderLivesHTML() {
    let hearts = "";
    for (let i = 0; i < SURVIVAL_LIVES; i += 1) {
      hearts += i < state.lives ? "♥" : '<span class="lost">♥</span>';
    }
    return hearts;
  }

  function updateHUD() {
    const activeDiff = getActiveDifficultyKey();
    const diffLabel = DIFFICULTIES[activeDiff].label;
    el.hudDiff.textContent = state.isPlacement
      ? `Placement · ${diffLabel}`
      : state.mode === "daily"
        ? "Daily"
        : state.mode === "duel"
          ? `P${state.duelTurn} · ${diffLabel}`
          : diffLabel;

    const untimedPractice = !state.isPlacement && state.mode === "practice" && !state.practiceTimer;
    el.hudScore.textContent = state.isPlacement || untimedPractice ? "—" : state.rawPoints;
    el.hudStreak.textContent = state.streak;

    const hasLives = !state.isPlacement && (state.mode === "survival" || state.mode === "bubble" || state.isBossRound);
    if (hasLives) {
      el.bubbleLives.style.display = "";
      el.bubbleLives.innerHTML = renderLivesHTML();
    } else {
      el.bubbleLives.style.display = "none";
    }

    if (state.ghostTargetRun && state.ghostTargetRun.length > 0) {
      el.ghostRaceBar.style.display = "";
      const qIdx = Math.min(state.attemptCount, state.ghostTargetRun.length) - 1;
      const ghostScore = qIdx >= 0 ? state.ghostTargetRun[qIdx] : 0;
      const curAcc = state.attemptCount > 0 ? state.correctCount / state.attemptCount : 0;
      const youScore = Math.round(state.rawPoints * curAcc);
      const delta = youScore - ghostScore;
      el.ghostYouText.textContent = `You: ${youScore}`;
      el.ghostDiffText.textContent = delta >= 0
        ? `👻 Ghost: ${ghostScore} (+${delta})`
        : `👻 Ghost: ${ghostScore} (${delta})`;
      el.ghostDiffText.className = `ghost-diff ${delta > 0 ? "ahead" : delta < 0 ? "behind" : ""}`;
    } else {
      el.ghostRaceBar.style.display = "none";
    }

    if (state.isBossRound) {
      el.bossBarWrap.style.display = "";
      el.bossHpText.textContent = `${state.bossHp} / ${state.bossMaxHp} HP`;
      el.bossHpFill.style.width = `${Math.max(0, (state.bossHp / state.bossMaxHp) * 100)}%`;
    } else {
      el.bossBarWrap.style.display = "none";
    }

    if (state.mode === "adventure") {
      const pu = loadStats().powerups;
      el.powerupBar.style.display = "";
      el.puFreezeCnt.textContent = pu.freeze || 0;
      el.puFiftyCnt.textContent = pu.fifty || 0;
      el.puSecondCnt.textContent = pu.second || 0;
      el.puFreeze.disabled = (pu.freeze || 0) <= 0 || Date.now() < state.freezeUntil;
      el.puFifty.disabled = (pu.fifty || 0) <= 0;
      el.puSecond.disabled = (pu.second || 0) <= 0 || state.secondChanceActive;
      el.puFreeze.classList.toggle("active", Date.now() < state.freezeUntil);
      el.puSecond.classList.toggle("active", state.secondChanceActive);
    } else {
      el.powerupBar.style.display = "none";
    }

    el.btnSkipPlacement.style.display = state.isPlacement ? "" : "none";
    el.btnFinishPractice.style.display = !state.isPlacement && state.mode === "practice" ? "" : "none";

    if (untimedPractice) {
      el.timerBarBg.style.display = "none";
      el.timerText.style.display = "none";
    } else {
      el.timerBarBg.style.display = "";
      el.timerText.style.display = "";
    }

    if (state.isPlacement) {
      el.hudQProgress.textContent = `Q ${Math.min(state.attemptCount + 1, PLACEMENT_TOTAL)}/${PLACEMENT_TOTAL}`;
    } else if (state.mode === "speed" || state.mode === "bubble") {
      el.hudQProgress.textContent = `${state.sprintTimeLeft}s left`;
    } else if (state.mode === "accuracy") {
      el.hudQProgress.textContent = `Q ${Math.min(state.attemptCount + 1, ACCURACY_TOTAL)}/${ACCURACY_TOTAL}`;
    } else if (state.mode === "daily") {
      el.hudQProgress.textContent = `Q ${Math.min(state.attemptCount + 1, DAILY_TOTAL)}/${DAILY_TOTAL}`;
    } else if (state.mode === "duel") {
      el.hudQProgress.textContent = `Q ${Math.min(state.attemptCount + 1, DUEL_TOTAL)}/${DUEL_TOTAL}`;
    } else if (state.mode === "adventure") {
      const totalQ = ADVENTURE_LEVELS[state.adventureLevel - 1]?.questions || 8;
      el.hudQProgress.textContent = `L${state.adventureLevel} · ${Math.min(state.attemptCount + 1, totalQ)}/${totalQ}`;
    } else if (state.mode === "weak") {
      el.hudQProgress.textContent = `${state.weakSessionQueue.length} left`;
    } else if (state.mode === "practice") {
      el.hudQProgress.textContent = `Q ${state.attemptCount + 1}`;
    } else {
      el.hudQProgress.textContent = `Q ${state.attemptCount + 1}`;
    }
  }

  function updateQuestionTimerUI(remainingMs) {
    if (state.questionTimeAllowed === null) return;
    const totalMs = state.questionTimeAllowed * 1000;
    const clampedMs = Math.max(0, remainingMs);
    const secs = clampedMs / 1000;
    const pct = (clampedMs / totalMs) * 100;
    el.timerBar.style.width = `${pct}%`;
    el.timerText.textContent = `${Math.ceil(secs)}s`;
    const isLow = secs <= 3;
    el.timerBar.classList.toggle("low", isLow);
    el.timerText.classList.toggle("low", isLow);
  }

  function startTimers() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
    }
    state.timerId = setInterval(() => {
      if (state.currentScreen !== "game" || state.paused) return;
      const now = Date.now();

      if (state.mode === "speed" || state.mode === "bubble") {
        const sprintRem = Math.max(0, state.sprintEndTime - now);
        state.sprintTimeLeft = Math.ceil(sprintRem / 1000);
        el.hudQProgress.textContent = `${state.sprintTimeLeft}s left`;
        if (sprintRem <= 0) {
          endGame();
          return;
        }
      }

      if (state.questionTimeAllowed !== null && !state.bubbleLocked && !state.awaitingNext) {
        if (now < state.freezeUntil) {
          state.questionEndTime += 100;
          el.timerText.textContent = `❄️ ${Math.ceil(state.questionTimeLeft)}s`;
        } else {
          el.puFreeze.classList.remove("active");
          const qRem = Math.max(0, state.questionEndTime - now);
          state.questionTimeLeft = qRem / 1000;
          updateQuestionTimerUI(qRem);
          if (qRem <= 0) {
            handleQuestionTimeout();
          }
        }
      }
    }, 100);
  }

  function pauseGame() {
    if (state.currentScreen !== "game" || state.paused) return;
    state.paused = true;
    clearTimer();
    const now = Date.now();
    state.pausedQuestionElapsedMs = Math.max(0, now - state.questionStartTime);
    if (state.questionTimeAllowed !== null) {
      state.pausedQuestionRemainingMs = Math.max(0, state.questionEndTime - now);
    }
    if (state.mode === "speed" || state.mode === "bubble") {
      state.pausedSprintRemainingMs = Math.max(0, state.sprintEndTime - now);
    }
    el.pauseOverlay.classList.add("visible");
  }

  function resumeGame() {
    if (state.currentScreen !== "game" || !state.paused) return;
    state.paused = false;
    const now = Date.now();
    state.questionStartTime = now - state.pausedQuestionElapsedMs;
    if (state.questionTimeAllowed !== null) {
      state.questionEndTime = now + state.pausedQuestionRemainingMs;
    }
    if (state.mode === "speed" || state.mode === "bubble") {
      state.sprintEndTime = now + state.pausedSprintRemainingMs;
    }
    el.pauseOverlay.classList.remove("visible");
    startTimers();
    if (!state.awaitingNext && !state.bubbleLocked) {
      startBubbleLoop();
    }
  }

  // ---------- Bubble Pop Engine ----------
  function swapDigits(n) {
    const sign = n < 0 ? -1 : 1;
    const absStr = String(Math.abs(n));
    if (absStr.length < 2) return null;
    const rev = Number(absStr.split("").reverse().join(""));
    return Number.isFinite(rev) ? sign * rev : null;
  }

  function generateBubbleOptions(question, count, diffKey) {
    const answer = question.answer;
    const used = new Set([answer]);
    const allowNeg = diffKey !== "easy";
    const candidates = [];

    // 1. Parse simple binary arithmetic "a op b" for wrong-operation & carry mistakes
    const binMatch = question.text.match(/^(\d+)\s*([+−×÷])\s*(\d+)$/);
    if (binMatch) {
      const a = Number(binMatch[1]);
      const op = binMatch[2];
      const b = Number(binMatch[3]);
      if (op === "+") {
        candidates.push(a - b, answer - 10, answer + 10);
        if (a * b <= 200) candidates.push(a * b);
      } else if (op === "−") {
        candidates.push(a + b, b - a, answer + 10, answer - 10);
      } else if (op === "×") {
        candidates.push(a + b, a * (b + 1), a * Math.max(1, b - 1), answer + 10, answer - 10);
      } else if (op === "÷") {
        candidates.push(a - b, answer + 1, answer - 1, answer * 2);
      }
    }

    // 2. Topic-specific common mistakes
    const powMatch = question.text.match(/^(\d+)([²³])$/);
    if (powMatch) {
      const n = Number(powMatch[1]);
      const isCube = powMatch[2] === "³";
      candidates.push(isCube ? n * 3 : n * 2, isCube ? n * n : (n + 1) * (n + 1), (n - 1) * (n - 1));
    }

    const pctMatch = question.text.match(/^(\d+)%\s+of\s+(\d+)$/);
    if (pctMatch) {
      const p = Number(pctMatch[1]);
      const n = Number(pctMatch[2]);
      candidates.push(Math.round((p * n) / 10), answer + 10, answer - 10, answer + 5, answer - 5);
    }

    // 3. Swapped digits (e.g. 24 -> 42)
    const swapped = swapDigits(answer);
    if (swapped !== null && swapped !== answer) {
      candidates.push(swapped);
    }

    // 4. Off-by-one / off-by-two & missed-carry +/-10
    candidates.push(answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10);

    // Shuffle smart candidates so distractor mix varies each round
    for (let i = candidates.length - 1; i > 0; i -= 1) {
      const j = randInt(0, i);
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    for (const cand of candidates) {
      if (used.size >= count) break;
      if (!Number.isInteger(cand)) continue;
      if (!allowNeg && cand < 0) continue;
      if (!used.has(cand)) {
        used.add(cand);
      }
    }

    const spread = Math.max(4, Math.round(Math.abs(answer) * 0.25));
    let guard = 0;
    while (used.size < count && guard < 100) {
      guard += 1;
      const delta = randInt(1, spread);
      const cand = answer + (randInt(0, 1) === 0 ? delta : -delta);
      if (!allowNeg && cand < 0) continue;
      if (!used.has(cand)) used.add(cand);
    }

    let extra = 1;
    while (used.size < count) {
      const cand = answer + extra;
      if ((allowNeg || cand >= 0) && !used.has(cand)) used.add(cand);
      extra += 1;
    }

    const arr = Array.from(used);
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = randInt(0, i);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function setupCurrentQuestionRound() {
    generateQuestion();
    const { topic, diffKey } = state.currentQuestion;
    state.questionTimeAllowed = getQuestionTimeAllowed(topic, diffKey);
    state.questionTimeLeft = state.questionTimeAllowed ?? 0;
    state.questionEndTime = state.questionTimeAllowed !== null
      ? Date.now() + state.questionTimeAllowed * 1000
      : 0;
    state.awaitingNext = false;
    state.freezeUntil = 0;
    state.secondChanceActive = false;

    el.bubbleFeedback.textContent = "";
    el.bubbleFeedback.className = "bubble-feedback";
    el.bubbleExplain.textContent = "";
    el.bubbleExplain.classList.remove("visible");
    el.btnNextQuestion.style.display = "none";

    if (state.questionTimeAllowed !== null) {
      updateQuestionTimerUI(state.questionTimeAllowed * 1000);
    }

    spawnBubbles();
    updateHUD();
    startBubbleLoop();
  }

  function spawnBubbles() {
    el.bubbleField.innerHTML = "";
    state.bubbles = [];
    state.bubbleLocked = false;

    const diffKey = state.currentQuestion.diffKey;
    const cfg = BUBBLE_CONFIG[diffKey] || BUBBLE_CONFIG.easy;
    const options = generateBubbleOptions(state.currentQuestion, cfg.count, diffKey);

    const fieldW = el.bubbleField.clientWidth || 320;
    const fieldH = el.bubbleField.clientHeight || 360;
    state.fieldW = fieldW;
    state.fieldH = fieldH;
    const size = Math.max(68, state.settings.largeText ? 82 : 72);
    const laneW = Math.max(size + 8, (fieldW - 16) / options.length);
    const travelDist = Math.max(80, fieldH - size - 12);
    const timedVy = state.questionTimeAllowed !== null ? travelDist / state.questionTimeAllowed : null;

    const eqStyle = loadStats().equippedStyle || "classic";
    options.forEach((val, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = eqStyle !== "classic" ? `bubble style-${eqStyle}` : "bubble";
      btn.setAttribute("aria-label", `Option ${idx + 1}: ${val}`);

      const numBadge = document.createElement("span");
      numBadge.className = "bubble-num";
      numBadge.textContent = String(idx + 1);
      const valSpan = document.createElement("span");
      valSpan.textContent = String(val);
      btn.appendChild(numBadge);
      btn.appendChild(valSpan);

      const minX = 8 + idx * laneW;
      const maxX = Math.max(minX, Math.min(fieldW - size - 8, minX + laneW - size));
      const baseX = minX + Math.random() * (maxX - minX);
      const startY = timedVy !== null
        ? fieldH - size - 6
        : fieldH * 0.35 + ((idx % 3) * (fieldH * 0.22)) + Math.random() * 20;

      const bubbleObj = {
        index: idx + 1,
        value: val,
        valSpan,
        isCorrect: val === state.currentQuestion.answer,
        el: btn,
        size,
        baseX,
        x: baseX,
        y: Math.min(fieldH - size - 6, startY),
        vy: timedVy !== null ? timedVy : cfg.speed * (0.9 + Math.random() * 0.22),
        wobbleAmp: Math.min(14, Math.max(5, (fieldW - size) * 0.04)),
        wobbleFreq: 1.4 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        time: 0,
        active: true
      };

      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        btn.blur();
        handleBubbleTap(bubbleObj);
      });

      btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleBubbleTap(bubbleObj);
        }
      });

      btn.style.transform = `translate3d(${bubbleObj.x.toFixed(1)}px, ${bubbleObj.y.toFixed(1)}px, 0)`;
      el.bubbleField.appendChild(btn);
      state.bubbles.push(bubbleObj);
    });
  }

  function stepBubbles(now) {
    if (state.currentScreen !== "game" || state.paused || state.bubbleLocked || state.awaitingNext) {
      state.bubbleRafId = null;
      return;
    }

    const dt = state.bubbleLastTime ? Math.min((now - state.bubbleLastTime) / 1000, 0.05) : 0.016;
    state.bubbleLastTime = now;

    const fieldW = state.fieldW || 320;
    const fieldH = state.fieldH || 360;
    const isLooping = state.questionTimeAllowed === null;

    const isFrozen = Date.now() < state.freezeUntil;
    for (let i = 0; i < state.bubbles.length; i += 1) {
      const b = state.bubbles[i];
      if (!b.active) continue;
      if (!isFrozen) {
        b.time += dt;
        b.y -= b.vy * dt;
      }
      const amp = state.settings.reducedMotion || isFrozen ? 0 : b.wobbleAmp;
      b.x = b.baseX + Math.sin(b.time * b.wobbleFreq + b.phase) * amp;
      b.x = Math.max(6, Math.min(fieldW - b.size - 6, b.x));

      if (isLooping) {
        if (b.y < -b.size) {
          b.y = fieldH + 8;
          b.baseX = 8 + Math.random() * Math.max(10, fieldW - b.size - 16);
        }
      } else {
        b.y = Math.max(4, b.y);
      }
    }

    // Pairwise separation pass so bubbles never overlap
    for (let pass = 0; pass < 2; pass += 1) {
      for (let i = 0; i < state.bubbles.length; i += 1) {
        const a = state.bubbles[i];
        if (!a.active) continue;
        for (let j = i + 1; j < state.bubbles.length; j += 1) {
          const b = state.bubbles[j];
          if (!b.active) continue;
          const dx = (b.x + b.size / 2) - (a.x + a.size / 2);
          const dy = (b.y + b.size / 2) - (a.y + a.size / 2);
          const dist = Math.hypot(dx, dy) || 0.01;
          const minDist = (a.size + b.size) / 2 + 8;
          if (dist < minDist) {
            const overlap = (minDist - dist) / 2;
            const nx = dx / dist;
            a.x = Math.max(6, Math.min(fieldW - a.size - 6, a.x - nx * overlap));
            b.x = Math.max(6, Math.min(fieldW - b.size - 6, b.x + nx * overlap));
            if (isLooping) {
              const ny = dy / dist;
              a.y -= ny * overlap;
              b.y += ny * overlap;
            }
          }
        }
      }
    }

    for (let i = 0; i < state.bubbles.length; i += 1) {
      const b = state.bubbles[i];
      if (!b.active) continue;
      b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
    }

    state.bubbleRafId = requestAnimationFrame(stepBubbles);
  }

  function startBubbleLoop() {
    if (state.bubbleRafId !== null) {
      cancelAnimationFrame(state.bubbleRafId);
    }
    state.bubbleLastTime = 0;
    state.bubbleRafId = requestAnimationFrame(stepBubbles);
  }

  function revealCorrectBubble() {
    const correctBubble = state.bubbles.find((b) => b.isCorrect);
    if (correctBubble) {
      correctBubble.el.classList.add("popped");
      correctBubble.valSpan.textContent = `✓ ${correctBubble.value}`;
    }
  }

  function scheduleNextQuestion(delayMs) {
    if (state.nextTimerId !== null) {
      clearTimeout(state.nextTimerId);
    }
    state.nextTimerId = setTimeout(() => {
      state.nextTimerId = null;
      if (state.currentScreen !== "game" || state.paused) return;
      if (state.isPlacement) {
        if (state.attemptCount >= PLACEMENT_TOTAL) {
          finishPlacementTest(false);
          return;
        }
        setupCurrentQuestionRound();
        return;
      }
      if (state.mode === "duel" && state.attemptCount >= DUEL_TOTAL) {
        if (state.duelTurn === 1) {
          finishDuelPlayer1();
          return;
        }
        endGame();
        return;
      }
      const advTotal = state.mode === "adventure"
        ? (ADVENTURE_LEVELS[state.adventureLevel - 1]?.questions || 8)
        : 0;
      if (
        (state.mode === "accuracy" && state.attemptCount >= ACCURACY_TOTAL) ||
        (state.mode === "daily" && state.attemptCount >= DAILY_TOTAL) ||
        (state.mode === "adventure" && !state.isBossRound && state.attemptCount >= advTotal) ||
        (state.isBossRound && (state.bossHp <= 0 || state.lives <= 0)) ||
        (state.mode === "weak" && state.weakSessionQueue.length === 0) ||
        ((state.mode === "survival" || state.mode === "bubble") && state.lives <= 0) ||
        ((state.mode === "speed" || state.mode === "bubble") && state.sprintTimeLeft <= 0)
      ) {
        endGame();
        return;
      }
      setupCurrentQuestionRound();
    }, delayMs);
  }

  function handleBubbleTap(bubbleObj) {
    if (state.currentScreen !== "game" || state.paused || state.bubbleLocked || state.awaitingNext || !bubbleObj.active) {
      return;
    }

    const { isCorrect, value } = bubbleObj;
    if (!isCorrect && state.secondChanceActive) {
      state.secondChanceActive = false;
      bubbleObj.active = false;
      bubbleObj.el.classList.add("wrong");
      bubbleObj.valSpan.textContent = `✗ ${value}`;
      el.bubbleFeedback.textContent = "🛡️ 2nd Chance! Pick another bubble";
      el.bubbleFeedback.className = "bubble-feedback wrong";
      playSound("wrong");
      updateHUD();
      return;
    }

    state.bubbleLocked = true;
    const outcome = recordAnswer(isCorrect, String(value), false);

    if (isCorrect) {
      bubbleObj.el.classList.add("popped");
      let comboTag = "";
      if (state.streak >= 10) {
        bubbleObj.el.classList.add("popped-10");
        playSound("combo10");
        comboTag = " · 🔥 10× COMBO!";
      } else if (state.streak >= 5) {
        bubbleObj.el.classList.add("popped-5");
        playSound("combo5");
        comboTag = " · 🔥 5× COMBO!";
      } else if (state.streak >= 3) {
        bubbleObj.el.classList.add("popped-3");
        playSound("combo3");
        comboTag = " · 🔥 3× COMBO!";
      }
      bubbleObj.valSpan.textContent = `✓ ${value}`;
      if (state.ghostTargetRun && state.ghostTargetRun.length > 0) {
      el.ghostRaceBar.style.display = "";
      const qIdx = Math.min(state.attemptCount, state.ghostTargetRun.length) - 1;
      const ghostScore = qIdx >= 0 ? state.ghostTargetRun[qIdx] : 0;
      const curAcc = state.attemptCount > 0 ? state.correctCount / state.attemptCount : 0;
      const youScore = Math.round(state.rawPoints * curAcc);
      const delta = youScore - ghostScore;
      el.ghostYouText.textContent = `You: ${youScore}`;
      el.ghostDiffText.textContent = delta >= 0
        ? `👻 Ghost: ${ghostScore} (+${delta})`
        : `👻 Ghost: ${ghostScore} (${delta})`;
      el.ghostDiffText.className = `ghost-diff ${delta > 0 ? "ahead" : delta < 0 ? "behind" : ""}`;
    } else {
      el.ghostRaceBar.style.display = "none";
    }

    if (state.isBossRound) {
        state.bossHp = Math.max(0, state.bossHp - 1);
      }
      el.bubbleFeedback.textContent = `${outcome.message}${comboTag}`;
      el.bubbleFeedback.className = "bubble-feedback correct";
      updateHUD();
      scheduleNextQuestion(350);
    } else {
      bubbleObj.el.classList.add("wrong");
      bubbleObj.valSpan.textContent = `✗ ${value}`;
      revealCorrectBubble();
      if (state.mode === "survival" || state.mode === "bubble" || state.isBossRound) {
        state.lives -= 1;
      }
      el.bubbleFeedback.textContent = outcome.message;
      el.bubbleFeedback.className = "bubble-feedback wrong";
      updateHUD();

      if (state.mode === "practice") {
        state.awaitingNext = true;
        el.bubbleExplain.textContent = outcome.explain;
        el.bubbleExplain.classList.add("visible");
        el.btnNextQuestion.style.display = "";
        return;
      }

      scheduleNextQuestion(900);
    }
  }

  function handleQuestionTimeout() {
    if (state.currentScreen !== "game" || state.paused || state.bubbleLocked || state.awaitingNext) {
      return;
    }
    state.bubbleLocked = true;
    const outcome = recordAnswer(false, "Timed out", true);
    revealCorrectBubble();

    if (state.mode === "survival" || state.mode === "bubble" || state.isBossRound) {
      state.lives -= 1;
    }
    el.bubbleFeedback.textContent = outcome.message;
    el.bubbleFeedback.className = "bubble-feedback wrong";
    updateHUD();

    if (state.mode === "practice") {
      state.awaitingNext = true;
      el.bubbleExplain.textContent = outcome.explain;
      el.bubbleExplain.classList.add("visible");
      el.btnNextQuestion.style.display = "";
      return;
    }

    scheduleNextQuestion(900);
  }

  function finishDuelPlayer1() {
    clearTimer();
    const finished = state.correctCount + state.wrongCount + state.timeoutCount;
    const accRatio = finished > 0 ? state.correctCount / finished : 0;
    const p1Score = Math.round(state.rawPoints * accRatio);
    const p1Acc = Math.round(accRatio * 100);
    state.duelP1Result = { score: p1Score, accuracy: p1Acc };
    el.duelP1Summary.textContent = `Player 1 scored ${p1Score} (${p1Acc}%). Pass the device to Player 2 for the same 10 questions.`;
    el.duelHandoffOverlay.classList.add("visible");
  }

  function startDuelPlayer2() {
    el.duelHandoffOverlay.classList.remove("visible");
    state.duelTurn = 2;
    state.rawPoints = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.correctCount = 0;
    state.wrongCount = 0;
    state.timeoutCount = 0;
    state.attemptCount = 0;
    state.totalResponseMs = 0;
    state.lastQuestionKey = null;
    state.sessionMistakes = [];
    state.sessionScoreLog = [];
    const pbKey = getPersonalBestKey();
    const savedGhost = loadStats().ghostRuns?.[pbKey];
    state.ghostTargetRun = (savedGhost && savedGhost.length > 0 && state.mode !== "duel" && !(state.mode === "practice" && !state.practiceTimer))
      ? savedGhost
      : null;
    state.rng = createSeededRng(state.duelSeed);
    setupCurrentQuestionRound();
    startTimers();
  }

  function startPlacementTest() {
    clearTimer();
    state.isPlacement = true;
    state.rawPoints = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.correctCount = 0;
    state.wrongCount = 0;
    state.timeoutCount = 0;
    state.attemptCount = 0;
    state.totalResponseMs = 0;
    state.paused = false;
    state.reviewQueue = [];
    state.weakSessionQueue = [];
    state.sessionTopicStats = {};
    state.sessionMistakes = [];
    state.sessionScoreLog = [];
    state.ghostTargetRun = null;
    state.lastQuestionKey = null;
    state.awaitingNext = false;
    state.rng = Math.random;

    el.pauseOverlay.classList.remove("visible");
    el.duelHandoffOverlay.classList.remove("visible");
    el.bubbleFeedback.textContent = "";
    el.bubbleFeedback.className = "bubble-feedback";
    el.bubbleExplain.textContent = "";
    el.bubbleExplain.classList.remove("visible");
    el.bubbleReviewBadge.classList.remove("visible");
    el.btnNextQuestion.style.display = "none";

    showScreen("game");
    setupCurrentQuestionRound();
    startTimers();
  }

  function finishPlacementTest(skipped) {
    clearTimer();
    state.isPlacement = false;
    state.paused = false;
    el.pauseOverlay.classList.remove("visible");

    if (skipped) {
      showScreen("home");
      return;
    }

    const c = state.correctCount;
    const suggested = c >= 9 ? "expert" : c >= 7 ? "hard" : c >= 4 ? "medium" : "easy";
    state.difficulty = suggested;
    el.difficultyPills.querySelectorAll(".diff-pill").forEach((node) => {
      node.classList.toggle("active", node.dataset.diff === suggested);
    });
    updateHomeSelectionUI();
    showScreen("home");

    el.placementResultTitle.textContent = `Suggested Level: ${DIFFICULTIES[suggested].label}`;
    el.placementResultDesc.textContent = `You answered ${c} / ${PLACEMENT_TOTAL} correctly. Starting difficulty is set to ${DIFFICULTIES[suggested].label}.`;
    el.placementModal.classList.add("visible");
  }

  function startGame() {
    state.isPlacement = false;
    if (state.mode === "weak") {
      const savedWeak = loadStats().weakFacts;
      if (savedWeak.length === 0) {
        el.homeDiffDesc.textContent = "No weak facts saved yet! Play any round first.";
        return;
      }
      state.weakSessionQueue = savedWeak.map((item) => ({ ...item }));
    } else {
      state.weakSessionQueue = [];
    }

    clearTimer();
    state.duelTurn = 1;
    state.duelP1Result = null;
    state.duelSeed = `duel-${Date.now()}`;
    state.rawPoints = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.quickCorrectStreak = 0;
    state.wrongStreak = 0;
    state.adaptiveDiff = state.mode === "survival" ? "easy" : state.difficulty;
    state.correctCount = 0;
    state.wrongCount = 0;
    state.timeoutCount = 0;
    state.attemptCount = 0;
    const advCfg = state.mode === "adventure" ? ADVENTURE_LEVELS[state.adventureLevel - 1] : null;
    state.isBossRound = Boolean(advCfg && advCfg.isBoss);
    state.bossMaxHp = state.isBossRound ? advCfg.questions : 0;
    state.bossHp = state.bossMaxHp;
    state.freezeUntil = 0;
    state.secondChanceActive = false;
    state.usedPowerupThisRun = false;
    state.lives = SURVIVAL_LIVES;
    state.totalResponseMs = 0;
    state.sprintTimeLeft = SPRINT_DURATION;
    state.sprintEndTime = Date.now() + SPRINT_DURATION * 1000;
    state.paused = false;
    state.pausedSprintRemainingMs = 0;
    state.pausedQuestionRemainingMs = 0;
    state.pausedQuestionElapsedMs = 0;
    state.reviewQueue = [];
    state.sessionTopicStats = {};
    state.sessionMistakes = [];
    state.sessionScoreLog = [];
    const pbKey = getPersonalBestKey();
    const savedGhost = loadStats().ghostRuns?.[pbKey];
    state.ghostTargetRun = (savedGhost && savedGhost.length > 0 && state.mode !== "duel" && !(state.mode === "practice" && !state.practiceTimer))
      ? savedGhost
      : null;
    state.lastQuestionKey = null;
    state.awaitingNext = false;
    state.freezeUntil = 0;
    state.secondChanceActive = false;
    state.rng = state.mode === "daily"
      ? createSeededRng(`mathsprint-${getTodayKey()}`)
      : state.mode === "duel"
        ? createSeededRng(state.duelSeed)
        : Math.random;

    el.pauseOverlay.classList.remove("visible");
    el.duelHandoffOverlay.classList.remove("visible");
    el.bubbleFeedback.textContent = "";
    el.bubbleFeedback.className = "bubble-feedback";
    el.bubbleExplain.textContent = "";
    el.bubbleExplain.classList.remove("visible");
    el.bubbleReviewBadge.classList.remove("visible");
    el.btnNextQuestion.style.display = "none";

    showScreen("game");
    setupCurrentQuestionRound();
    startTimers();
  }

  function quitGame() {
    clearTimer();
    state.isPlacement = false;
    state.paused = false;
    el.pauseOverlay.classList.remove("visible");
    el.duelHandoffOverlay.classList.remove("visible");
    showScreen("home");
  }

  function endGame() {
    clearTimer();
    state.paused = false;
    el.pauseOverlay.classList.remove("visible");
    el.duelHandoffOverlay.classList.remove("visible");
    playSound("finish");

    const finished = state.correctCount + state.wrongCount + state.timeoutCount;
    const accuracyRatio = finished > 0 ? state.correctCount / finished : 0;
    const accuracyPct = Math.round(accuracyRatio * 100);
    const untimedPractice = state.mode === "practice" && !state.practiceTimer;
    const finalScore = untimedPractice ? null : Math.round(state.rawPoints * accuracyRatio);
    const avgMs = finished > 0 ? Math.round(state.totalResponseMs / finished) : 0;
    const avgResponse = finished > 0 ? `${(avgMs / 1000).toFixed(2)}s` : "—";

    let starsEarned = 0;
    let showAdvComplete = false;
    if (state.mode === "adventure") {
      const lostAllLives = state.isBossRound && state.lives <= 0;
      starsEarned = lostAllLives
        ? 0
        : accuracyPct >= 95 ? 3 : accuracyPct >= 80 ? 2 : accuracyPct >= 60 ? 1 : 0;
      const data = loadStats();
      const prevStars = data.adventure.stars[state.adventureLevel] || 0;
      data.adventure.stars[state.adventureLevel] = Math.max(prevStars, starsEarned);
      if (starsEarned >= 1 && state.adventureLevel >= data.adventure.unlockedLevel && state.adventureLevel < 30) {
        data.adventure.unlockedLevel = state.adventureLevel + 1;
      }
      if (starsEarned >= 1) {
        const puKeys = ["freeze", "fifty", "second"];
        const rewardKey = puKeys[randInt(0, puKeys.length - 1)];
        data.powerups[rewardKey] = (data.powerups[rewardKey] || 0) + 1;
        if (state.adventureLevel === 30) {
          showAdvComplete = true;
        }
      }
      writeProgress(data);
    }

    const { isNewPb, contextBest } = saveStats(finalScore, accuracyPct, avgMs);

    el.resModeTag.textContent = state.mode === "adventure"
      ? `Level ${state.adventureLevel} · ${"★".repeat(starsEarned)}${"☆".repeat(3 - starsEarned)}`
      : MODES[state.mode].resultTag;

    const isAdv = state.mode === "adventure";
    el.btnNextLevel.style.display = isAdv && starsEarned >= 1 && state.adventureLevel < 30 ? "" : "none";
    el.btnAdvMap.style.display = isAdv ? "" : "none";
    el.btnPlayAgain.textContent = isAdv ? "Retry Level" : "Play Again";

    if (showAdvComplete) {
      const totalStars = Object.values(loadStats().adventure?.stars || {}).reduce((s, v) => s + v, 0);
      el.advCompleteDesc.textContent = `You conquered all 30 levels with ${totalStars} / 90 ★! Replay any level anytime to aim for 3 stars.`;
      el.advCompleteModal.classList.add("visible");
    }
    if (state.mode === "duel" && state.duelP1Result) {
      const p1 = state.duelP1Result.score;
      const p2 = finalScore ?? 0;
      const winner = p1 > p2 ? "🏆 Player 1 Wins!" : p2 > p1 ? "🏆 Player 2 Wins!" : "🤝 It's a Tie!";
      el.resScoreLabel.textContent = "Duel Result";
      el.resScore.textContent = winner;
      el.resPbBadge.style.display = "none";
      el.resDuelCard.style.display = "";
      el.resDuelWinner.textContent = winner;
      el.resDuelP1.textContent = p1;
      el.resDuelP1Acc.textContent = `${state.duelP1Result.accuracy}%`;
      el.resDuelP2.textContent = p2;
      el.resDuelP2Acc.textContent = `${accuracyPct}%`;
    } else {
      el.resScoreLabel.textContent = "Final Score";
      el.resScore.textContent = finalScore !== null ? finalScore : "Untimed";
      el.resPbBadge.style.display = isNewPb ? "" : "none";
      el.resDuelCard.style.display = "none";
    }
    el.resAccuracy.textContent = `${accuracyPct}%`;
    el.resSpeed.textContent = avgResponse;
    el.resBest.textContent = finalScore !== null ? contextBest : "—";
    el.resCorrect.textContent = state.correctCount;
    el.resWrong.textContent = state.wrongCount;
    el.resTimeout.textContent = state.timeoutCount;

    if (state.sessionMistakes.length > 0) {
      el.resReviewCard.style.display = "";
      el.resReviewCount.textContent = `${state.sessionMistakes.length} missed`;
      el.resReviewList.innerHTML = state.sessionMistakes
        .map((m) => `
          <div class="mistake-item">
            <div class="mistake-top">
              <span>${m.text}</span>
              <span class="mistake-ans">${m.userAnswer} → <strong>✓ ${m.answer}</strong></span>
            </div>
            <div class="mistake-explain">Tip: ${m.explain}</div>
          </div>
        `)
        .join("");
    } else {
      el.resReviewCard.style.display = "none";
      el.resReviewList.innerHTML = "";
    }

    showScreen("results");
  }

  // ---------- Scoring & Answer Recording ----------
  function recordAnswer(isCorrect, userAnswerStr, isTimeout = false) {
    const responseMs = Math.max(0, Date.now() - state.questionStartTime);
    const { text, answer: expected, explain, topic, diffKey, isReview, remaining } = state.currentQuestion;
    state.attemptCount += 1;
    state.totalResponseMs += responseMs;

    if (!state.sessionTopicStats[topic]) {
      state.sessionTopicStats[topic] = { correct: 0, total: 0 };
    }
    state.sessionTopicStats[topic].total += 1;

    if (isCorrect) {
      state.correctCount += 1;
      state.sessionTopicStats[topic].correct += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.wrongStreak = 0;

      const isQuick = state.questionTimeAllowed === null || responseMs <= state.questionTimeAllowed * 1000 * 0.7;

      // Update persistent Weak Facts store
      if (!state.isPlacement) {
        const progressData = loadStats();
        const wfIdx = progressData.weakFacts.findIndex((f) => f.text === text);
        if (!isQuick) {
          if (wfIdx >= 0) {
            progressData.weakFacts[wfIdx].streak = 0;
          } else {
            progressData.weakFacts.push({ text, answer: expected, explain, topic, diffKey, streak: 0 });
          }
          writeProgress(progressData);

          if (state.mode === "weak") {
            const sItem = state.weakSessionQueue.find((f) => f.text === text);
            if (sItem) sItem.streak = 0;
          }
        } else if (state.mode === "weak") {
          const sIdx = state.weakSessionQueue.findIndex((f) => f.text === text);
          if (sIdx >= 0) {
            state.weakSessionQueue[sIdx].streak = (state.weakSessionQueue[sIdx].streak || 0) + 1;
            if (state.weakSessionQueue[sIdx].streak >= 2) {
              state.weakSessionQueue.splice(sIdx, 1);
              if (wfIdx >= 0) {
                progressData.weakFacts.splice(wfIdx, 1);
                writeProgress(progressData);
              }
            } else {
              const [moved] = state.weakSessionQueue.splice(sIdx, 1);
              state.weakSessionQueue.push(moved);
              if (wfIdx >= 0) {
                progressData.weakFacts[wfIdx].streak = moved.streak;
                writeProgress(progressData);
              }
            }
          }
        }
      }

      if (responseMs <= 3000) {
        state.quickCorrectStreak += 1;
      } else {
        state.quickCorrectStreak = 0;
      }

      if (state.mode !== "daily" && isReview) {
        const nextRem = remaining - 1;
        if (nextRem > 0) {
          state.reviewQueue.push({
            text,
            answer: expected,
            explain,
            topic,
            diffKey,
            remaining: nextRem,
            wait: 2
          });
        }
      }

      let adaptNote = "";
      if (state.mode !== "daily" && state.mode !== "duel" && state.quickCorrectStreak >= 5) {
        state.quickCorrectStreak = 0;
        const curIdx = DIFFICULTY_ORDER.indexOf(state.adaptiveDiff);
        if (curIdx < DIFFICULTY_ORDER.length - 1) {
          state.adaptiveDiff = DIFFICULTY_ORDER[curIdx + 1];
          adaptNote = ` · ⬆ ${DIFFICULTIES[state.adaptiveDiff].label}!`;
        }
      }

      let msg;
      if (state.mode === "practice" && !state.practiceTimer) {
        msg = `✓ Correct!${adaptNote}`;
      } else {
        const timeAllowed = state.questionTimeAllowed || 10;
        const remRatio = Math.max(0, Math.min(1, state.questionTimeLeft / timeAllowed));
        const speedBonus = Math.round(100 * remRatio);
        const pts = 100 + speedBonus;
        state.rawPoints += pts;
        msg = `✓ +${pts} (100 + ${speedBonus} speed)${adaptNote}`;
      }

      playSound("correct");
      el.hudScorePill.classList.remove("bump");
      el.hudStreakPill.classList.remove("bump");
      void el.hudScorePill.offsetWidth;
      el.hudScorePill.classList.add("bump");
      el.hudStreakPill.classList.add("bump");

      state.sessionScoreLog.push(Math.round(state.rawPoints * (state.correctCount / state.attemptCount)));
      return { ok: true, message: msg };
    }

    state.sessionScoreLog.push(Math.round(state.rawPoints * (state.correctCount / state.attemptCount)));

    if (isTimeout) {
      state.timeoutCount += 1;
    } else {
      state.wrongCount += 1;
    }

    // Store wrong/timed-out question as a weak fact (streak reset to 0)
    if (!state.isPlacement) {
      const wfData = loadStats();
      const existingWf = wfData.weakFacts.find((f) => f.text === text);
      if (existingWf) {
        existingWf.streak = 0;
      } else {
        wfData.weakFacts.push({ text, answer: expected, explain, topic, diffKey, streak: 0 });
      }
      writeProgress(wfData);
      if (state.mode === "weak") {
        const sIdx = state.weakSessionQueue.findIndex((f) => f.text === text);
        if (sIdx >= 0) {
          state.weakSessionQueue[sIdx].streak = 0;
          const [moved] = state.weakSessionQueue.splice(sIdx, 1);
          state.weakSessionQueue.push(moved);
        }
      }
    }

    state.streak = 0;
    state.quickCorrectStreak = 0;
    state.wrongStreak += 1;

    if (state.mode !== "daily") {
      const existing = state.reviewQueue.find((item) => item.text === text);
      if (existing) {
        existing.remaining = 2;
        existing.wait = 1;
      } else {
        state.reviewQueue.push({
          text,
          answer: expected,
          explain,
          topic,
          diffKey,
          remaining: 2,
          wait: 1
        });
      }
    }

    state.sessionMistakes.push({
      text,
      answer: expected,
      userAnswer: userAnswerStr,
      explain,
      topic
    });

    let adaptNote = "";
    if (state.mode !== "daily" && state.mode !== "duel" && state.wrongStreak >= 2) {
      state.wrongStreak = 0;
      const curIdx = DIFFICULTY_ORDER.indexOf(state.adaptiveDiff);
      if (curIdx > 0) {
        state.adaptiveDiff = DIFFICULTY_ORDER[curIdx - 1];
        adaptNote = ` · ⬇ ${DIFFICULTIES[state.adaptiveDiff].label}`;
      }
    }

    const msg = isTimeout
      ? `⏱ Time's up! Answer: ${expected}${adaptNote}`
      : `✗ Answer: ${expected}${adaptNote}`;
    playSound("wrong");
    return { ok: false, message: msg, explain };
  }

  // ---------- Event Listeners ----------
  el.btnPickMode.addEventListener("click", () => el.modeModal.classList.add("visible"));
  el.btnCloseMode.addEventListener("click", () => el.modeModal.classList.remove("visible"));
  el.modeModal.addEventListener("click", (e) => {
    if (e.target === el.modeModal) el.modeModal.classList.remove("visible");
  });

  el.btnPickTopics.addEventListener("click", () => el.topicModal.classList.add("visible"));
  el.btnCloseTopic.addEventListener("click", () => el.topicModal.classList.remove("visible"));
  el.btnDoneTopic.addEventListener("click", () => el.topicModal.classList.remove("visible"));
  el.topicModal.addEventListener("click", (e) => {
    if (e.target === el.topicModal) el.topicModal.classList.remove("visible");
  });

  el.modePills.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-mode]");
    if (!pill) return;
    const mode = pill.dataset.mode;
    if (!MODES[mode]) return;
    state.mode = mode;
    el.modePills.querySelectorAll(".mode-pill").forEach((node) => {
      node.classList.toggle("active", node.dataset.mode === mode);
    });
    updateHomeSelectionUI();
    el.modeModal.classList.remove("visible");
    playSound("tap");
  });

  el.difficultyPills.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-diff]");
    if (!pill) return;
    const diff = pill.dataset.diff;
    if (!DIFFICULTIES[diff]) return;
    state.difficulty = diff;
    el.difficultyPills.querySelectorAll(".diff-pill").forEach((node) => {
      node.classList.toggle("active", node.dataset.diff === diff);
    });
    updateHomeSelectionUI();
  });

  el.topicPills.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-topic]");
    if (!pill) return;
    const topic = pill.dataset.topic;

    if (topic === "all") {
      state.topics = [...ALL_TOPICS];
    } else {
      const idx = state.topics.indexOf(topic);
      if (idx >= 0) {
        if (state.topics.length === 1) return; // keep at least 1 topic
        state.topics.splice(idx, 1);
      } else {
        state.topics.push(topic);
      }
    }

    const allSelected = state.topics.length === ALL_TOPICS.length;
    el.topicPills.querySelectorAll(".topic-pill").forEach((node) => {
      const t = node.dataset.topic;
      node.classList.toggle("active", t === "all" ? allSelected : state.topics.includes(t));
    });
    updateHomeSelectionUI();
  });

  el.btnPracticeTimer.addEventListener("click", () => {
    state.practiceTimer = !state.practiceTimer;
    updateHomeSelectionUI();
    playSound("tap");
  });

  el.btnNextQuestion.addEventListener("click", () => {
    if (state.currentScreen === "game" && state.awaitingNext) {
      setupCurrentQuestionRound();
    }
  });

  function usePowerup(type) {
    if (state.currentScreen !== "game" || state.mode !== "adventure" || state.paused || state.bubbleLocked) return;
    const data = loadStats();
    if ((data.powerups[type] || 0) <= 0) return;

    if (type === "freeze") {
      if (Date.now() < state.freezeUntil) return;
      data.powerups.freeze -= 1;
      state.freezeUntil = Date.now() + 5000;
      el.bubbleFeedback.textContent = "❄️ Time Frozen for 5s!";
      el.bubbleFeedback.className = "bubble-feedback correct";
    } else if (type === "fifty") {
      const wrongBubbles = state.bubbles.filter((b) => b.active && !b.isCorrect);
      const toRemove = Math.max(1, Math.floor(wrongBubbles.length / 2));
      for (let i = 0; i < toRemove && i < wrongBubbles.length; i += 1) {
        wrongBubbles[i].active = false;
        wrongBubbles[i].el.style.opacity = "0.18";
        wrongBubbles[i].el.style.pointerEvents = "none";
      }
      data.powerups.fifty -= 1;
      el.bubbleFeedback.textContent = "½ Removed half the wrong bubbles!";
      el.bubbleFeedback.className = "bubble-feedback correct";
    } else if (type === "second") {
      if (state.secondChanceActive) return;
      data.powerups.second -= 1;
      state.secondChanceActive = true;
      el.bubbleFeedback.textContent = "🛡️ 2nd Chance Shield Active!";
      el.bubbleFeedback.className = "bubble-feedback correct";
    }

    state.usedPowerupThisRun = true;
    writeProgress(data);
    playSound("tap");
    updateHUD();
  }

  el.puFreeze.addEventListener("click", () => usePowerup("freeze"));
  el.puFifty.addEventListener("click", () => usePowerup("fifty"));
  el.puSecond.addEventListener("click", () => usePowerup("second"));

  el.btnPlacement.addEventListener("click", startPlacementTest);
  el.btnSkipPlacement.addEventListener("click", () => finishPlacementTest(true));
  el.btnClosePlacement.addEventListener("click", () => el.placementModal.classList.remove("visible"));
  el.btnApplyPlacement.addEventListener("click", () => el.placementModal.classList.remove("visible"));
  el.placementModal.addEventListener("click", (e) => {
    if (e.target === el.placementModal) el.placementModal.classList.remove("visible");
  });

  el.btnExportBackup.addEventListener("click", () => {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      progress: loadStats(),
      settings: state.settings
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mathpop-backup-${getTodayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    el.backupStatus.textContent = "✓ Backup exported!";
    playSound("tap");
  });

  el.btnImportBackup.addEventListener("click", () => {
    el.inputImportBackup.value = "";
    el.inputImportBackup.click();
  });

  el.inputImportBackup.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || typeof parsed !== "object") throw new Error("Invalid");
        const cleanProgress = sanitizeProgress(parsed.progress || parsed);
        writeProgress(cleanProgress);
        if (parsed.settings && typeof parsed.settings === "object") {
          state.settings = { ...state.settings, ...parsed.settings };
          applySettings();
          saveSettings();
        }
        renderHomeStats();
        el.backupStatus.textContent = "✓ Backup restored!";
        playSound("correct");
      } catch {
        el.backupStatus.textContent = "✗ Invalid backup file";
        playSound("wrong");
      }
    };
    reader.readAsText(file);
  });

  el.btnStart.addEventListener("click", () => {
    if (state.mode === "adventure") {
      showScreen("adventure");
    } else {
      startGame();
    }
  });
  el.btnAdvHome.addEventListener("click", () => showScreen("home"));
  el.advTotalStars.addEventListener("click", () => {
    state.advHeaderTaps += 1;
    if (state.advHeaderTaps >= 5) {
      state.advHeaderTaps = 0;
      state.testUnlockAll = !state.testUnlockAll;
      renderAdventureMap();
    }
  });
  el.btnNextLevel.addEventListener("click", () => {
    if (state.adventureLevel < 30) {
      state.adventureLevel += 1;
      startGame();
    }
  });
  el.btnAdvMap.addEventListener("click", () => showScreen("adventure"));
  el.btnCloseAdvComplete.addEventListener("click", () => el.advCompleteModal.classList.remove("visible"));
  el.btnAdvCompleteMap.addEventListener("click", () => {
    el.advCompleteModal.classList.remove("visible");
    showScreen("adventure");
  });
  el.advCompleteModal.addEventListener("click", (e) => {
    if (e.target === el.advCompleteModal) el.advCompleteModal.classList.remove("visible");
  });
  el.advGrid.addEventListener("click", (e) => {
    const node = e.target.closest("[data-adv-level]");
    if (!node || node.disabled) return;
    state.adventureLevel = Number(node.dataset.advLevel);
    startGame();
  });
  el.btnEditGoal.addEventListener("click", () => {
    const stats = loadStats();
    el.inputGoalQ.value = stats.dailyGoal?.targetQuestions || 20;
    el.inputGoalAcc.value = stats.dailyGoal?.targetAccuracy || 80;
    el.goalModal.classList.add("visible");
  });
  el.btnCloseGoal.addEventListener("click", () => el.goalModal.classList.remove("visible"));
  el.goalModal.addEventListener("click", (e) => {
    if (e.target === el.goalModal) el.goalModal.classList.remove("visible");
  });
  el.btnSaveGoal.addEventListener("click", () => {
    const q = Math.max(5, Math.min(200, Math.round(Number(el.inputGoalQ.value) || 20)));
    const acc = Math.max(50, Math.min(100, Math.round(Number(el.inputGoalAcc.value) || 80)));
    const data = loadStats();
    data.dailyGoal = { targetQuestions: q, targetAccuracy: acc };
    writeProgress(data);
    el.goalModal.classList.remove("visible");
    renderHomeStats();
    playSound("tap");
  });
  el.btnOpenDash.addEventListener("click", () => showScreen("dashboard"));
  el.btnSettings.addEventListener("click", () => el.settingsModal.classList.add("visible"));
  el.btnCloseSettings.addEventListener("click", () => el.settingsModal.classList.remove("visible"));
  el.settingsModal.addEventListener("click", (e) => {
    if (e.target === el.settingsModal) el.settingsModal.classList.remove("visible");
  });
  el.toggleSound.addEventListener("click", () => {
    state.settings.sound = !state.settings.sound;
    applySettings();
    saveSettings();
    playSound("tap");
  });
  el.toggleTheme.addEventListener("click", () => {
    state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
    applySettings();
    saveSettings();
    playSound("tap");
  });
  el.toggleLargeText.addEventListener("click", () => {
    state.settings.largeText = !state.settings.largeText;
    applySettings();
    saveSettings();
    playSound("tap");
  });
  el.toggleRelaxedTimer.addEventListener("click", () => {
    state.settings.relaxedTimer = !state.settings.relaxedTimer;
    applySettings();
    saveSettings();
    playSound("tap");
  });
  el.toggleReducedMotion.addEventListener("click", () => {
    state.settings.reducedMotion = !state.settings.reducedMotion;
    applySettings();
    saveSettings();
    playSound("tap");
  });

  el.btnQuit.addEventListener("click", quitGame);
  el.btnPause.addEventListener("click", pauseGame);
  el.btnRestart.addEventListener("click", startGame);
  el.btnResume.addEventListener("click", resumeGame);
  el.btnPauseRestart.addEventListener("click", startGame);
  el.btnPauseQuit.addEventListener("click", quitGame);
  el.btnDuelP2.addEventListener("click", startDuelPlayer2);
  el.btnDuelQuit.addEventListener("click", quitGame);
  el.btnFinishPractice.addEventListener("click", endGame);
  el.btnPlayAgain.addEventListener("click", startGame);
  el.btnResDash.addEventListener("click", () => showScreen("dashboard"));
  el.btnHome.addEventListener("click", () => showScreen("home"));
  el.btnDashHome.addEventListener("click", () => showScreen("home"));
  el.dashMissions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-claim-mission]");
    if (!btn || btn.disabled) return;
    const id = btn.dataset.claimMission;
    const mission = WEEKLY_MISSIONS.find((m) => m.id === id);
    if (!mission) return;
    const data = loadStats();
    const wk = getWeekKey();
    if (data.weekly.weekKey !== wk) return;
    if ((data.weekly[mission.field] || 0) < mission.target) return;
    if (data.weekly.claimed.includes(id)) return;
    data.weekly.claimed.push(id);
    data.coins = (data.coins || 0) + mission.reward;
    writeProgress(data);
    playSound("combo3");
    renderDashboard();
    renderHomeStats();
  });

  el.btnClearMistakes.addEventListener("click", () => {
    const data = loadStats();
    data.mistakes = [];
    writeProgress(data);
    renderDashboard();
  });

  document.addEventListener("keydown", (e) => {
    if (el.modeModal.classList.contains("visible")) {
      if (e.key === "Escape") el.modeModal.classList.remove("visible");
      return;
    }
    if (el.topicModal.classList.contains("visible")) {
      if (e.key === "Escape") el.topicModal.classList.remove("visible");
      return;
    }
    if (el.shopModal.classList.contains("visible")) {
      if (e.key === "Escape") el.shopModal.classList.remove("visible");
      return;
    }
    if (el.onboardingModal.classList.contains("visible")) {
      if (e.key === "Escape") closeOnboarding();
      return;
    }
    if (el.goalModal.classList.contains("visible")) {
      if (e.key === "Escape") el.goalModal.classList.remove("visible");
      return;
    }
    if (el.settingsModal.classList.contains("visible")) {
      if (e.key === "Escape") el.settingsModal.classList.remove("visible");
      return;
    }
    if (state.currentScreen !== "game") return;
    if (e.key === "p" || e.key === "P") {
      e.preventDefault();
      if (state.paused) resumeGame();
      else pauseGame();
      return;
    }
    if (state.paused) {
      if (e.key === "Escape") resumeGame();
      return;
    }
    if (state.awaitingNext && e.key === "Enter") {
      e.preventDefault();
      setupCurrentQuestionRound();
      return;
    }
    if (e.key >= "1" && e.key <= "6") {
      const idx = Number(e.key) - 1;
      if (idx < state.bubbles.length) {
        handleBubbleTap(state.bubbles[idx]);
      }
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.currentScreen === "game" && !state.paused) {
      pauseGame();
    }
  });

  function renderOnboardStep() {
    const step = ONBOARD_STEPS[state.onboardStep];
    el.onboardIcon.textContent = step.icon;
    el.onboardTitle.textContent = step.title;
    el.onboardDesc.textContent = step.desc;
    el.btnOnboardNext.textContent = state.onboardStep === ONBOARD_STEPS.length - 1 ? "Let's Play!" : "Next →";
    el.onboardDots.querySelectorAll(".onboard-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === state.onboardStep);
    });
  }

  function openOnboarding(force = false) {
    try {
      if (!force && localStorage.getItem(ONBOARD_KEY) === "1") return;
    } catch {
      if (!force) return;
    }
    state.onboardStep = 0;
    renderOnboardStep();
    el.onboardingModal.classList.add("visible");
  }

  function closeOnboarding() {
    el.onboardingModal.classList.remove("visible");
    try {
      localStorage.setItem(ONBOARD_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }

  function renderShop() {
    const data = loadStats();
    el.shopCoins.textContent = data.coins || 0;

    el.shopStyles.innerHTML = BUBBLE_STYLES.map((s) => {
      const owned = data.unlockedStyles.includes(s.id);
      const equipped = data.equippedStyle === s.id;
      const sub = equipped ? "Equipped" : owned ? "Tap to equip" : `${s.cost} 🪙`;
      return `
        <button class="shop-item ${equipped ? "equipped" : ""}" type="button" data-shop-style="${s.id}">
          <span>${s.name}</span>
          <span class="shop-item-sub">${sub}</span>
        </button>
      `;
    }).join("");

    el.shopAvatars.innerHTML = AVATARS.map((a) => {
      const owned = data.unlockedAvatars.includes(a.id);
      const equipped = data.equippedAvatar === a.id;
      const sub = equipped ? "Equipped" : owned ? "Tap to equip" : `${a.cost} 🪙`;
      return `
        <button class="shop-item ${equipped ? "equipped" : ""}" type="button" data-shop-avatar="${a.id}">
          <span style="font-size:1.3rem;">${a.icon}</span>
          <span>${a.name}</span>
          <span class="shop-item-sub">${sub}</span>
        </button>
      `;
    }).join("");
  }

  el.btnShop.addEventListener("click", () => {
    renderShop();
    el.shopModal.classList.add("visible");
  });
  el.btnCloseShop.addEventListener("click", () => el.shopModal.classList.remove("visible"));
  el.shopModal.addEventListener("click", (e) => {
    if (e.target === el.shopModal) el.shopModal.classList.remove("visible");
  });
  el.shopStyles.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-shop-style]");
    if (!btn) return;
    const id = btn.dataset.shopStyle;
    const item = BUBBLE_STYLES.find((s) => s.id === id);
    if (!item) return;
    const data = loadStats();
    if (data.unlockedStyles.includes(id)) {
      data.equippedStyle = id;
    } else if ((data.coins || 0) >= item.cost) {
      data.coins -= item.cost;
      data.unlockedStyles.push(id);
      data.equippedStyle = id;
    } else {
      return;
    }
    writeProgress(data);
    playSound("tap");
    renderShop();
    renderHomeStats();
  });
  el.shopAvatars.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-shop-avatar]");
    if (!btn) return;
    const id = btn.dataset.shopAvatar;
    const item = AVATARS.find((a) => a.id === id);
    if (!item) return;
    const data = loadStats();
    if (data.unlockedAvatars.includes(id)) {
      data.equippedAvatar = id;
    } else if ((data.coins || 0) >= item.cost) {
      data.coins -= item.cost;
      data.unlockedAvatars.push(id);
      data.equippedAvatar = id;
    } else {
      return;
    }
    writeProgress(data);
    playSound("tap");
    renderShop();
    renderHomeStats();
  });

  el.btnTutorial.addEventListener("click", () => openOnboarding(true));
  el.btnOnboardSkip.addEventListener("click", closeOnboarding);
  el.btnOnboardNext.addEventListener("click", () => {
    playSound("tap");
    if (state.onboardStep < ONBOARD_STEPS.length - 1) {
      state.onboardStep += 1;
      renderOnboardStep();
    } else {
      closeOnboarding();
    }
  });
  el.onboardingModal.addEventListener("click", (e) => {
    if (e.target === el.onboardingModal) closeOnboarding();
  });

  window.addEventListener("resize", () => {
    if (el.bubbleField) {
      state.fieldW = el.bubbleField.clientWidth || 320;
      state.fieldH = el.bubbleField.clientHeight || 360;
    }
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  // Initialize Home
  migrateOldStorage();
  loadSettings();
  renderHomeStats();
  updateHomeSelectionUI();
  openOnboarding(false);
})();
