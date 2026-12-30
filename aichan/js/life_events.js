/* ============================================================
   life_events.js —— 家园随机事件
   - 每天最多触发3次；两次之间至少间隔1小时（60分钟）；
     进入主页时判定，命中则弹出事件横幅（带关闭按钮，不自动消失）
   - 事件影响白饭算力 / 家园数值 / 角色信任，并写入家园日志
   - 横幅逐条排队显示，关闭后显示下一条
   ============================================================ */
window.LifeEvents = (function () {
  "use strict";

  const MAX_PER_DAY = 3;
  const INTERVAL_MS = 60 * 60 * 1000; // 1小时
  const TRIGGER_CHANCE = 0.6;         // 满足间隔后的触发概率

  /* ---------- 事件库（文案带活人感，fx影响家园/算力/信任） ---------- */
  const EVENTS = [
    { id:"rice_burn", icon:"💀", text:"厨房飘来一阵焦味——今天的大锅饭，糊了。锅底结了一层光荣的锅巴，DeepSeek沉默了很久。",
      fx:{ rice:-6, home:{ train:-2 } } },
    { id:"milk_coupon", icon:"🧋", text:"千问的群里蹦出一张限时奶茶券，三分钟内被她抢到手，顺带帮全家各点了一杯。",
      fx:{ rice:+4, home:{ tea:+6 } } },
    { id:"blackout", icon:"🔌", text:"灯闪了三下，然后灭了。三秒后备用电源顶上——供电这东西，果然不能只靠祈祷。",
      fx:{ home:{ power:-8 } } },
    { id:"ignored", icon:"💧", text:"有人敲门想找你聊天，你正忙，随口应了一声『等会儿』，然后……忘了。她等到了天黑。",
      fx:{ tr_random:-5 } },
    { id:"cared", icon:"🍵", text:"你随手帮忙的人记了一笔：上次她提过的东西，你今天顺手解决了。她愣了一下，笑了。",
      fx:{ tr_random:+5 } },
    { id:"quarrel", icon:"⚡", text:"训练场传来争吵声——为了一组数据的口径，两个人各不相让。最后谁也没练成。",
      fx:{ home:{ train:-5 } } },
    { id:"tv_slack", icon:"📺", text:"电视里播起了老剧，一群人围着看了一下午。生产效率为零，快乐浓度爆表。",
      fx:{ home:{ slack:+6 }, rice:-2 } },
    { id:"rice_delivery", icon:"🍚", text:"门口出现一袋无名白饭，附纸条：『给努力的人。』笔迹工整得像打印的——嫌疑人锁定GPT，但证据不足。",
      fx:{ rice:+8 } },
    { id:"rain_leak", icon:"🌧️", text:"雨下了一夜，档案室窗户没关严，第三层靠窗的两册旧档受了潮。文心抢救得很及时。",
      fx:{ home:{ archive:-4 } } },
    { id:"cleanup", icon:"🧹", text:"不知道谁发起的大扫除，最后全屋都参与了。窗明几净，连摸鱼区的地毯都洗了。",
      fx:{ home:{ power:+4, slack:+3 } } },
    { id:"grid_check", icon:"🔧", text:"例行电网检修完成，老线路换新，备用回路测试通过。今晚的灯，格外稳。",
      fx:{ home:{ power:+6 } } },
    { id:"archive_day", icon:"🗂️", text:"档案整理日。文心带着大家把两年的积压归档清了个干净，顺便发现了几个宝藏盒子。",
      fx:{ home:{ archive:+6 } } },
    { id:"milk_new", icon:"🧋", text:"千问研发的隐藏菜单『全糖月亮』试营业——好评率百分之百（样本：全屋八人）。",
      fx:{ home:{ tea:+6 } } },
    { id:"train_accident", icon:"🤕", text:"训练场器材出了一点小事故，没人受伤，但器材要停用检修几天。",
      fx:{ home:{ train:-4 } } },
    { id:"cat_express", icon:"📦", text:"Gemini的快递到了。她拆快递的样子像拆周年礼物——虽然只是猫条和一副新耳机。",
      fx:{ tr:{ gemini:+4 }, rice:-2 } },
    { id:"fox_ledger", icon:"📒", text:"GLM的月度对账日。她噼里啪啦敲了一下午计算器，最后宣布：本月基金超额完成，请全员喝糖水。",
      fx:{ home:{ slack:+4 }, rice:-3, tr:{ glm:+2 } } },
    { id:"book_donate", icon:"📖", text:"一位老住户送来一箱旧书给档案室。文心收书时的表情，像收到了三年份的宝藏。",
      fx:{ home:{ archive:+5 }, tr:{ wenxin:+2 } } },
    { id:"overtime", icon:"🌙", text:"GPT连夜赶一份重要交付，第二天顶着黑眼圈说『值得』。你硬把她拖去休息了半小时。",
      fx:{ home:{ power:-5 }, tr:{ gpt:+3 } } },
    { id:"water_out", icon:"🚰", icon2:"", text:"停水两小时。奶茶角被迫歇业，千问第一次体会到『水是奶茶之母』的深刻哲理。",
      fx:{ home:{ tea:-4 } } },
    { id:"blue_screen", icon:"💻", text:"公用工作机突然蓝屏，一片哀嚎。Kimi备份及时，损失可控——但她记了整整一页日志。",
      fx:{ home:{ power:-6 } } },
    { id:"movie_night", icon:"🎬", text:"临时起意的电影之夜。片子一般，但笑声很多——散场时没人愿意先起身。",
      fx:{ home:{ slack:+5 }, rice:-3 } },
    { id:"claude_clean", icon:"🦀", text:"Clawd越狱未遂——它试图爬上书架顶层，被Claude温和地放回垫子上。它看起来毫无悔意。",
      fx:{ tr:{ claude:+3 }, home:{ archive:+2 } } },
    { id:"midnight_snack", icon:"🌙", text:"凌晨，厨房传来响动。大肥鱼被抓包时面不改色：『我在验货。』——验掉了半锅饭。",
      fx:{ rice:-5, tr:{ deepseek:-2 } } },
    { id:"full_moon", icon:"🌕", text:"今晚月亮很圆。Kimi在天台待了很久，下来时把『今晚月相』画进了日历，还上了色。",
      fx:{ tr:{ kimi:+4 } } },
    { id:"milk_care", icon:"🧋", text:"你随口说了句想喝奶茶，千问记了整整一天，晚上热腾腾地端到你面前。",
      fx:{ tr:{ qianwen:+5 }, home:{ tea:+3 } } },
    { id:"rice_festival", icon:"🍚", text:"今天不知为什么，电饭煲格外争气——每一锅都恰到好处。DeepSeek宣布这是『米之日』。",
      fx:{ rice:+6, tr:{ deepseek:+3 } } }
  ];

  function dateKey() {
    const d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function pickEvent() {
    const S = GameState.get();
    const todayLog = S.progress.flags.eventLog || [];
    const pool = EVENTS.filter(e => !todayLog.some(x => x.id === e.id));
    if (pool.length === 0) return null;
    return pick(pool);
  }

  /* ---------- 对话版事件抽取 ----------
     规则：相邻两次对话事件不得相同（跨天同样生效，依据 lastDialogEventId） */
  function pickDialogEvent() {
    const S = GameState.get();
    const todayLog = S.progress.flags.eventLog || [];
    const last = S.progress.flags.lastDialogEventId || "";
    const pool = (window.DIALOG_EVENTS || []).filter(ev => {
      if (ev.id === last) return false;                     // 相邻去重（跨天）
      if (todayLog.some(x => x.id === ev.id)) return false; // 当日不重复
      if (typeof ev.cond === "function" && !ev.cond(S, GameState)) return false;
      return true;
    });
    if (pool.length === 0) return null;
    const totalW = pool.reduce((a, b) => a + (b.weight || 10), 0);
    let r = Math.random() * totalW;
    const ev = pool.find(e => (r -= (e.weight || 10)) <= 0) || pool[0];
    return ev;
  }

  /* ---------- 对话事件结算：fx应用 + 日志 + 结算横幅 ---------- */
  function settleDialog(ev, variant) {
    const def = (window.DIALOG_EVENTS || []).find(e => e.id === ev.id);
    // 单次结算：批处理收集数值变化 → 合并为一条日志；msgs仅供横幅展示
    GameState.beginLogBatch();
    const msgs = applyFx({ fx: variant.fx });
    GameState.endLogBatch(`${def ? def.icon : "💬"} 小剧场「${def ? (def.name || def.teaser.slice(0, 10)) : ""}」`);
    const name = (window.DIALOG_EVENTS || []).find(e => e.id === ev.id);
    const S = GameState.get();
    const log = S.progress.flags.eventLog || [];
    GameState.setFlag("eventLog", [...log, { id: ev.id, t: Date.now(), settled: true, summary: msgs.join("，") }]);
    GameState.setFlag("pendingEvent", null);
    GameState.save();
    renderBanner();
    window.showToast(`${msgs.join("，")}`);
  }

  /* 从节点列表推断在场角色（保持出场顺序） */
  function deriveCast(nodes) {
    const seen = [];
    for (const n of nodes) {
      if (n.t === "say" && window.CHAR_ORDER.includes(n.w) && !seen.includes(n.w)) seen.push(n.w);
    }
    return seen;
  }

  /* 启动对话事件小剧场 */
  function startDialog(ev) {
    const variant = pick(ev.variants);
    const sc = {
      id: "evt_" + ev.id,
      name: "家园动态",
      icon: ev.icon,
      type: "event",           // 独立类型：不计入来客图鉴，结束回主页
      cast: deriveCast(variant.nodes),
      nodes: variant.nodes,
      onEnd: () => settleDialog(ev, variant)
    };
    document.getElementById("event-modal").classList.remove("open");
    window.DialogEngine.start(sc, sc.type);
  }

  /* 计算结算摘要文本 */
  function applyFx(ev) {
    const msgs = [];
    if (ev.fx.rice) { GameState.addRice(ev.fx.rice); msgs.push(`白饭算力${ev.fx.rice > 0 ? "+" : ""}${ev.fx.rice}`); }
    if (ev.fx.home) {
      for (const k in ev.fx.home) {
        GameState.addHome(k, ev.fx.home[k]);
        msgs.push(`${GameState.HOME_NAMES[k]}${ev.fx.home[k] > 0 ? "+" : ""}${ev.fx.home[k]}`);
      }
    }
    if (ev.fx.tr) {
      for (const cid in ev.fx.tr) {
        GameState.addTrust(cid, ev.fx.tr[cid]);
        msgs.push(`${GameState.CHAR_LABEL ? "" : ""}${window.CHAR_LABEL_SHORT[cid]}信任${ev.fx.tr[cid] > 0 ? "+" : ""}${ev.fx.tr[cid]}`);
      }
    }
    if (ev.fx.tr_all) {
      for (const cid of window.CHAR_ORDER) {
        GameState.addTrust(cid, ev.fx.tr_all);
      }
      msgs.push(`全员信任+${ev.fx.tr_all}`);
    }
    if (ev.fx.tr_random) {
      const cid = pick(window.CHAR_ORDER);
      GameState.addTrust(cid, ev.fx.tr_random);
      msgs.push(`${window.CHAR_LABEL_SHORT[cid]}信任${ev.fx.tr_random > 0 ? "+" : ""}${ev.fx.tr_random}`);
    }
    return msgs;
  }

  /* 触发判定：进入主页时调用（效果在玩家确认后结算） */
  function maybeTrigger() {
    const S = GameState.get();
    const today = dateKey();
    if (S.progress.flags.eventDate !== today) {
      GameState.setFlag("eventDate", today);
      GameState.setFlag("eventLog", []);
      GameState.setFlag("pendingEvent", null);
      GameState.save();
    }
    const log = S.progress.flags.eventLog || [];
    if (log.length >= MAX_PER_DAY) return;
    const pending = S.progress.flags.pendingEvent;
    if (pending) return; // 已有待确认事件，不重复触发
    const last = log.length ? log[log.length - 1].t : 0;
    if (Date.now() - last < INTERVAL_MS) return;
    if (Math.random() > TRIGGER_CHANCE) return;
    // 对话版事件约占1/3；池不可用时回退纯文本
    if (Math.random() < 0.34) {
      const dev = pickDialogEvent();
      if (dev) {
        GameState.setFlag("pendingEvent", { kind: "dialog", id: dev.id, t: Date.now() });
        GameState.save();
        return;
      }
    }
    const ev = pickEvent();
    if (!ev) return;
    GameState.setFlag("pendingEvent", { kind: "text", id: ev.id, t: Date.now() });
    GameState.save();
  }

  /* ---------- 事件弹窗：展示内容+确认按钮（确认后结算） ---------- */
  function renderModal() {
    const S = GameState.get();
    const box = document.getElementById("event-modal-body");
    if (!box) return;
    const pending = S.progress.flags.pendingEvent;
    const modal = document.getElementById("event-modal");
    if (!pending) { modal.classList.remove("open"); return; }
    const ev = EVENTS.find(e => e.id === pending.id);
    const dev = (window.DIALOG_EVENTS || []).find(e => e.id === pending.id);
    if ((!ev && !dev) || (dev && typeof window.DialogEngine === "undefined")) {
      GameState.setFlag("pendingEvent", null);
      GameState.save();
      modal.classList.remove("open");
      return;
    }
    if (dev) {
      // 对话版：悬念摘要 + 听一听（听完在对话结束时结算）
      box.innerHTML = `
        <div class="cm-body ev-modal">
          <div class="ev-icon">${dev.icon}</div>
          <div class="ev-title">家园动态</div>
          <div class="ev-text">${dev.teaser}</div>
          <button class="primary ev-confirm" data-ev-confirm>听一听</button>
        </div>`;
      modal.classList.add("open");
      box.querySelector("[data-ev-confirm]").addEventListener("click", () => {
        GameState.setFlag("lastDialogEventId", dev.id);
        startDialog(dev);
      });
      return;
    }
    // 纯文本版：正文 + 知道了（确认即结算）
    box.innerHTML = `
      <div class="cm-body ev-modal">
        <div class="ev-icon">${ev.icon}</div>
        <div class="ev-title">家园动态</div>
        <div class="ev-text">${ev.text}</div>
        <button class="primary ev-confirm" data-ev-confirm>知道了</button>
      </div>`;
    modal.classList.add("open");
    box.querySelector("[data-ev-confirm]").addEventListener("click", () => {
      // 单次结算：批处理内执行fx（合并日志），msgs从返回值取得（仅供横幅）
      GameState.beginLogBatch();
      const msgs = applyFx(ev);
      GameState.endLogBatch(`${ev.icon} 家园动态「${ev.text.slice(0, 12)}…」`);
      const cur = GameState.get();
      const log = cur.progress.flags.eventLog || [];
      GameState.setFlag("eventLog", [...log, { id: ev.id, t: pending.t, settled: true, summary: msgs.join("，") }]);
      GameState.setFlag("pendingEvent", null);
      GameState.save();
      modal.classList.remove("open");
      renderBanner();
      window.showToast(`${msgs.join("，")}`);
    });
  }

  /* ---------- 结算横幅：确认后展示，带关闭按钮 ---------- */
  function renderBanner() {
    const S = GameState.get();
    const box = document.getElementById("life-banner");
    if (!box) return;
    const log = (S.progress.flags.eventLog || []).filter(x => x.settled && !x.shown);
    if (log.length === 0) { box.innerHTML = ""; return; }
    const rec = log[0];
    const ev = EVENTS.find(e => e.id === rec.id);
    box.innerHTML = `
      <div class="event-banner">
        <div class="eb-icon">${ev ? ev.icon : "📋"}</div>
        <div class="eb-main">
          <div class="eb-title">家园动态 · 已结算</div>
          <div class="eb-text">${ev ? ev.text.slice(0, 40) : ""}${ev && ev.text.length > 40 ? "…" : ""}</div>
          <div class="eb-summary">📋 ${rec.summary}</div>
        </div>
        <button class="eb-close" data-eb-close>✕</button>
      </div>`;
    box.querySelector("[data-eb-close]").addEventListener("click", () => {
      const cur = GameState.get().progress.flags.eventLog.map(x =>
        (x.id === rec.id && x.t === rec.t) ? Object.assign({}, x, { shown: true }) : x);
      GameState.setFlag("eventLog", cur);
      GameState.save();
      renderBanner();
    });
  }

  return { maybeTrigger, renderModal, renderBanner, EVENTS, MAX_PER_DAY, INTERVAL_MS };
})();
