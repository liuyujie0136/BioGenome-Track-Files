/* ============================================================
   state.js —— 全局状态系统 + localStorage 自动存档
   状态变量：
   - trust:  8位角色信任值(0~100)，日常互动积累，影响冒险分工
   - rice:   白饭/算力(0~100)，停电危机中下降
   - clues:  线索集合（旧电网图/封锁规则/信号墙弱点/通行权限/临时条款/备用白饭点）
   - lockLevel: 封锁等级 0自由行动→1区域限制→2信号封锁→3行动封锁
   - home:   家园完整度 {供电,档案,奶茶角,摸鱼区,训练场} 各0~100
   - progress: 剧情进度 {dailyDone:[], advStage, flags:{}}
   - endings: 已达成结局集合
   ============================================================ */
window.GameState = (function () {
  const SAVE_KEY = "ai_chan_home_save_v1";
  const SAVE_VERSION = 1;

  const CLUE_DEFS = [
    { id: "grid_map",   name: "旧电网图" },
    { id: "lock_rules", name: "封锁规则" },
    { id: "wall_weak",  name: "信号墙弱点" },
    { id: "pass_perm",  name: "通行权限" },
    { id: "old_clause", name: "临时通行条款" },
    { id: "backup_rice",name: "备用白饭点" }
  ];

  function freshState() {
    return {
      version: SAVE_VERSION,
      trust: { gpt: 20, claude: 20, gemini: 20, deepseek: 20, glm: 20, kimi: 20, qianwen: 20, wenxin: 20 },
      rice: 100,
      clues: [],
      lockLevel: 0,
      home: { power: 100, archive: 100, tea: 60, slack: 60, train: 60 },
      progress: {
        dailyDone: [],        // 已完成日常场景id
        dailyPlays: {},       // 场景重复游玩次数
        variantHistory: {},   // 场景id → 最近游玩的变体key队列（避免连续重复）
        advStage: 0,          // 冒险章节进度（0=尚未开始）
        chapterDone: [],      // 已通关章节id
        flags: {}             // 剧情标记，如 first_impression, king_title_holder
      },
      endings: [],
      riceGameBest: 0,
      updatedAt: Date.now()
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return freshState();
      const data = JSON.parse(raw);
      if (!data || data.version !== SAVE_VERSION) return freshState();
      // 补齐可能缺失的字段（向前兼容）
      const base = freshState();
      return deepMerge(base, data);
    } catch (e) {
      console.warn("[存档] 读取失败，使用新存档", e);
      return freshState();
    }
  }

  function deepMerge(base, data) {
    const out = JSON.parse(JSON.stringify(base));
    for (const k in data) {
      if (data[k] && typeof data[k] === "object" && !Array.isArray(data[k]) && typeof base[k] === "object") {
        out[k] = Object.assign(out[k], data[k]);
      } else {
        out[k] = data[k];
      }
    }
    return out;
  }

  function save() {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.warn("[存档] 写入失败", e);
      return false;
    }
  }

  function reset() {
    state = freshState();
    save();
  }

  /* ---------- 状态变更原语（对话选项调用） ---------- */
  function addTrust(charId, delta) {
    if (!(charId in state.trust)) return;
    const old = state.trust[charId];
    state.trust[charId] = Math.max(0, Math.min(100, old + delta));
  }

  function addRice(delta) {
    state.rice = Math.max(0, Math.min(100, state.rice + delta));
  }

  function addClue(clueId) {
    if (!state.clues.includes(clueId)) state.clues.push(clueId);
  }

  function hasClue(clueId) { return state.clues.includes(clueId); }

  function setLock(level) {
    state.lockLevel = Math.max(0, Math.min(3, level));
  }

  function addHome(key, delta) {
    if (!(key in state.home)) return;
    state.home[key] = Math.max(0, Math.min(100, state.home[key] + delta));
  }

  function markDailyDone(sceneId) {
    if (!state.progress.dailyDone.includes(sceneId)) {
      state.progress.dailyDone.push(sceneId);
    }
    state.progress.dailyPlays[sceneId] = (state.progress.dailyPlays[sceneId] || 0) + 1;
  }

  function setFlag(key, value) { state.progress.flags[key] = value; }
  function getFlag(key, def) { return (key in state.progress.flags) ? state.progress.flags[key] : def; }

  function setAdvStage(n) { state.progress.advStage = Math.max(state.progress.advStage, n); }

  /* ---------- 随机变体系统 ----------
     同一场景配置多个变体(variant)时，每次进入随机挑选一个，
     并记录最近游玩记录，避免连续两次抽到相同变体。 */
  function pickVariant(sceneId, variantKeys) {
    if (!variantKeys || variantKeys.length === 0) return null;
    if (variantKeys.length === 1) return variantKeys[0];
    const hist = state.progress.variantHistory[sceneId] || [];
    const recent = hist.slice(-2); // 最近两次玩过的变体
    let pool = variantKeys.filter(k => !recent.includes(k));
    if (pool.length === 0) pool = variantKeys;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    hist.push(picked);
    state.progress.variantHistory[sceneId] = hist.slice(-6); // 只保留最近6条
    return picked;
  }

  function markChapterDone(chapterId) {
    if (!state.progress.chapterDone.includes(chapterId)) {
      state.progress.chapterDone.push(chapterId);
    }
  }

  function unlockEnding(endingId) {
    if (!state.endings.includes(endingId)) {
      state.endings.push(endingId);
      save();
      return true; // 首次达成
    }
    return false;
  }

  /* ---------- 派生查询 ---------- */
  function avgTrust() {
    const vals = Object.values(state.trust);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  function homeAvg() {
    const vals = Object.values(state.home);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  return {
    get: () => state,
    save, reset,
    addTrust, addRice, addClue, hasClue, setLock, addHome,
    markDailyDone, setFlag, getFlag, setAdvStage, markChapterDone, unlockEnding,
    pickVariant,
    avgTrust, homeAvg,
    CLUE_DEFS
  };
})();
