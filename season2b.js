/* ================= 第二季　第二案「四個人都說是我」（2026-12） =================
   共用引擎在 season2.js（window.S2ENG）。這一案的玩法：把兩句對不上的話（或一句話和一樣東西）用紅線綁起來，
   再決定拿去問誰。問對了，那個人會改口，便條翻面，新的話又會和別的話對不上。
   存檔 mc-s2b-v1；?s2=2 直接打開；測試鉤 window.__s2b。 */
(() => {
  const E = window.S2ENG; if (!E) return;
  const { h, snd, face, talk, give, view, place, save, sceneBG, curve, xy, RM } = E;
  const KEY = 'mc-s2b-v1', DAYS = 10;
  const ALL = ['ke', 'qin', 'xu', 'jian', 'pang'], FOUR = ['jian', 'qin', 'xu', 'ke'];
  const z = (t, m) => ({ c: 'zhou', m, t }), a = (t, m) => ({ c: 'an', m, t }), J = (t, m) => ({ c: 'judge', m, t }), M = (t, m) => ({ c: 'pros', m, t });
  const P = (c, t, m, x) => ({ c, m, t, ...x });

  /* ---------- 東西 ---------- */
  Object.assign(ICON, {
    s2slip: '<g stroke="#2a211b" stroke-width="2" stroke-linejoin="round"><path d="M9 40c-5-9-3-29 4-32s10 9 9 18-3 18-13 14z" fill="#b98a5c"/><path d="M7 24c0-9 3-13 7-13s8 6 8 15c-5-4-10-5-15-2z" fill="#6f4a2e"/><path d="M29 41c-4-8-4-26 3-30s11 8 10 17-3 17-13 13z" fill="#b98a5c"/><path d="M27 27c0-9 3-13 7-13s8 5 8 14c-5-4-10-5-15-1z" fill="#6f4a2e"/></g>',
    s2bowl: '<g stroke="#2a211b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M28 21 41 5M33 21 45 8" stroke="#8c1c25" stroke-width="3"/><path d="M5 22h38c0 11-7 18-14 19H19C12 40 5 33 5 22z" fill="#e8eef2"/><path d="M8 29h32" stroke="#2f6fae"/></g>',
    s2tea: '<g stroke="#2a211b" stroke-width="2" stroke-linejoin="round"><path d="M3 39c6-6 17-4 23-3s15 0 19 3-9 5-21 5S-1 43 3 39z" fill="#c98b3a"/><path d="M12 12 32 20 25 37 7 30z" fill="#e8eef2"/><path d="M32 20c7 1 5 13-4 12" fill="none"/><path d="M12 12c-5 3-8 12-5 18s8-4 9-9 0-10-4-9z" fill="#b9ccd6"/></g>'
  });
  const EV = {
    wound: ['診斷書', 'med', '龐國威，右手腕骨折，兩手掌擦傷，右腳踝扭傷。往前撲倒的。'],
    sheet: ['調解通知', 'doc', '柯雅婷和前公司，下週二調解。要帶的東西：錄音的原始檔。'],
    bell: ['對講機', 'cam', '有人按鈴才會拍照。20:05 龐國威。20:16 簡家豪，手上提著保溫箱。'],
    tea: ['茶几', 's2tea', '茶壺好好地放在茶盤上。客人的那一杯倒了，茶流了一桌。'],
    slip: ['拖鞋', 's2slip', '就在大門前面。鞋底寫著「家豪」，其中一隻被皮鞋踩扁了。'],
    light: ['電燈開關', 'plug', '大門旁邊。上面有一個小小的指印，是火鍋的辣油。'],
    bowl: ['四副碗筷', 's2bowl', '三副用過了。第四副是乾的，一口湯都沒有盛。'],
    c110: ['室內電話', 'phone', '有線的，拉不到門口。20:14 撥了 110，講了兩分鐘才掛。'],
    cable: ['充電線', 'plug', '夾在沙發椅墊中間。線還插著，手機不見了。'],
    card: ['一張名片', 'biz', '矮櫃抽屜裡，龐國威的。背面手寫：「秦小姐，工作的事當面談。」'],
    rec: ['110 的錄音', 'disc', '「手機還我！」接著很安靜。一個人的腳步聲，「啪噠」，然後很重的一聲。'],
    phones: ['急診物品單', 'phone', '龐國威身上有兩支手機。一支是舊的，背面貼著柯雅婷的名字。'],
    fell: ['龐國威的話', 'doc', '他拿了手機往外跑。很暗，踩到一個軟軟的東西，就飛出去了。']
  };

  /* ---------- 每個人的兩句話，改口以後換下一句 ---------- */
  const SL = {
    ke1: ['是我推的。在門口，用兩隻手。', '他搶了我的手機往外跑。我沒有追。'],
    ke2: ['燈暗的時候，我手上還端著茶壺。', '有人從電話那邊跑過去，我以為是雨柔。', '跑過去的，只有他自己。'],
    qin1: ['是我推的。我從餐桌走到門口。', '我在打 110。燈暗了，話筒還在手上。'],
    qin2: ['我不認識他，是他自己找來的。', '地址是我給他的。'],
    xu1: ['是我推的。他要走，我衝過去。', '燈是我關的。我想讓雅婷姐先跑。'],
    xu2: ['燈是自己跳掉的。', '有人從我旁邊衝過去，我以為是雅婷姐。', '跑過去的，只有他自己。'],
    jian1: ['是我推的。我剛好在他背後。', '我開門的時候，他已經倒在地上了。'],
    jian2: ['我整晚都在家吃火鍋。', '芷晴站在開關旁邊，手還舉著。'],
    pang1: ['有人從背後推我。', '沒有人推我。我踩到東西。'],
    pang2: ['我站在門口講話，沒有進去。', '坐了一下就走，什麼都沒拿。', '手機我拿了。我要走，燈就暗了。']
  };
  const ver = id => E.S.sl[id] || 0, own = id => id.replace(/\d$/, ''), isS = id => id in SL;
  const tok = id => isS(id) ? id + '.' + ver(id) : id, txt = id => SL[id][ver(id)];

  /* ---------- 對不上的地方 ----------
     ask：問誰會有結果；pairs：哪兩樣綁在一起說得通（句子.第幾版）；to：之後每句話換到第幾版 */
  const X = [
    { id: 'jian', ask: ['jian'], pairs: ['jian2.0|bell', 'jian2.0|bowl', 'jian2.0|slip', 'jian1.0|bell', 'jian1.0|bowl', 'jian1.0|rec'], to: { jian1: 1, jian2: 1 }, L: () => [
      z('八點十六分，你在門外按電鈴。'), P('jian', '……我忘了帶鑰匙。', 'sweat'),
      z('那你怎麼推他？'), P('jian', '我一開門，他就躺在那裡了。', 'sad'),
      P('jian', '芷晴站在開關旁邊，手還舉著，臉白得像紙。她才二十歲耶，律師。', 'sad'),
      z('所以你就說是自己。', 'think'), P('jian', '我跑外送的，摔過、被告過，多一條沒差啦。', 'sad'), a('……有差吧。', 'sad')] },
    { id: 'qin', ask: ['qin'], pairs: ['qin1.0|c110', 'qin1.0|rec'], to: { qin1: 1 }, L: () => [
      z('電話線只有一公尺。你拿著話筒，走不到門口。'), P('qin', '……', 'sad'),
      z('那通 110 是你打的。你一直沒有掛。'), P('qin', '他一搶手機，我就去打電話。燈一暗，我嚇得動都不敢動。', 'sad'),
      P('qin', '後來聽到那一聲。我想，是雅婷吧。換成是我，我也會推。', 'sad'),
      { give: 'rec' }, a('錄音裡，跑步的聲音只有一個人……', 'think')] },
    { id: 'card', ask: ['qin'], pairs: ['qin2.0|card'], to: { qin2: 1 }, L: () => [
      z('這張名片，在你們家的抽屜裡。'), P('qin', '……她們知道了嗎？', 'sweat'),
      P('qin', '他說想跟雅婷道歉，又說可以幫我介紹工作。我找了四個月，一個面試都沒有。', 'sad'),
      P('qin', '地址是我給他的。門也是我開的。你說，是不是我推的？', 'sad'),
      P('qin', '……律師，可以不要跟她們說嗎？', 'sad'),
      { pick: [['好，我不說', () => { E.S.qin = -1; save(); return [P('qin', '謝謝。'), a('（律師，龐國威也知道這件事……）', 'sweat')]; }],
        ['你自己跟她們說', () => { E.S.qin = 1; save(); return [z('她們從別人嘴裡聽到，會比較難過。'), P('qin', '……我今天煮個湯，再說。', 'sad'), { t: '那天晚上，客廳的燈亮到很晚。' }]; }]] }] },
    { id: 'xu', ask: ['xu'], pairs: ['xu2.0|light', 'xu1.0|light', 'jian2.1|xu2.0', 'jian2.1|xu1.0', 'xu1.0|rec'], to: { xu1: 1, xu2: 1 }, L: () => [
      z('那個燈，是你關的吧。'), P('xu', '……我手上都是辣油，對不對？', 'sweat'),
      P('xu', '他抓著手機不放，雅婷姐一直在抖。我想說關了燈，她就可以跑。', 'sad'),
      P('xu', '然後有人從我旁邊衝過去。然後就「砰」。', 'sad'),
      P('xu', '我以為雅婷姐推了他。是我害她的。所以是我推的，這樣講沒有錯啊。', 'sad'), z('……有一點錯。', 'think')] },
    { id: 'ke', ask: ['ke'], pairs: ['ke1.0|ke2.0', 'ke1.0|rec', 'ke2.0|tea', 'ke1.0|tea', 'ke1.0|cable', 'ke1.0|phones'], to: { ke1: 1, ke2: 1 }, L: () => [
      z('兩隻手推他，那茶壺誰拿著？'), P('ke', '……', 'sweat'),
      P('ke', '他要我撤回申訴，我說不要。他就把我那支舊手機拿走了。錄音在裡面。', 'sad'),
      P('ke', '燈一暗，我就蹲下去。我什麼都沒做。每次都是這樣，什麼都沒做。', 'sad'),
      P('ke', '有人從電話那邊跑過去。我想，是雨柔幫我擋的。她下個月有面試，不能有事。', 'sad'), a('所以你第一個去自首……', 'sad')] },
    { id: 'sit', ask: ['pang'], pairs: ['pang2.0|tea', 'pang2.0|ke2.0', 'pang2.0|ke1.1', 'pang2.0|rec', 'pang2.0|phones'], to: { pang2: 1 }, L: () => [
      z('你沒進去？那客人的那杯茶，是誰喝的？'), P('pang', '……坐一下犯法嗎。', 'angry'),
      P('pang', '她泡茶給我，我們好好地講話。講完我就走了，什麼都沒拿。'), a('我又沒有問他拿了什麼。', 'think')] },
    { id: 'phone', ask: ['pang'], pairs: ['pang2.1|cable', 'pang2.1|rec', 'pang2.1|ke1.1', 'pang2.1|phones'], to: { pang2: 2 }, L: () => [
      z('雅婷的舊手機不見了。'), P('pang', '關我什麼事。', 'angry'),
      a('急診室有物品單。護理師說，他身上有兩支手機。'), { give: 'phones' },
      P('pang', '……那裡面是公司的東西！', 'shock', { shake: 1 }), z('那是她的手機。'),
      P('pang', '下週二就要調解了。我只是要刪掉那一段。我都要出門了，燈就暗了，然後有人推我！', 'angry')] },
    { id: 'run', ask: ['ke', 'xu', 'qin'], pairs: ['ke2.1|qin1.1', 'ke2.1|c110', 'ke2.1|rec', 'xu2.1|ke1.1', 'xu2.1|rec', 'ke2.1|xu2.1'], to: { ke2: 2, xu2: 2 }, L: p => [
      z('那天跑過去的人，你們一個說是雨柔，一個說是雅婷。'),
      ...(p === 'qin' ? [P('qin', '我？我拿著話筒，一步都沒有動。', 'sweat')] : [z('可是雨柔拿著話筒，雅婷蹲在茶几旁邊。'), P(p, '……那是誰？', 'sweat')]),
      a('腳步聲只有一個人。', 'think'), P(p, '是他自己。', 'sad'),
      P(p, p === 'ke' ? '……我氣了雨柔好幾天。氣她為什麼要幫我。' : p === 'xu' ? '雅婷姐沒有推他？真的？' : '所以她們說是自己推的，都是為了……', 'sad'),
      { t: '電話那頭，有人叫另外兩個人過來聽。' }] },
    { id: 'fall', ask: ['pang'], pairs: ['pang1.0|slip', 'pang1.0|wound', 'pang1.0|rec', 'pang1.0|ke2.2', 'pang1.0|xu2.2', 'pang1.0|jian1.1'], to: { pang1: 1 },
      near: () => ver('pang2') < 2 && [z('大門前面有一雙拖鞋，被踩扁了。'), P('pang', '我好好地走出去，怎麼會踩到？你當我用跑的？', 'smug'), P('pang', '我為什麼要跑？'), a('……對喔。他為什麼要跑？', 'think')],
      L: () => [z('你腳踝也扭到了。被人推的，會扭到腳嗎？'), P('pang', '……', 'shock'),
        z('燈暗了，你手上拿著別人的手機。你用跑的。'),
        P('pang', '……踩到一個軟軟的東西。我以為有人伸腳絆我。', 'shock'),
        P('pang', '人躺在地上，一堆人圍過來。我總不能說，我是自己跌倒的吧。'), { give: 'fell' }] }
  ];
  const pairKey = (x, y) => [x, y].sort().join('|');
  X.forEach(x => { x.set = new Set(x.pairs.map(q => pairKey(...q.split('|')))); });
  const find = s => { const k = pairKey(tok(s[0]), tok(s[1])); return X.find(x => x.set.has(k) && !E.S.done[x.id]); };

  /* 問了，但不是那裡 */
  const SIDE = {
    ke: [P('ke', '就是我推的。你們一直問，會不會問到別人那裡去？', 'sweat'), P('ke', '我那時候在泡茶，手都是燙的……我是說，後來才推的。'), a('她剛剛說，手在泡茶？', 'think')],
    qin: [P('qin', '我推的。寫我就好了。', 'sad'), P('qin', '警察來的時候，我還拿著……沒有，沒什麼。', 'sweat'), a('拿著什麼？', 'think')],
    xu: [P('xu', '是我啦！我力氣很大！', 'sweat'), P('xu', '那天的火鍋是我煮的，辣到大家都在找水。'), a('她說這個的時候，把手藏到後面。', 'think')],
    jian: [P('jian', '是我推的啊。我一整天跑了十四單……啊，我是說，我在家。', 'sweat'), a('十四單，哪一單是最後一單？', 'think')],
    pang: [P('pang', '四個人都承認了，你還來問我？', 'smug'), P('pang', '茶難喝，人也沒禮貌。那種地方，我一分鐘都待不住。', 'angry'), a('他喝過茶。', 'think')]
  };
  const AGAIN = {
    ke: [P('ke', '我說過了，是我。', 'sad')], qin: [P('qin', '你可以不要再問了嗎。', 'sad')], xu: [P('xu', '反正是我就對了。', 'sad')],
    jian: [P('jian', '律師，我等一下還有單……', 'sweat')], pang: [P('pang', '跟我的律師講。', 'angry')]
  };
  const TRUTHFUL = { ke: '這一句是真的。你去問另外那個人。', qin: '這句我沒有騙你。你去問另外那個人。', xu: '這句是真的啦！不是我這邊怪怪的。', jian: '這句沒有騙你。你去問另外那個人吧。', pang: '是他們亂講。你去問他們。' };

  /* ---------- 現場 ---------- */
  const PLACES = {
    home: {
      bg: 'inv_c12', name: '她們的客廳', sub: '四個人合租的房子，那天以後沒有人動過', start: '45%',
      spots: [
        { id: 'bell', x: 2, y: 30, w: 5, h: 17, ev: 'bell', t: [a('有人按鈴，這個就會拍一張。那天晚上有兩張。', 'think')] },
        { id: 'door', x: 14, y: 27, w: 7, h: 34, t: [z('門往裡面開。要先拉開，人才出得去。')] },
        { id: 'light', x: 23.7, y: 37, w: 4, h: 9, ev: 'light', t: [a('開關上紅紅的……是辣油。手指好小。', 'think')] },
        { id: 'slip', x: 22, y: 71, w: 7, h: 9, ev: 'slip', t: [z('這隻拖鞋被踩扁了。鞋印是皮鞋。', 'think')] },
        { id: 'card', x: 4, y: 58, w: 9, h: 10, ev: 'card', t: [a('抽屜沒有關好。裡面有一張名片。')] },
        { id: 'bowl', x: 42, y: 47, w: 16, h: 9, ev: 'bowl', t: [a('四個人吃飯，有一副碗筷沒有用過。')] },
        { id: 'c110', x: 49, y: 60, w: 6, h: 9, ev: 'c110', t: [z('有線的電話。我試試看能拉多遠。……到沙發就不行了。')] },
        { id: 'cable', x: 57, y: 58, w: 9, h: 11, ev: 'cable', t: [a('椅墊中間有一條充電線。另一頭是空的。', 'think')] },
        { id: 'photo', x: 65.5, y: 36, w: 5, h: 8, t: [a('是我們事務所門口！四個人，等開庭的時候認識的。', 'happy'), z('……難怪我覺得眼熟。')] },
        { id: 'tea', x: 75, y: 68, w: 13, h: 10, ev: 'tea', t: [a('客人的杯子倒了。茶壺倒是放得好好的。')] }
      ]
    }
  };

  /* ---------- 樣式 ---------- */
  document.head.appendChild(h('style', '', `
.s2b.k2 .bd{grid-template:auto minmax(0,1fr) auto auto/1fr}
.k2 .rw{display:grid;grid-template-rows:repeat(5,minmax(0,1fr));gap:6px;min-height:0}
.k2 .rw>div{display:grid;grid-template-columns:58px 1fr 1fr;gap:7px;min-height:0}
.k2 .av{position:relative;background:#f5efe2;padding:3px 3px 0;box-shadow:0 3px 7px rgba(0,0,0,.4);color:#2a211b;text-align:center;display:flex;flex-direction:column;min-height:0;overflow:hidden}
.k2 .av span{flex:1;min-height:0;overflow:hidden;background:linear-gradient(#5c6a78,#39424d)}
.k2 .av img{width:100%;height:auto;display:block;transform:scale(1.25);transform-origin:50% 12%}
.k2 .av b{font:700 12px/1.5 var(--f-hand);white-space:nowrap}
#s2 .sl{position:relative;background:#fbf3a8;border:0;color:#2a211b;padding:5px 8px;font:700 14px/1.4 var(--f-hand);text-align:left;box-shadow:0 3px 6px rgba(0,0,0,.35);touch-action:none;display:flex;align-items:center;min-width:0;min-height:0;transition:transform .15s}
#s2 .rw>div:nth-child(odd) .sl:nth-child(2),#s2 .rw>div:nth-child(even) .sl:nth-child(3){transform:rotate(-.7deg)}
#s2 .sl.ch{background:#dcebd2}
#s2 .sl.on,.k2 .s2c.on{outline:3px solid #c41f2c;z-index:2}
#s2 .sl.fl{animation:s2fl .9s both}
@keyframes s2fl{0%{transform:rotateX(0);background:#fbf3a8}45%{transform:rotateX(90deg);background:#fbf3a8}46%{background:#dcebd2}100%{transform:rotateX(0)}}
#s2 .sl s{position:absolute;inset:0;background:#fbf3a8;padding:5px 8px;display:flex;align-items:center;text-decoration:line-through #c41f2c 2px;animation:s2old .42s steps(1) both}
@keyframes s2old{to{visibility:hidden}}
.k2 .s2cs{grid-template-columns:repeat(7,1fr);grid-auto-rows:minmax(44px,62px)}
.k2 circle{fill:#c41f2c;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
.k2 .s2d p{max-height:70px;overflow:auto}
@media (max-width:560px){.k2 .rw>div{grid-template-columns:46px 1fr 1fr;gap:5px}#s2 .k2 .sl{font-size:13px;line-height:1.3;padding:3px 5px}.k2 .tp b{font-size:14px;white-space:nowrap}.k2 .mo{gap:3px}.k2 .mo i{width:10px;height:10px}.k2 .av b{font-size:11px}.k2 .s2cs{grid-template-columns:repeat(5,1fr);grid-auto-rows:minmax(36px,50px);gap:6px 5px}.k2 .s2c svg{flex-basis:24px;width:24px}}
@media (min-width:900px),(max-height:520px) and (orientation:landscape){.s2b.k2 .bd{grid-template:auto minmax(0,1fr) auto/58% 1fr;column-gap:16px}.k2 .tp{grid-column:1/3}.k2 .rw{grid-column:1;grid-row:2/4}.k2 .s2cs{grid-column:2;grid-row:2;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(50px,86px)}.k2 .s2d{grid-column:2;grid-row:3}}
@media (min-width:900px) and (min-height:600px){.k2 .rw>div{grid-template-columns:92px 1fr 1fr}#s2 .k2 .sl{font-size:17px;padding:8px 14px}.k2 .av b{font-size:14px}}
@media (max-height:520px) and (orientation:landscape){.k2 .rw{gap:4px}.k2 .rw>div{grid-template-columns:46px 1fr 1fr}#s2 .k2 .sl{font-size:13px;line-height:1.25;padding:2px 6px}.k2 .av b{font-size:11px;line-height:1.3}.k2 .s2cs{grid-template-columns:repeat(5,1fr);grid-auto-rows:minmax(36px,46px);gap:6px 5px}.k2 .s2c b{font-size:10px}.k2 .s2c svg{flex-basis:20px;width:20px}.k2 .s2d p{min-height:34px;max-height:54px}}
/* 開庭前：每份筆錄配一樣東西 */
.s2q .cf{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:12px}
#s2 .cf button{position:relative;background:#f1e8d6;color:#2a211b;border:0;padding:12px 8px 10px;font:700 14px/1.5 var(--f-hand);box-shadow:0 5px 12px #000;min-height:104px;display:flex;flex-direction:column;gap:4px;align-items:center}
#s2 .cf button.on{outline:3px solid #c41f2c}
#s2 .cf button i{font-style:normal;margin-top:auto;color:#fff;background:#8c1c25;padding:2px 8px;font-size:13px}
#s2 .cf button i.no{background:none;color:#8a7a62}
/* 那一分鐘 */
.s2r{position:absolute;inset:0;background:#000;z-index:14;display:flex;align-items:center;justify-content:center;cursor:pointer;animation:s2in .5s}
.s2r .rm{position:relative;aspect-ratio:1376/768;width:min(100vw,calc(100vh*1.7917));width:min(100vw,calc(100dvh*1.7917))}
.s2r .rm>img{width:100%;height:100%;display:block;transition:filter .12s;filter:brightness(.85)}
.s2r.dk .rm>img{filter:brightness(.11) saturate(.4)}
.s2r .p{position:absolute;width:9%;aspect-ratio:1;margin:-4.5% 0 0 -4.5%;border-radius:50%;overflow:hidden;border:2px solid #f3d48a;background:#39424d;transition:opacity .3s,filter .3s;box-shadow:0 0 18px rgba(255,220,140,.5)}
.s2r .p img{width:100%;display:block;transform:scale(1.35);transform-origin:50% 14%}
.s2r.dk .p{filter:brightness(.55);box-shadow:none}
.s2r .p.hid{opacity:0}
.s2r .p.in{animation:s2card .5s both}
.s2r .ft{position:absolute;width:1.5%;height:4.2%;border-radius:50%;background:#ffe2a0;animation:s2ft .9s both}
@keyframes s2ft{0%{opacity:0;transform:rotate(80deg) scale(.4)}25%{opacity:1;transform:rotate(80deg)}100%{opacity:.35;transform:rotate(80deg)}}
.s2r .sp{position:absolute;left:21%;top:69%;width:9%;height:13%;border-radius:50%;border:3px solid #c41f2c;animation:s2sp .6s 3 both}
@keyframes s2sp{from{transform:scale(1.8);opacity:0}}
.s2r p{position:absolute;left:0;right:0;bottom:calc(26px + env(safe-area-inset-bottom,0px));margin:0;text-align:center;font:700 clamp(18px,3vw,28px) var(--f-hand);color:#fff3d0;text-shadow:0 2px 8px #000}
@media (orientation:portrait){.s2r p{bottom:calc(50% - 28vw - 58px)}}
@media (max-height:520px) and (orientation:landscape){.s2r p{bottom:auto;top:14px}}
`));

  /* ---------- 狀態 ---------- */
  const fresh = () => ({ v: 1, night: 0, ev: ['wound', 'sheet'], seen: {}, sl: {}, sel: [], tried: [], done: {}, side: {}, qin: 0, light: 0, hearing: 0, bonus: 0, ans: {}, phase: 'intro', fin: null });
  const left = () => DAYS + E.S.bonus - E.S.night;
  let el = {}, msg = null;

  function hint() {
    const S = E.S, d = S.done, has = k => S.ev.includes(k);
    if (Object.keys(S.seen).length < 5) return '她們的客廳還沒看完吧？先去走一圈。';
    if (!d.jian) return has('bell') ? '家豪說整晚都在家。可是有人按了電鈴。' : '大門旁邊那個對講機，看過了嗎？';
    if (!d.xu) return '家豪說，芷晴站在開關旁邊。那燈真的是自己跳掉的嗎？';
    if (!d.ke) return '雅婷說用兩隻手推。她另外一句，手上拿著什麼？';
    if (!d.qin) return '雨柔說她走到門口。電話線可沒有那麼長。';
    if (!d.sit) return '龐國威說他沒有進去。那茶是倒給誰的？';
    if (!d.phone) return '龐國威說什麼都沒拿。雅婷可不是這樣說的。';
    if (!d.fall) return '龐國威說有人推他。大門前面，是不是有什麼東西被踩過？';
    if (!d.card) return has('card') ? '雨柔說不認識龐國威。那張名片上，寫的是誰？' : '門邊那個矮櫃，抽屜好像沒有關好。';
    if (!d.run) return '雅婷以為跑過去的是雨柔，芷晴以為是雅婷。跟她們自己說的，對不起來。';
    return '都對上了。律師，我們開庭吧。';
  }

  /* ---------- 板子 ---------- */
  function board(m) {
    const S = E.S; E.stop(); S.phase = 'board'; save(); music('lobby'); msg = m || null;
    const v = view(), w = h('div', 's2b k2'); w.style.backgroundImage = `linear-gradient(rgba(10,7,5,.55),rgba(10,7,5,.7)),url(${bgURL('office')})`;
    const bd = h('div', 'bd'); w.append(bd); v.append(w);
    bd.append(h('div', 'tp', `<b>四個人都說是我</b><span class="mo" aria-label="離開庭還有 ${left()} 天">${Array.from({ length: DAYS + S.bonus }, (_, i) => `<i class="${i < S.night ? 'g' : ''}"></i>`).join('')}</span>`));
    const rw = h('div', 'rw'), cs = h('div', 's2cs'), dt = h('div', 's2d'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'th');
    const nl = S.nl || [], nw = S.nw || []; S.nl = []; S.nw = [];
    for (const p of ALL) {
      const r = h('div', '', `<div class="av"><span><img src="${face(p, S.done[p] || (p === 'pang' && S.done.fall) ? p === 'pang' ? 'shock' : 'sad' : 'normal', 'office')}" alt=""></span><b>${CH[p].name}</b></div>`);
      for (const id of [p + '1', p + '2']) {
        const n = ver(id), b = h('button', 'sl' + (n ? ' ch' : '') + (nl.includes(id) ? ' fl' : ''), txt(id) + (nl.includes(id) && !RM() ? `<s>${SL[id][n - 1]}</s>` : ''));
        b.type = 'button'; b.dataset.i = id; item(b, id); r.append(b);
      }
      rw.append(r);
    }
    for (const k of S.ev) { const b = h('button', 's2c' + (nw.includes(k) ? ' nw' : ''), `<svg viewBox="0 0 48 48">${ICON[EV[k][1]]}</svg><b>${EV[k][0]}</b>`); b.type = 'button'; b.dataset.i = k; item(b, k); cs.append(b); }
    bd.append(rw, cs, dt, svg); el = { bd, rw, cs, dt, svg };
    if (nl.length) snd('page'); paint(); setTimeout(() => el.bd === bd && threads(), 950);
  }
  const over = e => { const x = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.closest && n.closest('#s2 [data-i]')); return x && x.closest('[data-i]'); };
  const NS = 'http://www.w3.org/2000/svg';
  function item(b, id) {
    let st = null, tmp = null;
    const tap = () => { const s = E.S.sel, i = s.indexOf(id); i < 0 ? s.push(id) : s.splice(i, 1); if (s.length > 2) s.shift(); msg = null; snd(s.length === 2 ? 'swoosh' : 'tick'); paint(s.length === 2); };
    b.addEventListener('pointerdown', e => { st = [e.clientX, e.clientY, 0]; try { b.setPointerCapture(e.pointerId); } catch (x) { } });
    b.addEventListener('pointermove', e => {
      if (!st || (!st[2] && Math.hypot(e.clientX - st[0], e.clientY - st[1]) < 9)) return;
      if (!st[2]) { st[2] = 1; el.svg.innerHTML = ''; tmp = document.createElementNS(NS, 'path'); el.svg.append(tmp); }
      const r = el.svg.getBoundingClientRect(); tmp.setAttribute('d', curve(xy(b, r), [e.clientX - r.left, e.clientY - r.top]));
      const o = over(e); el.bd.querySelectorAll('[data-i]').forEach(x => x.style.outline = x === o && o !== b ? '3px solid #ffd98a' : '');
    });
    const up = e => {
      if (!st) return; const m = st[2]; st = null; tmp && tmp.remove(); tmp = null; el.bd.querySelectorAll('[data-i]').forEach(x => x.style.outline = '');
      const ok = e.type === 'pointerup'; if (!m) return ok && tap();
      const o = ok && over(e); if (o && o !== b) { E.S.sel = [id, o.dataset.i]; msg = null; snd('swoosh'); paint(true); } else threads();
    };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('click', e => { if (e.detail === 0) tap(); });   // 鍵盤
  }
  function threads(nw) {
    if (!el.svg || !el.svg.isConnected) return; const s = E.S.sel, q = s.map(i => el.bd.querySelector(`[data-i="${i}"]`)); el.svg.innerHTML = '';
    if (s.length < 2 || q.includes(null)) return; const r = el.svg.getBoundingClientRect(), A = xy(q[0], r), B = xy(q[1], r);
    A[1] += 8; B[1] += 8; const pa = document.createElementNS(NS, 'path'); pa.setAttribute('pathLength', 1); pa.setAttribute('d', curve(A, B)); if (nw) pa.setAttribute('class', 'nw'); el.svg.append(pa);
    for (const [x, y] of [A, B]) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 5); el.svg.append(c); }
  }
  const say = id => isS(id) ? `${CH[own(id)].name}說：「${txt(id)}」` : `<b>${EV[id][0]}</b>　${EV[id][2]}`;
  function paint(nw) {
    save(); const S = E.S, s = S.sel; let t = msg, who = [];
    el.bd.querySelectorAll('[data-i]').forEach(b => { const on = s.includes(b.dataset.i); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (s.length === 2) {
      who = [...new Set(s.filter(isS).map(own))];
      const conf = s.filter(i => /^(ke|qin|xu|jian)1$/.test(i) && !ver(i)).length, pg = s.includes('pang1') && !ver('pang1');
      let no = null;
      if (!who.length) no = '這兩樣都是東西。要綁上一句話，才問得了人。';
      else if (conf === 2) no = '每個人都說是自己推的，這我們早就知道了。要找的是別句。';
      else if (conf && pg) no = '他說有人推他，大家搶著說是自己。這兩句反而對得上。';
      if (no) { who = []; t = t || no; }
      t = t || s.map(i => isS(i) ? say(i) : EV[i][0] + '：' + EV[i][2]).join('<br>');
    } else if (s.length === 1) t = t || say(s[0]) + (isS(s[0]) && ver(s[0]) ? `<br><span style="opacity:.65">原本說的是：「${SL[s[0]][0]}」</span>` : '');
    el.dt.innerHTML = `<p>${t || '哪兩句話對不上？點兩張，或從一張拉線到另一張。東西也可以綁。'}</p>`;
    const r = h('div', 'r'), B = (x, fn, c) => { const b = h('button', c || '', x); b.type = 'button'; b.onclick = fn; r.append(b); return b; };
    if (left() > 0) for (const p of who) B('去問' + CH[p].name, () => ask(p), 'k').dataset.ask = p;
    B('去客廳', () => { snd('page'); place('home'); }).id = 's2home';
    B('問小安', () => { msg = '小安：' + hint(); snd('tick'); paint(); });
    B('開庭', () => { snd('gavel'); prep(); }, left() > 0 ? '' : 'k').id = 's2court';
    el.dt.append(r); threads(nw);
  }

  function ask(p) {
    const S = E.S, s = S.sel.slice(), sig = p + ':' + pairKey(tok(s[0]), tok(s[1]));
    if (S.tried.includes(sig)) { msg = `這兩樣已經拿去問過${CH[p].name}了。`; snd('bad'); return paint(); }
    const x = find(s), hit = x && x.ask.includes(p), near = hit && x.near && x.near();
    S.night++; snd('stamp'); if (!near) S.tried.push(sig);
    let L = [{ t: left() > 0 ? `離開庭還有 ${left()} 天。` : '開庭前一天。' }], m;
    if (near) { L.push(...near); m = '差一點。還少了一個理由。'; }
    else if (hit) {
      L.push(...x.L(p)); S.done[x.id] = 1; S.nl = [];
      for (const k in x.to) if (ver(k) < x.to[k]) { S.sl[k] = x.to[k]; S.nl.push(k); }
      m = '改口了。看看新的話，又跟誰的對不上。';
    } else if (x) { L.push(z('這兩樣對不起來。'), P(p, TRUTHFUL[p])); m = '兩樣是真的對不上。只是問錯人了。'; }
    else { L.push(...(S.side[p] ? AGAIN[p] : SIDE[p])); S.side[p] = 1; m = '看起來沒有對不上。'; }
    S.sel = []; S.pend = L.filter(q => q.give).map(q => q.give); save(); music(hit && !near ? 'pursuit' : 'cross');
    talk(L, p === 'pang' ? 'lobby' : p === 'jian' ? 'inv_c4' : p === 'ke' ? 'office' : 'inv_c12', () => { S.pend = null; board(m); });
  }

  /* ---------- 開庭前 ---------- */
  const OK = { jian: ['bell', 'bowl', 'slip', 'rec'], qin: ['c110', 'rec'], xu: ['light', 'rec'], ke: ['rec', 'tea', 'cable', 'phones'], fall: ['slip', 'fell', 'rec'] };
  function prep() {
    const S = E.S, A = S.ans, q = h('div', 's2q'), T = [...FOUR, 'fall']; let cur = T.find(k => !A[k]) || 'jian';
    E.root.querySelector('.v').append(q);
    const dr = () => {
      const y = q.scrollTop; q.innerHTML = ''; const n = h('div', 'in'); q.append(n);
      n.append(h('h3', '', '四份筆錄，每一份都寫著「是我」'), h('small', '', '選一份，再選一樣東西，證明不是那個人。沒有把握的可以空著。'));
      const cf = h('div', 'cf');
      for (const k of T) { const b = h('button', k === cur ? 'on' : '', `<span>${k === 'fall' ? '那他是怎麼<br>倒下的？' : CH[k].name + '<br>「是我推的。」'}</span><i class="${A[k] ? '' : 'no'}">${A[k] ? EV[A[k]][0] : '還空著'}</i>`); b.type = 'button'; b.dataset.c = k; b.onclick = () => { snd('page'); cur = k; dr(); }; cf.append(b); }
      const e = h('div', 'o e');
      for (const k of S.ev) { const b = h('button', A[cur] === k ? 'on' : '', EV[k][0]); b.type = 'button'; b.dataset.e = k; b.onclick = () => { snd('tick'); A[cur] = A[cur] === k ? null : k; dr(); }; e.append(b); }
      n.append(cf, h('small', '', cur === 'fall' ? '他是怎麼倒下的？拿什麼給法官看？' : `怎麼證明不是${CH[cur].name}？`), e, h('small', '', A[cur] ? EV[A[cur]][2] : '　'));
      const g = h('button', 'big', '走進法庭'); g.type = 'button'; g.id = 's2go'; g.onclick = () => { S.phase = 'court'; save(); court(); };
      const bk = h('button', 'goB', left() > 0 ? `先不要，還有 ${left()} 天` : '再看一次板子'); bk.type = 'button'; bk.style.cssText = 'position:static;transform:none'; bk.onclick = () => { q.remove(); save(); };
      n.append(g, bk); q.scrollTop = y; save();
    };
    dr();
  }

  /* ---------- 重演那一分鐘 ---------- */
  function replay(v, done) {
    const r = h('div', 's2r', `<div class="rm"><img src="${sceneBG('inv_c12')}" alt=""></div><p></p>`), rm = r.firstChild, cap = r.lastChild; let ts = [], fin = 0;
    const end = () => { if (fin) return; fin = 1; ts.forEach(clearTimeout); r.remove(); done(); }, at = (t, f) => ts.push(setTimeout(() => !fin && r.isConnected && f(), t));
    const pp = (c, x, y, m) => { const d = h('div', 'p in', `<img src="${face(c, m || 'normal', 'office')}" alt="">`); d.style.left = x + '%'; d.style.top = y + '%'; rm.append(d); return d; };
    r.onclick = e => { e.stopPropagation(); end(); }; v.append(r);
    if (RM()) { cap.textContent = '燈暗了。一個人的腳步聲，踩到拖鞋，倒下。'; at(2500, end); return; }
    cap.textContent = '晚上八點十五分。「手機還我！」'; pp('qin', 52, 57, 'sweat'); pp('ke', 87, 62, 'sweat'); pp('xu', 30, 41, 'sweat'); const g = pp('pang', 71, 66, 'angry');
    at(2000, () => { r.classList.add('dk'); snd('tick'); cap.textContent = '燈暗了。'; });
    for (let i = 0; i < 9; i++) at(3000 + i * 190, () => { g.classList.add('hid'); const f = h('i', 'ft'); f.style.left = 67 - i * 4.8 + '%'; f.style.top = 84 + (i % 2 ? 4 : 0) - i * .9 + '%'; rm.append(f); snd('blip'); });
    at(3100, () => { cap.textContent = '一個人的腳步聲。'; });
    at(4900, () => { rm.append(h('div', 'sp')); snd('page'); cap.textContent = '啪噠。'; });
    at(5500, () => { r.classList.add('shk'); snd('crash'); });
    at(7000, () => { r.classList.remove('dk'); pp('jian', 17, 45, 'sweat'); snd('tick'); cap.textContent = '八點十六分，家豪回來了。'; });
    at(9000, () => { cap.textContent = '她們三個，一步都沒有動過。'; });
    at(11200, end);
  }

  /* ---------- 開庭 ---------- */
  function court() {
    const S = E.S, A = S.ans, first = !S.hearing, R = {}; for (const k of FOUR) R[k] = OK[k].includes(A[k]);
    const why = ver('pang2') > 1 || A.fall === 'fell', fall = OK.fall.includes(A.fall) && why; S.hearing++; save(); music('trial');
    const L = [];
    if (first) L.push(J('開庭。被告柯雅婷，被訴傷害。', 'normal'), P('ke', '是我推的。判我就好。', 'sad'), P('xu', '不是她，是我！', 'sweat', { shake: 1 }), P('qin', '……是我。', 'sad'), P('jian', '那個，其實是我才對。', 'sweat'), J('通通坐下。'), J('本庭第一次看到有人搶著當被告。', 'normal'), M('四份筆錄，四個人推的位置都不一樣。'), J('辯護人，一個一個來。'));
    else L.push(J('上次還有話沒說完。辯護人，請。'));
    const SAY = {
      jian: [z(`簡家豪那時候不在屋子裡。請看${A.jian ? EV[A.jian][0] : ''}。`, 'point'), M(A.jian ? EV[A.jian][2] : '', 'think'), P('jian', '……我本來想說，沒有人會去查外送員幾點到。', 'sad')],
      qin: [z(`秦雨柔在電話旁邊。請看${A.qin ? EV[A.qin][0] : ''}。`, 'point'), M(A.qin ? EV[A.qin][2] : '', 'think'), P('qin', '我只是……不想再讓她一個人坐在那裡。', 'sad')],
      xu: [z(`許芷晴沒有碰到他。請看${A.xu ? EV[A.xu][0] : ''}。`, 'point'), M(A.xu ? EV[A.xu][2] : '', 'think'), P('xu', '可是……如果不是我……', 'sad')],
      ke: [z(`柯雅婷沒有到過門口。請看${A.ke ? EV[A.ke][0] : ''}。`, 'point'), M(A.ke ? EV[A.ke][2] : '', 'think'), P('ke', '你們都不要說了，讓我說是我就好了啊。', 'sad')]
    };
    const NO = { jian: '就是我推的啦！', qin: '所以是我。', xu: '看吧，就是我！', ke: '法官，是我。' };
    for (const k of FOUR) if (first || R[k]) L.push(...(R[k] ? SAY[k] : [A[k] ? z(`${CH[k].name}的部分，請看${EV[A[k]][0]}。`) : z(`${CH[k].name}的部分……我還沒有答案。`, 'sweat'), ...(A[k] ? [M(`光看這個，還是可能是${k === 'jian' ? '他' : '她'}。`)] : []), P(k, NO[k], 'sad')]));
    L.push(P('pang', '我不管是誰！反正有人從背後推我！', 'angry', { shake: 1 }));
    if (!fall) {
      if (OK.fall.includes(A.fall)) L.push(z('你是自己跌倒的。大門前面有一雙拖鞋。'), P('pang', '我好好走路會跌倒？我為什麼要跑？', 'smug'), z('……', 'sweat'));
      else L.push(z(A.fall ? `請看${EV[A.fall][0]}。` : '……', 'sweat'), M('所以，他是怎麼倒下的？'));
      if (first) {
        L.push(J('那就還是有人推了他。只是本庭不知道是誰。'), J('改期。你們四個，回去好好講話。', 'gavel'), { t: '你多了兩天。', at: 'office', snd: 'gavel' });
        return talk(L, c => CH[c] ? CH[c].pos : 'office', () => { S.bonus += 2; board('多了兩天。他為什麼會倒下，好像才是最重要的。'); });
      }
    } else {
      L.push(z('沒有人推你。', 'point'), z('那一分鐘，我們再走一次。'), { wait: replay },
        P('pang', '……', 'shock'), M('龐先生，那支手機，為什麼在你身上？'), P('pang', '……我只是要拿回公司的東西。', 'shock'), M('那是她的東西。這部分，檢方會另外處理。'),
        P('xu', '所以……雅婷姐沒有推他？', 'sad'), P('ke', '我以為是雨柔。', 'sad'), P('qin', '我以為是你。', 'sad'), P('jian', '……我以為是芷晴。', 'sweat'), { t: '四個人你看我，我看你。', at: 'lobby' });
    }
    L.push(P('pang', '你們感情這麼好？那要不要問問看，地址是誰給我的！', 'angry', { shake: 1 }));
    if (S.qin === 1) L.push(P('qin', '是我。我跟她們說過了。', 'normal'), P('ke', '她那天煮了一鍋湯，哭到湯都是鹹的。', 'happy'), P('pang', '……', 'shock'));
    else L.push(P('qin', '……', 'sweat'), P('ke', '雨柔？', 'sad'), P('qin', '對不起。', 'sad'), { t: '沒有人接話。', at: 'lobby' });
    L.push(J('最後一件事。燈，是怎麼暗的？', 'normal'));
    if (S.done.xu) L.push({ t: '旁聽席上，許芷晴把手藏到背後。', at: 'lobby' }, { pick: [
      ['是許芷晴關的', () => { S.light = 1; save(); return [z('是許芷晴。她想讓雅婷先跑。'), P('xu', '……對。是我關的。', 'sad'), M('你有想過，他會跌倒嗎？'), P('xu', '沒有。我只想到雅婷姐。', 'sad'), M('……檢方沒有別的問題了。', 'normal'), P('ke', '你怎麼不早說，笨蛋。', 'sad')]; }],
      ['這一段，我不說', () => { S.light = -1; save(); return [z('這一段，辯護人沒有要說的。'), J('你知道，還是不知道？'), z('……沒有要說的。', 'sad'), J('那筆錄上就空著。', 'normal')]; }]] });
    else L.push(z('……到現在，還沒有人告訴我。', 'sweat'), J('那筆錄上就空著。', 'normal'));
    L.push(J('四個人都說是自己，本庭不能因為這樣就判其中一個。', 'normal'), { c: 'judge', m: 'normal', t: '被告柯雅婷，無罪。', shake: 1, snd: 'gavel' });
    if (!fall) L.push(J('至於那天晚上是誰，本庭沒有答案。你們心裡，大概各有一個。'));
    talk(L, c => CH[c] ? CH[c].pos : 'stand', () => {
      S.fin = { end: !fall ? 'c' : S.qin !== 1 ? 'b' : S.light !== 1 ? 'd' : 'a', R, fall }; S.phase = 'end'; save(); ending();
    });
  }

  /* ---------- 結局 ---------- */
  const END = {
    a: ['沒有人推他', '四個人搶著說「是我」，結果誰都不是。那天晚上她們又煮了火鍋，還是太辣。家豪進門，把拖鞋排好，才走進去。'],
    b: ['一雙空的拖鞋', '沒有人怪秦雨柔，也沒有人知道該說什麼。月底她搬走了。冰箱上留了一張便條：湯在冷凍庫，記得吃。'],
    c: ['大家都不再提', '無罪。可是她們每個人心裡，都還有一個名字。吃飯的時候，沒有人說那個名字，也沒有人敢看那個人。'],
    d: ['筆錄上空著的一行', '沒有人推他，這件事說清楚了。只有燈是怎麼暗的，還空著。後來許芷晴每次要關燈，都會先問一聲：可以關嗎？']
  };
  function epi() {
    const S = E.S, f = S.fin, d = S.done, c = !f.fall;
    return {
      ke: c ? ['sad', '調解那天自己去的。她想問雨柔一句話，一直沒有問。'] : d.phone ? ['happy', '手機拿回來了。調解那天，三個人在門口等她，家豪還遲到。'] : ['normal', '調解那天，她把話一句一句說完了。手沒有抖。'],
      qin: S.qin === 1 ? c ? ['sad', '她說了地址的事。可是還有一件事，沒有人說得清楚。'] : ['happy', '面試上了。那天她把名片剪成四塊，拿去墊桌腳。'] : ['sad', '新的房間很小，只放得下一副碗筷。'],
      xu: c ? ['sad', '睡覺不敢關燈。'] : S.light === 1 ? ['normal', '寫了一封道歉信，寄給龐國威。她說，他很討厭，可是手一定很痛。'] : d.xu ? ['sad', '她去問小安，如果有一件事沒有人問她，要不要自己說。'] : ['sad', '有時候半夜會起來，去看那個開關。'],
      jian: c ? ['sad', '每次進門以前，會先在外面站一下。'] : ['happy', '在門口釘了一個鞋架。上面寫：請放好，會出人命。'],
      pang: c ? ['angry', '逢人就說，他被一屋子的人打。說到後來，有七個人。'] : S.light === 1 ? ['normal', '收到一封道歉信。他看了很久，沒有回，也沒有丟掉。'] : d.fall ? ['normal', '手腕的石膏拆了。有人問起，他說是自己跌倒的。'] : ['normal', '手腕的石膏拆了。他說是打球受傷的。']
    };
  }
  function ending() {
    const f = E.S.fin, ep = epi();
    const got = E.endView({ id: f.end, pz: 's2b', all: END, end: END[f.end], bg: 'inv_c12', bgm: f.end === 'c' ? 'lobby' : 'win', who: ALL, epi: ep, again: '再綁一次紅線', restart: () => { E.S = fresh(); intro(); } });
    unlock('s2b'); if (FOUR.every(k => f.R[k]) && f.fall) setTimeout(() => unlock('s2bno'), 1700); if (got.length >= 4) setTimeout(() => unlock('s2ball'), 3400);
  }
  ACH.push(['s2b', '🧶', '四個人都說是我', '第二季第二案：走到一個結局'], ['s2bno', '🩴', '誰都不是', '第二季第二案：證明四個人都沒有推'], ['s2ball', '🍲', '四副碗筷', '第二季第二案：看過四個結局']);

  function intro() {
    save(); music('lobby');
    talk([
      { t: '四月，晚上八點十五分。客廳的燈暗了一分鐘。', at: 'inv_c12' },
      { t: '燈亮的時候，有一個人倒在門口。', at: 'inv_c12' },
      P('ke', '律師，是我推的。你不用幫我想辦法。', 'sad'),
      z('……你先坐。'),
      a('倒下的是龐國威，雅婷以前的主管。右手斷了，說有人從背後推他。', 'think'),
      P('xu', '（推門進來）是我推的！', 'sweat', { shake: 1 }), P('qin', '不是她。是我。', 'sad'), P('jian', '……那個，是我啦。', 'sweat'),
      a('律師……四個人都說是自己。', 'shock'),
      z('一定有人說謊。', 'think'), z(`離開庭還有 ${DAYS} 天。先把對不上的話，找出來。`)
    ], 'office', () => board());
  }

  const CASE2 = {
    key: KEY, ev: EV, places: PLACES, title: '四個人都說是我', cast: [...ALL, 'an', 'zhou'], board, resize: () => threads(),
    start() {
      const S = E.S;
      if (!S || S.phase === 'intro') { E.S = fresh(); intro(); }
      else if (S.phase === 'end') ending();
      else { if (S.phase === 'court') S.hearing = Math.max(0, S.hearing - 1); board(); }
    }
  };
  const open = () => E.open(CASE2);

  const _rc = renderCases;
  renderCases = function () {
    _rc(); const s = E.load(KEY), n = E.ends(KEY).length;
    const b = h('button', 'cc s2card s2new', `<span class="no">第二季　第二案</span><span class="ttl">四個人都說是我</span><span class="chg">自由推理・約 15 分鐘・四個結局</span><span class="chg">燈暗了一分鐘，有人倒在門口。四個室友搶著說是自己推的。把對不上的話綁在一起，看誰先改口。</span><span class="tag open">${s && s.phase !== 'end' && s.phase !== 'intro' ? '繼續' : n ? `看過 ${n} / 4 個結局` : '隨時可玩'}</span>`);
    b.type = 'button'; b.id = 's2open2'; b.addEventListener('click', e => { e.stopPropagation(); open(); });
    document.getElementById('s2open').after(b);
  };
  renderCases();
  if (new URLSearchParams(location.search).get('s2') === '2') setTimeout(open, 300);
  window.__s2b = { open, X, SL, EV, OK, board, ask, find, ver, CASE2 };
})();
