/* ============================================================
   scene_api.js —— 剧情注册接口（扩展入口）
   ------------------------------------------------------------
   后续增加剧情时，无需改动引擎与列表代码，只需：
   1. 新建 js/scenes_xxx.js 数据文件，并在 index.html 中
      在 daily.js 之前引入；
   2. 文件内调用 registerDailyScene({...}) 注册场景，
      或调用 registerDailyPack({scenes:[...], events:[...]}) 批量注册；
   3. 随机事件用 registerRandomEvent({...}) 注册。

   场景数据结构：
   {
     id: "d_xxx",                 // 全局唯一id，d_ 开头
     section: "饮食起居",          // 分组名（建议在 SECTION_ORDER 内）
     name: "场景名",
     desc: "一句话简介",
     icon: "🥣",                  // 列表图标
     cast: ["gpt", ...],          // 在场角色id（characters.js 的 key）
     unlock: (S)=>true,           // 可选，解锁条件（S=GameState.get()）
     hint: "解锁提示文案",          // 可选，未解锁时展示
     variants: {                  // 随机变体：每次进入随机抽取，避免连续重复
       keyA: [ ...nodes ],
       keyB: [ ...nodes ],
     },
     nodes: [ ...nodes ],         // 与 variants 二选一（固定剧情）
   }

   对话节点（nodes）结构：
   { t:"say",  w:"角色id", s:"台词" }                 // 角色发言
   { t:"narr", s:"旁白文本" }                        // 旁白
   { t:"sys",  s:"系统提示" }                        // 状态变化提示
   { t:"event_slot" }                               // 随机事件插槽（引擎按权重插入）
   { t:"choice", opts:[{ label, tag?, fx?, reply?:[...nodes] }] }
       // fx 效果对象：
       //   tr:{charId:±n}  单角色信任     tr_all:±n 全员信任
       //   rice:±n 白饭算力   clue:"线索id"  lock:±n 封锁等级
       //   home:{tea:±n,...} 家园完整度     flag:{k:v} 剧情标记
   { t:"end" }                                      // 场景结束
   ============================================================ */

window.DAILY_SCENES = [];
window.RANDOM_EVENTS = [];

/* 分组显示顺序（新增分组请加在这里） */
window.SECTION_ORDER = [
  "饮食起居", "学习工作", "摸鱼日常", "夜话档案", "多人喜剧", "风雨前夜"
];

function upsertById(list, item) {
  const idx = list.findIndex(x => x.id === item.id);
  if (idx >= 0) list[idx] = item; else list.push(item);
}

window.registerDailyScene = function (scene) {
  if (!scene || !scene.id || !scene.name) {
    console.warn("[scene_api] 场景缺少 id/name，已跳过", scene);
    return false;
  }
  if (!scene.variants && !scene.nodes) {
    console.warn("[scene_api] 场景 " + scene.id + " 缺少 variants/nodes，已跳过");
    return false;
  }
  scene.section = scene.section || "多人喜剧";
  upsertById(window.DAILY_SCENES, scene);
  return true;
};

window.registerRandomEvent = function (ev) {
  if (!ev || !ev.id || !ev.nodes) {
    console.warn("[scene_api] 随机事件缺少 id/nodes，已跳过", ev);
    return false;
  }
  ev.weight = ev.weight || 10;
  upsertById(window.RANDOM_EVENTS, ev);
  return true;
};

window.registerDailyPack = function (pack) {
  if (!pack) return;
  (pack.scenes || []).forEach(registerDailyScene);
  (pack.events || []).forEach(registerRandomEvent);
};
