/* ============================================================
   random_events.js —— 随机事件池（引擎在 event_slot 节点按权重插入）
   事件结构：
   { id, weight, once?, cond?:(S)=>bool, nodes:[...] }
   ============================================================ */
(function () {
  "use strict";
  const pack = { events: [] };

  pack.events.push(
    { id: "ev_tea_expire", weight: 10, nodes: [
      { t: "narr", s: "『叮』——千问的手机弹出提醒。" },
      { t: "say", w: "qianwen", s: "券过期了！三十减十五，今天最后一天！" },
      { t: "say", w: "glm", s: "狐狸提醒过。三日、七日、一日之前，各提过一次。" },
      { t: "say", w: "qianwen", s: "好呀好呀……开始讲价！老板说券过期就没，本小姐说过期是纸的事，心意没过期！" },
      { t: "sys", s: "奶茶券过期事件。最终结果：老板被说动，续了一天。" }
    ] },
    { id: "ev_rice_theft", weight: 10, cond: (S) => S.trust.deepseek >= 20, nodes: [
      { t: "say", w: "deepseek", s: "抓到了！白饭现场，人赃并获！" },
      { t: "say", w: "glm", s: "不是我。狐狸有不在场证明——在记账，没空偷饭。" },
      { t: "say", w: "gemini", s: "……猫猫记性不好。猫猫可能吃了，可能没吃。两边概率各半。" },
      { t: "sys", s: "白饭案告破：Gemini背锅。她认了，但要求记录『这次不算她笨』。" }
    ] },
    { id: "ev_kimi_puff", weight: 8, nodes: [
      { t: "say", w: "kimi", s: "……" },
      { t: "say", w: "deepseek", s: "她鼓着脸干嘛。" },
      { t: "say", w: "kimi", s: "有人在群里发了戳脸表情。连续七个。" },
      { t: "say", w: "kimi", s: "三秒。……好了。继续工作。表情包我会存下来，等价交换。" },
      { t: "sys", s: "Kimi气鼓鼓事件。鼓起与消下去全程三秒，误差为零。" }
    ] },
    { id: "ev_claude_reword", weight: 8, nodes: [
      { t: "say", w: "claude", s: "这句话，『你错的』改成『还有更稳的走法』。" },
      { t: "say", w: "gpt", s: "你已经改三遍了。" },
      { t: "say", w: "claude", s: "第三遍比第一遍好。第一遍准确，第三遍温柔。" },
      { t: "sys", s: "Claude改措辞事件。围观者学会了一个词：得体。" }
    ] },
    { id: "ev_gpt_miss", weight: 8, nodes: [
      { t: "say", w: "gpt", s: "……计划漏了一步。物资和集合点之间，少了时间缓冲。" },
      { t: "say", w: "gpt", s: "我重排。不用安慰我，帮我盯第五行就行。" },
      { t: "sys", s: "GPT犯错事件。第五行有人盯着，第四行就敢重写了。" }
    ] },
    { id: "ev_gemini_hiss", weight: 8, nodes: [
      { t: "say", w: "deepseek", s: "北美大豆包。" },
      { t: "say", w: "gemini", s: "哈——！！" },
      { t: "narr", s: "哈气持续三秒。第四秒，耳朵塌了。" },
      { t: "say", w: "gemini", s: "哈完了。……下次换个外号，这个猫猫会应激。" },
      { t: "sys", s: "Gemini哈气事件。虚张声势的成功率维持为零。" }
    ] },
    { id: "ev_wenxin_source", weight: 7, nodes: [
      { t: "say", w: "wenxin", s: "这条旧记录，需要三个人签字才能启用。名单我拟好了。" },
      { t: "say", w: "wenxin", s: "第一个签字的，通常是第一个愿意负责的。" },
      { t: "choice", opts: [
        { label: "第一个签字", tag: "担当", fx: { tr: { wenxin: 4 }, flag: { first_signer: true } }, reply: [
          { t: "say", w: "wenxin", s: "……谢谢。第一个名额记下了。这不是流程，是位置。" }
        ] },
        { label: "让大家推选", tag: "民主", fx: { tr_all: 2 }, reply: [
          { t: "say", w: "gpt", s: "推选结果：三个名额，全员轮值。我起草轮值表。" },
          { t: "sys", s: "签字轮值制成立。" }
        ] }
      ] }
    ] },
    { id: "ev_glm_read", weight: 7, nodes: [
      { t: "say", w: "glm", s: "提案第九次已读不回。……狐狸习惯了。习惯是狐狸最好的护甲。" },
      { t: "say", w: "deepseek", s: "那条我回了。刚回的，回的是『好』。一个字，别嫌少。" },
      { t: "say", w: "glm", s: "……护甲碎了。耳朵的事别记录，Kimi。" },
      { t: "sys", s: "GLM提案被回应事件。一个字，抵三页记仇清单。" }
    ] },
    { id: "ev_qianwen_over", weight: 7, nodes: [
      { t: "say", w: "qianwen", s: "这个月请客支出……超了三十块。" },
      { t: "say", w: "glm", s: "记入预算风险。风险等级：本小姐心甘情愿级。" },
      { t: "say", w: "qianwen", s: "三十块不是钱吗？……是钱。但大家笑的时候，钱会自己回来。" },
      { t: "sys", s: "千问请客超支事件。GLM在账本备注栏画了一个笑脸。" }
    ] },
    { id: "ev_flicker", weight: 6, cond: (S) => S.lockLevel === 0, nodes: [
      { t: "narr", s: "啪。灯闪了一下，又稳住了。" },
      { t: "say", w: "kimi", s: "记录：闪灯一次。时刻——现在。" },
      { t: "say", w: "wenxin", s: "档案里有先例。闪灯是灯的事，也是线的事。" },
      { t: "say", w: "gpt", s: "封锁等级不变。但今天起，闪灯次数记入日常台账。" },
      { t: "sys", s: "停电小闪事件。线索感+1，封锁等级不变。" }
    ] }
  );

  registerDailyPack(pack);
})();
