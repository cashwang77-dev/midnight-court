/* ================= 第二季　自由推理（2026-12） =================
   獨立畫面，不進 CASES，不影響第一季的評價、解鎖與成就統計。
   玩法：軟木板上把證物用紅線拉到人身上，配一句「他做了什麼」，就去問。猜錯也會問出別的事，只是會傷到人。
   存檔 mc-s2-v1；?s2=1 直接打開；測試鉤 window.__s2。 */
(() => {
  const Q = new URLSearchParams(location.search);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches && Q.get('fxmotion') !== '1';
  const NIGHTS = 5;
  let KEY2 = 'mc-s2-v1';   // 目前開著的案件用的存檔鍵；換案由 open(案件) 切換
  const snd = (n, ...a) => { try { sfx[n] && sfx[n](...a); } catch (e) { } };
  const h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.innerHTML = x; return e; };

  /* ---------- 證物 ---------- */
  let EV = {
    jacket: ['外送外套', 'coat', '蓋在何阿財身上。內側寫著詹宏文的名字。'],
    wound: ['診斷書', 'med', '後腦著地。左小腿有一道橫的瘀青，離地約四十公分。'],
    note: ['口袋的便條', 'mail', '「共餐費三萬，給阿珠。」裝錢的信封不見了。'],
    c119: ['119 通聯', 'phone', '01:21，從超商的市話打來。男聲說：「巷口有人倒了。」沒有留名字。'],
    step: ['貨車後踏板', 'truck', '離地四十公分。整片都是灰，只有正中間擦得很乾淨。'],
    skid: ['煞車痕', 'car', '兩道，很短。是往後退的時候留下的。'],
    cam: ['巷口監視器', 'cam', '只拍得到超商門口。01:17 詹宏文的機車進來，01:18 離開。更早的畫面被貨車擋住。'],
    sticker: ['直播貼紙', 'biz', '「洪子軒　夜走老巷　每晚一點開播」。貼在電線桿上，還很新。'],
    door: ['紅門的門縫', 'doc', '葉阿珠家。門縫下的灰塵被推開一道，寬度像一個信封。'],
    clerk: ['店員的話', 'doc', '「借電話的是個手會抖的男人。以前常來買酒，現在都買無糖茶。」'],
    cam2: ['店內監視器', 'cam', '01:21，一個男人背對鏡頭講電話，左手拿著牛皮信封。'],
    order: ['接單紀錄', 'phone', '01:11，詹宏文在一公里外的麵店取餐。'],
    cart: ['翻倒的推車', 'dots', '詹宏文 01:17 到的時候，何阿財已經躺著，回收推車翻在旁邊。'],
    left: ['剛開走的車', 'car', '鄒建良在店裡聽見一聲「砰」，抬頭看到貨車的尾燈轉出巷子。'],
    said: ['鄒建良的話', 'mail', '信封是他撿的。何阿財一直念「給阿珠」，他就塞進紅門的門縫。'],
    sheet: ['送貨單', 'truck', '01:05 到 01:12，董家小館的貨車在巷口卸貨。簽名：董國樑。'],
    chat: ['聊天室截圖', 'phone', '01:11，洪子軒的直播有人留言：「剛剛那聲是什麼？」'],
    live: ['直播存檔', 'disc', '01:11，畫面只有路燈。聲音是：嗶、嗶、嗶，砰。'],
    lock: ['新換的門鎖', 'key', '葉阿珠隔天中午才從女兒家回來。進門沒多久，就找人換了鎖。'],
    tin: ['茶葉罐', 'money', '裡面有一個牛皮信封。三萬元，一張都沒少。'],
    truth: ['董國樑的話', 'doc', '他倒車時撞到東西，下車看到推車翻了，以為只是推車。隔天看到新聞才知道有人。']
  };
  const FB = { shock: ['sweat', 'sad'], angry: ['shock', 'sweat', 'sad'], think: ['normal'], point: ['angry'] };
  const face = (c, m, p) => { const k = portKey(c, 'normal', p).replace(/-[^-]*$/, ''), l = PORT[k], x = [m, ...(FB[m] || []), 'normal'].find(q => l.includes(q)); return portURL(k + '-' + x); };
  const START = ['jacket', 'wound', 'note', 'c119'];
  const WHO = ['zhan', 'zou', 'dong', 'hong', 'ye'];
  const ROLE = { zhan: '外送員・被告', zou: '超商常客', dong: '小館老闆', hong: '直播主', ye: '共餐班的阿珠' };
  const PLACE = { zhan: 'office', zou: 'inv_m7', dong: 'inv_c4', hong: 'inv_c4', ye: 'inv_c12' };
  const WHAT = { hurt: '讓他倒下了', money: '拿走了信封', call: '打了那通 119', saw: '看見了，沒有說' };

  /* 哪一句＋哪些證物說得通 → 對方會說出真正的事 */
  const TRUE = {
    zhan: { saw: ['jacket', 'cam', 'cart', 'order'] },
    zou: { call: ['c119', 'clerk', 'cam2'], money: ['cam2', 'clerk', 'note'], saw: ['c119', 'clerk', 'cam2', 'left'] },
    dong: { hurt: ['wound', 'step', 'skid', 'live', 'sheet', 'left', 'chat'], saw: ['wound', 'step', 'skid', 'live', 'sheet', 'left', 'chat'] },
    hong: { saw: ['sticker', 'chat'] },
    ye: { money: ['note', 'door', 'said', 'lock', 'cam2'] }
  };
  const HARSH = { zhan: ['hurt', 'money'], zou: ['hurt', 'money'], dong: ['hurt', 'money'], hong: ['hurt', 'money'], ye: ['hurt'] };

  const z = (t, m) => ({ c: 'zhou', m, t }), a = (t, m) => ({ c: 'an', m, t });

  /* 開口第一段：依照你怎麼問 */
  const OPEN = {
    zhan: {
      hurt: [z('是你把他撞倒的嗎？'), { c: 'zhan', m: 'shock', t: '……連律師也這樣想？', shake: 1 }],
      money: [z('信封在你那裡嗎？'), { c: 'zhan', m: 'angry', t: '我一單賺五十塊。可是我沒有拿過別人的錢。' }],
      call: [z('那通 119，是你打的吧？'), { c: 'zhan', m: 'sad', t: '……不是。我應該打的。' }],
      saw: [z('你看到他了。為什麼沒跟警察說？'), { c: 'zhan', m: 'sad', t: '……' }]
    },
    zou: {
      hurt: [z('那晚你在店裡。是不是你又喝了酒，推了他？'), { c: 'zou', m: 'angry', t: '我六十一天沒喝了。', shake: 1 }],
      money: [z('監視器拍到你拿著信封。'), { c: 'zou', m: 'shock', t: '……又是我，對吧。壞事都是我。' }],
      call: [z('借電話的人，是你嗎？'), { c: 'zou', m: 'sad', t: '……誰跟你說的？' }],
      saw: [z('你坐在店裡，外面的事都看得到。'), { c: 'zou', m: 'sad', t: '看到又怎樣。我講的話有人信嗎。' }]
    },
    dong: {
      hurt: [z('董老闆，何阿財是你撞倒的吧。'), { c: 'dong', m: 'angry', t: '你有證據嗎？沒有就不要亂講！' }],
      money: [z('信封是不是掉在你車上，被你收起來了？'), { c: 'dong', m: 'angry', t: '三萬塊？我一天的營業額都不只！' }],
      call: [z('那通 119，是你打的嗎？'), { c: 'dong', m: 'shock', t: '……不是我。怎麼了，有人打電話？' }],
      saw: [z('那天晚上，你下車看過，對不對？'), { c: 'dong', m: 'shock', t: '……你聽誰說的。' }]
    },
    hong: {
      hurt: [z('你邊走邊拍，有沒有撞到人？'), { c: 'hong', m: 'angry', t: '哈？你們律師現在也靠亂講賺流量喔？' }],
      money: [z('有人掉了一個信封，你撿到了嗎？'), { c: 'hong', m: 'angry', t: '我缺流量，不缺那個。' }],
      call: [z('119 是你打的嗎？'), { c: 'hong', m: 'normal', t: '……我手機在直播，沒辦法打。' }],
      saw: [z('那天晚上，你就在巷子裡。'), { c: 'hong', m: 'shock', t: '……我沒有拍到什麼啦。' }]
    },
    ye: {
      hurt: [z('阿珠姨，阿財伯是在你家門口倒下的。'), { c: 'ye', m: 'sad', t: '你是說……是我害的？' }],
      money: [z('阿珠姨，那三萬塊，是不是在你這裡？'), { c: 'ye', m: 'shock', t: '……！' }],
      call: [z('阿珠姨，電話是你請人打的嗎？'), { c: 'ye', t: '那天我不在，我去女兒家了。' }],
      saw: [z('那晚你有看到什麼嗎？'), { c: 'ye', t: '我不在家呀。隔天中午才回來的。' }]
    }
  };
  /* 猜得不準，也會問出一件事 */
  const SIDE = {
    zhan: [{ c: 'zhan', t: '那天我從麵店一路騎過來。手機裡有紀錄，你自己看。' }, a('一點十一分，他還在一公里外……', 'think'), { give: 'order' }],
    zou: [{ c: 'zou', t: '我坐在窗邊喝茶。外面「砰」一聲，抬頭只看到一台貨車的尾燈。' }, { c: 'zou', m: 'sad', t: '我沒有馬上出去。上次在這間店，我也是先出手的那個。' }, { give: 'left' }],
    dong: [{ c: 'dong', t: '我卸完貨就走了。單子在這裡，時間都寫得清清楚楚。' }, z('……一點十二分離開。', 'think'), { give: 'sheet' }],
    hong: [{ c: 'hong', t: '聊天室倒是有人在那邊問東問西。喏，截圖給你，別再來了。' }, { give: 'chat' }],
    ye: [{ c: 'ye', t: '最近我連門都不太敢開。上次帳戶那件事以後，看到不認識的東西就怕。' }, a('門鎖是新的。', 'think'), { give: 'lock' }]
  };
  const AGAIN = {
    zhan: [{ c: 'zhan', m: 'sad', t: '我還有一件事沒說。可是你要先告訴我，你看到了什麼。' }],
    zou: [{ c: 'zou', t: '店裡有監視器，你去看。看完還要問，我再講。' }],
    dong: [{ c: 'dong', m: 'angry', t: '我要開店了。拿得出東西再來。' }],
    hong: [{ c: 'hong', t: '我每晚都走那條巷子啊，貼紙都貼了。所以呢？' }],
    ye: [{ c: 'ye', m: 'sad', t: '……你們是不是在找什麼東西？' }]
  };
  /* 說中了 */
  const CORE = {
    zhan: [
      { c: 'zhan', m: 'sad', t: '他躺在那裡，推車翻在旁邊。我叫他，他沒有應。' },
      { c: 'zhan', m: 'sad', t: '我把外套蓋上去，手機都拿出來了。然後我想到上次。明明是我被打，坐在被告席的也是我。' },
      { c: 'zhan', m: 'sad', t: '我就走了。一分鐘。我每天都在想那一分鐘。' },
      { give: 'cart' }, { give: 'order' },
      z('你到的時候，他已經倒下了。這件事很重要。')
    ],
    zou: [
      { c: 'zou', m: 'sad', t: '……電話是我打的。我怕他們聽出我是誰，沒留名字。' },
      { c: 'zou', t: '信封掉在水溝蓋旁邊。他眼睛沒睜開，一直念「給阿珠、給阿珠」。' },
      { c: 'zou', t: '阿珠我知道，紅門那家。我就從門縫塞進去了。' },
      { give: 'said' },
      z('為什麼不跟警察說？'),
      { c: 'zou', m: 'sad', t: '一個酒鬼，半夜，手上拿著三萬塊。你會信嗎？' }
    ],
    hong: [
      { c: 'hong', m: 'sad', t: '……我有聽到。倒車的聲音，然後「砰」。' },
      { c: 'hong', t: '我轉頭，看到有人躺在地上。那時候線上有兩百多個人。' },
      { c: 'hong', m: 'sad', t: '我把鏡頭轉去拍路燈，走掉了。影片隔天我就藏起來了。' },
      { give: 'live' },
      a('嗶、嗶、嗶……是倒車的聲音。', 'shock')
    ],
    ye: [
      { c: 'ye', m: 'sad', t: '一回來，地上就有一個信封。三萬塊，沒有名字。' },
      { c: 'ye', m: 'sad', t: '我以為又是那些人。上次也是這樣，莫名其妙有錢進來，然後警察就來了。' },
      { c: 'ye', t: '我一張都沒有動。放在茶葉罐裡，每天晚上起來看一次。' },
      { give: 'tin' },
      z('阿珠姨，這是阿財伯要給你的共餐費。'),
      { c: 'ye', m: 'shock', t: '……阿財？那他怎麼了？' }
    ],
    dong: [
      { c: 'dong', m: 'shock', t: '……', shake: 1 },
      { c: 'dong', m: 'sad', t: '倒車的時候，碰到一個東西。我下車看，推車翻了。我以為就是推車。' },
      { c: 'dong', m: 'sad', t: '隔天看到新聞，我去把踏板擦了。擦到一半，手一直抖。' },
      { give: 'truth' }
    ]
  };

  /* 現場 */
  let PLACES = {
    alley: {
      bg: 'inv_c4', name: '巷口', sub: '一點多，跟那天晚上同一個時間', start: '50%',
      spots: [
        { id: 'step', x: 31, y: 74, w: 13, h: 8, ev: 'step', t: [a('後踏板好髒。可是正中間這一塊，有人特別擦過。', 'think')] },
        { id: 'skid', x: 53, y: 83, w: 19, h: 15, ev: 'skid', t: [z('煞車痕很短，方向是往後。', 'think')] },
        { id: 'cam', x: 73, y: 15, w: 6, h: 7, ev: 'cam', t: [a('監視器只對著超商門口。貨車停在那裡，後面就什麼都看不到。')] },
        { id: 'pole', x: 77.5, y: 54, w: 4, h: 14, ev: 'sticker', t: [a('這張貼紙是新的。每晚一點，那天他應該也在。', 'think')] },
        { id: 'door', x: 95.5, y: 42, w: 4.5, h: 50, ev: 'door', t: [z('沒有人應門。'), a('律師，你看門縫。灰塵被推開了一道。', 'shock')] },
        { id: 'moto', x: 71.5, y: 61, w: 5.5, h: 19, t: [a('這台不是詹先生的。引擎是冷的，還長了一點青苔。')] },
        { id: 'win', x: 80, y: 13, w: 7, h: 16, t: [{ c: 'zhou', t: '樓上的燈亮著。有人把窗簾拉了起來。' }] }
      ]
    },
    store: {
      bg: 'inv_m7', name: '超商', sub: '店員換班前還有一點時間', start: '30%',
      spots: [
        { id: 'reg', x: 38, y: 46, w: 9, h: 12, ev: 'clerk', t: [a('店員說，借電話的人他認得。')] },
        { id: 'cam', x: 31, y: 16, w: 5.5, h: 7, ev: 'cam2', t: [a('店裡的監視器拍到了。只有背影。'), z('他左手拿著一個信封。', 'think')] },
        { id: 'fri', x: 78, y: 22, w: 21, h: 52, t: [a('無糖茶那一格，少了好幾瓶。')] },
        { id: 'seat', x: 0, y: 10, w: 14, h: 58, t: [z('從這裡看出去，整條巷子都在眼前。')] }
      ]
    }
  };

  /* ---------- 狀態 ---------- */
  let S = null, root, el = {}, alive = 0;
  const fresh = () => ({ v: 1, night: 0, ev: START.slice(), core: {}, side: {}, cold: {}, links: {}, seen: {}, tried: [], who: null, what: null, card: null, hearing: 0, bonus: 0, dongSelf: 0, dongTold: 0, phase: 'intro', fin: null });
  const load = (k = KEY2) => { try { const s = JSON.parse(localStorage.getItem(k)); return s && s.v === 1 ? s : null; } catch (e) { return null; } };
  const save = () => { try { localStorage.setItem(KEY2, JSON.stringify(S)); } catch (e) { } };
  const ends = (k = KEY2) => { try { return JSON.parse(localStorage.getItem(k + '-ends')) || []; } catch (e) { return []; } };
  const left = () => NIGHTS + S.bonus - S.night;

  /* ---------- 樣式 ---------- */
  document.head.appendChild(h('style', '', `
#s2{position:fixed;inset:0;z-index:70;background:#0b0908;color:var(--fg);font-family:var(--f-body);overflow:hidden;user-select:none;-webkit-user-select:none}
#s2 button{font:inherit;color:inherit;cursor:pointer}
#s2 .v{position:absolute;inset:0;overflow:hidden;animation:s2in .45s ease-out}
@keyframes s2in{from{opacity:0}}
#s2 .x{position:absolute;right:calc(10px + env(safe-area-inset-right,0px));top:calc(10px + env(safe-area-inset-top,0px));z-index:30;background:rgba(10,8,7,.6);border:1px solid var(--line);border-radius:4px;padding:8px 14px;font-size:13px}
/* 對話場景：框永遠蓋滿畫面，比例固定，桌子的前景才對得準 */
.s2f{position:absolute;left:50%;bottom:0;transform:translateX(-50%);aspect-ratio:1376/768;height:max(100%,calc(100vw*.5582))}
.s2f>img,.s2f .fgi{position:absolute;inset:0;width:100%;height:100%;display:block}
.s2f .bgi{animation:s2zoom 24s ease-in-out infinite alternate;filter:brightness(.8)}
@keyframes s2zoom{to{transform:scale(1.03)}}
.s2f .ch{position:absolute;left:50%;height:82%;bottom:-1%;transform:translateX(-50%);filter:drop-shadow(0 8px 20px rgba(0,0,0,.55));z-index:1}
.s2f .ch img{height:100%;width:auto;display:block;animation:breathe 5s ease-in-out infinite;transform-origin:50% 100%}
.s2f .ch.in{animation:s2ch .32s cubic-bezier(.2,.9,.3,1)}
.s2f .ch.emo img{animation:emote .34s cubic-bezier(.2,1.6,.4,1)}
.s2f .ch.talk img{animation:speak .28s ease-in-out infinite alternate}
@keyframes s2ch{from{opacity:0;transform:translateX(-44%)}}
.s2f .fgi{z-index:2}
#s2 .shk{animation:s2shk .4s}
@keyframes s2shk{20%{transform:translate(-9px,4px)}40%{transform:translate(8px,-3px)}60%{transform:translate(-6px,2px)}80%{transform:translate(4px,0)}}
#s2 .say{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));width:min(720px,calc(100% - 24px));box-sizing:border-box;z-index:6;background:rgba(18,14,12,.88);border:1px solid #6a5434;border-radius:6px;padding:20px 20px 16px;min-height:92px;cursor:pointer}
#s2 .say b{position:absolute;top:-14px;left:14px;background:#2a1a10;border:1px solid #8a6a3a;color:#e9d39b;font:600 14px var(--f-display);letter-spacing:.16em;padding:3px 12px}
#s2 .say p{margin:0;font-size:17px;line-height:1.7;text-align:left}
#s2 .say i{position:absolute;right:14px;bottom:8px;color:var(--brass);font-style:normal;animation:s2nx 1s infinite alternate}
@keyframes s2nx{to{transform:translateY(4px)}}
#s2 .say.nar p{color:#cbbfa8;font-family:var(--f-hand);font-size:18px}
#s2 .pick{position:absolute;left:50%;bottom:calc(150px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:8;width:min(460px,calc(100% - 40px));display:flex;flex-direction:column;gap:10px}
#s2 .pick button{background:rgba(26,20,16,.94);border:1px solid var(--brass);border-radius:4px;padding:14px;font-size:16px;animation:s2up .35s both}
#s2 .pick button:nth-child(2){animation-delay:.08s}
@keyframes s2up{from{opacity:0;transform:translateY(14px)}}
/* 拿到證物 */
#s2 .got{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:rgba(6,5,4,.6);cursor:pointer}
#s2 .got div{width:min(300px,76vw);background:#f1e8d6;color:#2a211b;padding:26px 20px 20px;text-align:center;box-shadow:0 18px 50px #000;transform:rotate(-2deg);animation:s2card .5s cubic-bezier(.2,1.3,.4,1);position:relative}
#s2 .got div::before,.s2c::before,.s2p::before{content:"";position:absolute;left:50%;top:-6px;width:13px;height:13px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff8d7c,#b3202a 60%,#6d0f16);box-shadow:0 3px 4px rgba(0,0,0,.5);z-index:2}
@keyframes s2card{from{opacity:0;transform:translateY(-60px) rotate(14deg) scale(1.3)}}
#s2 .got svg{width:76px;height:76px}
#s2 .got b{display:block;font:900 20px var(--f-display);margin:8px 0}
#s2 .got p{margin:0;font-size:15px;line-height:1.7;text-align:left}
/* 現場 */
#s2 .inv{position:absolute;inset:0;overflow-x:auto;overflow-y:hidden;display:flex;align-items:center;scrollbar-width:none}
#s2 .inv::-webkit-scrollbar{display:none}
#s2 .inv .im{position:relative;flex:none;margin:auto;aspect-ratio:1376/768;height:min(100%,calc(100vw*.5582))}
@media (orientation:portrait){#s2 .inv .im{height:64vh}}
#s2 .inv .im>img{width:100%;height:100%;display:block}
.s2s{position:absolute;background:none;border:0;padding:0;min-width:44px;min-height:44px}
.s2s::after{content:"";position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px;border-radius:50%;background:rgba(255,226,150,.85);box-shadow:0 0 0 0 rgba(255,226,150,.6);animation:s2pul 2.2s infinite}
.s2s.dn::after{background:rgba(160,150,130,.4);animation:none;width:8px;height:8px;margin:-4px}
@keyframes s2pul{70%{box-shadow:0 0 0 18px rgba(255,226,150,0)}100%{box-shadow:0 0 0 0 rgba(255,226,150,0)}}
#s2 .cap{position:absolute;left:14px;top:calc(12px + env(safe-area-inset-top,0px));z-index:5;text-shadow:0 2px 6px #000;pointer-events:none}
#s2 .cap b{font:900 20px var(--f-display);color:#f3d48a;display:block}
#s2 .cap span{font-size:13px;color:#cbbfa8}
#s2 .goB{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:5;background:#3a2617;border:1px solid var(--brass);border-radius:4px;padding:12px 26px}
/* 軟木板 */
.s2b{position:absolute;inset:0;background-size:cover;background-position:60% 40%;display:flex;align-items:center;justify-content:center;padding:calc(6px + env(safe-area-inset-top,0px)) calc(6px + env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) calc(6px + env(safe-area-inset-left,0px));box-sizing:border-box}
.s2b .bd{position:relative;width:min(1080px,100%);height:min(760px,100%);box-sizing:border-box;border:10px solid #4a2e1b;border-radius:4px;box-shadow:0 0 0 1px #1d1108,0 20px 60px #000,inset 0 0 60px rgba(40,16,4,.65);background:radial-gradient(circle at 20% 30%,rgba(255,230,180,.12) 0 1px,transparent 2px) 0 0/9px 11px,radial-gradient(circle at 70% 60%,rgba(60,28,8,.28) 0 1px,transparent 2px) 0 0/7px 8px,linear-gradient(135deg,#a97a4a,#8b5f35);display:grid;grid-template:auto auto auto 1fr auto/1fr;gap:8px;padding:8px 10px 10px;touch-action:none}
.s2b svg.th{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:visible}
.s2b svg.th path{fill:none;stroke:#c41f2c;stroke-width:2.6;stroke-linecap:round;filter:drop-shadow(0 3px 2px rgba(0,0,0,.45))}
.s2b svg.th path.nw{stroke-dasharray:1;animation:s2dr .5s ease-out}
@keyframes s2dr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.s2b svg.th path.of{opacity:.35}
.s2b .tp{display:flex;align-items:center;gap:8px;color:#2a1608;padding-right:70px;min-height:36px}
.s2b .tp b{font:900 16px var(--f-display);margin-right:auto}
.s2b .mo{display:flex;gap:4px;align-items:center;font-size:13px;font-weight:700}
.s2b .mo i{width:13px;height:13px;border-radius:50%;background:#fbe7a8;box-shadow:0 0 6px #ffe9a0}
.s2b .mo i.g{background:none;box-shadow:inset 0 0 0 1.5px rgba(60,30,10,.5)}
.s2ph{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.s2p{position:relative;background:#f5efe2;border:0;padding:5px 5px 4px;box-shadow:0 4px 9px rgba(0,0,0,.42);color:#2a211b!important;transition:transform .18s;min-width:0}
.s2p:nth-child(odd){transform:rotate(-1.6deg)}.s2p:nth-child(even){transform:rotate(1.3deg)}
.s2p span.im{display:block;height:clamp(58px,13vh,118px);overflow:hidden;background:linear-gradient(#5c6a78,#39424d)}
.s2p img{width:100%;height:190%;object-fit:cover;object-position:50% 0;display:block;pointer-events:none}
.s2p b{display:block;font:700 13px var(--f-hand);line-height:1.35;white-space:nowrap}
.s2p small{display:block;font-size:10px;color:#75654f;white-space:nowrap;overflow:hidden;text-overflow:clip}
.s2p.on{outline:3px solid #c41f2c;transform:scale(1.05);z-index:3}
.s2p.dn .im::after{content:"談過了";position:absolute;right:4px;top:38%;border:2px solid #b3202a;color:#b3202a;background:rgba(245,239,226,.85);font:900 12px var(--f-display);padding:1px 4px;transform:rotate(-12deg)}
.s2p.cd img{filter:saturate(.35) brightness(.75)}
.s2w{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.s2w button{background:#fbf3a8;border:0;color:#2a211b!important;padding:9px 4px;font:700 14px var(--f-hand)!important;box-shadow:0 3px 6px rgba(0,0,0,.35);transition:transform .15s}
.s2w button.on{outline:3px solid #c41f2c;transform:scale(1.04)}
.s2cs{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));grid-auto-rows:minmax(48px,78px);gap:9px 7px;align-content:start;min-height:0;overflow:hidden;padding-top:6px}
.s2c{position:relative;background:#f1e8d6;border:0;padding:4px 3px 3px;box-shadow:0 3px 7px rgba(0,0,0,.4);color:#2a211b!important;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;min-width:0;min-height:0}
.s2c::before{width:9px;height:9px;margin-left:-5px;top:-4px}
.s2c:nth-child(3n){transform:rotate(-1.5deg)}.s2c:nth-child(3n+1){transform:rotate(1.2deg)}
.s2c svg{width:34px;flex:0 1 34px;min-height:0;pointer-events:none}
.s2c b{font-size:12px;line-height:1.2;white-space:nowrap}
.s2c.on{outline:3px solid #2f6fae}
.s2c.lk{background:#ffdccf}
.s2c.nw{animation:s2card .5s both}
.s2d{background:rgba(24,16,11,.9);border-radius:4px;padding:9px 12px;display:flex;flex-direction:column;gap:7px;color:var(--fg)}
.s2d p{margin:0;font-size:14px;line-height:1.55;min-height:43px}
.s2d .r{display:flex;gap:7px;flex-wrap:wrap}
.s2d .r button{flex:1 1 auto;background:#33261c;border:1px solid var(--line);border-radius:4px;padding:10px 8px;font-size:14px;min-height:42px;white-space:nowrap}
.s2d .r button.k{background:#8c1c25;border-color:#d9626a;color:#fff}
.s2d .r button:disabled{opacity:.4;cursor:default}
@media (max-width:560px){.s2p small{display:none}.s2w{grid-template-columns:1fr 1fr}.s2cs{grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(38px,72px)}.s2ph{gap:5px}.s2c b{font-size:11px}.s2b .bd{border-width:6px;padding:6px 7px 7px}}
@media (max-height:520px) and (orientation:landscape){#s2 .pick{flex-direction:row;bottom:112px;width:min(560px,80%)}#s2 .pick button{flex:1;padding:10px}#s2 .say{min-height:58px;padding:16px 18px 10px}.s2b .bd{grid-template:auto auto auto 1fr/46% 1fr;column-gap:14px;border-width:6px;padding:4px 8px 6px;gap:5px 14px}.s2b .tp{grid-column:1/3;min-height:30px}.s2cs{grid-column:2;grid-row:2/5;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(40px,58px)}.s2ph,.s2w,.s2d{grid-column:1}.s2w{grid-template-columns:1fr 1fr;gap:4px}.s2w button{padding:5px 2px}.s2p small{display:none}.s2p span.im{height:54px}.s2d{align-self:end;padding:6px 8px;gap:4px}.s2d p{font-size:13px;min-height:40px}.s2d .r button{padding:5px;min-height:34px;font-size:13px}.s2c svg{flex-basis:26px;width:26px}}
/* 開庭前：三個問題 */
.s2q{position:absolute;inset:0;background:rgba(10,8,7,.9);z-index:12;overflow:auto;padding:calc(20px + env(safe-area-inset-top,0px)) 14px 30px;box-sizing:border-box}
.s2q .in{max-width:680px;margin:0 auto;display:flex;flex-direction:column;gap:12px}
.s2q h3{font:900 20px var(--f-display);color:#f3d48a;margin:0}
.s2q .o{display:flex;flex-wrap:wrap;gap:8px}
.s2q .o button{background:#241b15;border:1px solid var(--line);border-radius:4px;padding:10px 13px;min-height:44px;font-size:15px}
.s2q .o button.on{background:#8c1c25;border-color:#d9626a;color:#fff}
.s2q .o.e button{background:#e9dfca;color:#2a211b!important;font-size:13px;padding:8px 10px;min-height:44px}
.s2q .o.e button.on{background:#ffcbb8;outline:2px solid #c41f2c}
.s2q small{color:var(--muted)}
.s2q .big{background:#8c1c25;border:1px solid #d9626a;border-radius:4px;padding:14px;font-size:17px}
.s2q .big:disabled{opacity:.35}
/* 結局 */
.s2e{position:absolute;inset:0;overflow:auto;background-size:cover;background-position:center;padding:calc(30px + env(safe-area-inset-top,0px)) 16px 40px;box-sizing:border-box;text-align:center}
.s2e .t{font:900 clamp(24px,5vw,40px) var(--f-display);color:#f3d48a;margin:0 0 6px;animation:s2up .8s both}
.s2e .s{color:#cbbfa8;margin:0 auto 22px;max-width:520px;line-height:1.8;text-align:left}
.s2e .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:18px 14px;max-width:900px;margin:0 auto 24px}
.s2e .s2p{animation:s2card .6s both;padding-bottom:9px;cursor:default}
.s2e .s2p span.im{height:120px}
.s2e .s2p p{margin:4px 2px 0;font-size:13px;line-height:1.55;text-align:left}
.s2e .bt{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.s2e .bt button{background:#3a2617;border:1px solid var(--brass);border-radius:4px;padding:12px 22px}
.cc.s2card{border-color:#8c1c25!important;background:linear-gradient(120deg,rgba(140,28,37,.28),transparent 70%)}
.cc.s2new .ttl::after{content:"新";margin-left:10px;background:#c0262f;color:#fff;font:700 12px var(--f-body);padding:2px 7px;border-radius:3px;vertical-align:middle}
@media (prefers-reduced-motion:reduce){#s2 *,.s2e *{animation:none!important}}
`));

  /* ---------- 對話 ---------- */
  const sceneBG = p => p.startsWith('inv_') ? `${ASSET}img/bg/${p}.webp` : bgURL(p);
  function talk(lines, loc, done) {
    const me = ++alive, v = view(), f = h('div', 's2f'), say = h('div', 'say'); say.setAttribute('role', 'button'); say.tabIndex = 0;
    v.append(f, say);
    let i = 0, tm = null, full = '', cur = null, who = null, pos = null, cbk = null;
    function bg(p) {
      if (pos === p) return; pos = p;
      f.innerHTML = `<img class="bgi" src="${sceneBG(p)}" alt="">`;
      if (BGIMG[p]) f.appendChild(h('img', 'fgi')), f.lastChild.src = bgURL(p), f.lastChild.alt = '', f.lastChild.style.clipPath = `inset(${BGIMG[p] * 100}% 0 0 0)`;
      if (!RM()) f.querySelector('.bgi').animate([{ opacity: 0 }, { opacity: 1 }], 350);
      cur = null; who = null;
    }
    function char(c, m) {
      const p = pos, u = face(c, m, p);
      if (who !== c) {
        cur && cur.remove(); cur = h('div', 'ch in', `<img src="${u}" alt="" draggable="false">`); who = c;
        const court = { bench: ['5%', '76%'], pros: ['8%', '82%'], def: ['7%', '82%'], stand: ['12%', '78%'] }[p];
        if (court) cur.style.bottom = court[0], cur.style.height = court[1];
        f.insertBefore(cur, f.querySelector('.fgi'));
      } else { const im = cur.firstChild; if (!im.src.endsWith(u)) { im.src = u; cur.classList.remove('in', 'emo'); void cur.offsetWidth; cur.classList.add('emo'); } }
    }
    function end() { clearInterval(tm); tm = null; say.querySelector('p').textContent = full; cur && cur.classList.remove('talk'); say.querySelector('i').hidden = false; }
    function next() {
      if (me !== alive) return;
      if (tm) return end();
      if (cbk) return;
      const s = lines[i++];
      if (!s) { alive++; return done(); }
      if (s.give) { if (S.ev.includes(s.give)) return next(); cbk = 1; return give(s.give, () => { cbk = null; next(); }); }
      if (s.do) { s.do(); return next(); }
      if (s.wait) { cbk = 1; return s.wait(v, () => { if (me !== alive) return; cbk = null; next(); }); }
      if (s.pick) {
        cbk = 1; const p = h('div', 'pick');
        s.pick.forEach(([t, fn]) => { const b = h('button', '', t); b.type = 'button'; b.onclick = e => { e.stopPropagation(); snd('press'); p.remove(); cbk = null; const more = fn(); if (more) lines.splice(i, 0, ...more); next(); }; p.append(b); });
        v.append(p); return;
      }
      const c = s.c, court = s.at === 'court';
      bg(court ? CH[c].pos : s.at || (typeof loc === 'function' ? loc(c) : loc));
      if (c) char(c, s.m || 'normal'); else if (cur) { cur.remove(); cur = who = null; }
      say.className = 'say' + (c ? '' : ' nar');
      say.innerHTML = (c ? `<b>${CH[c].name}</b>` : '') + '<p></p><i hidden>▼</i>';
      full = s.t; const p = say.querySelector('p'); let k = 0;
      cur && cur.classList.add('talk');
      if (s.shake) { f.parentNode.classList.remove('shk'); void f.offsetWidth; f.parentNode.classList.add('shk'); snd('boom'); }
      if (s.snd) snd(s.snd);
      tm = setInterval(() => { if (me !== alive) return clearInterval(tm); p.textContent = full.slice(0, ++k); if (k % 2) snd('blip'); if (k >= full.length) end(); }, 28);
    }
    v.addEventListener('click', e => { if (!e.target.closest('.pick,.got,.x')) next(); });
    v._next = next; next();
  }
  function give(k, done) {
    S.ev.push(k); S.nw = (S.nw || []).concat(k); save(); snd('get');
    const [n, i, d] = EV[k], g = h('div', 'got', `<div><svg viewBox="0 0 48 48">${ICON[i]}</svg><b>${n}</b><p>${d}</p></div>`);
    root.append(g); g._go = () => { g._go = null; g.remove(); done(); };
    g.onclick = e => { e.stopPropagation(); g._go && g._go(); };
  }
  function view() {
    const v = h('div', 'v'); root.querySelectorAll('.v').forEach(x => x.remove()); root.prepend(v); return v;
  }

  /* ---------- 現場 ---------- */
  function place(id) {
    alive++; S.phase = 'board'; const P0 = PLACES[id], v = view(), sc = h('div', 'inv'), im = h('div', 'im', `<img src="${sceneBG(P0.bg)}" alt="${P0.name}" draggable="false">`);
    sc.append(im); v.append(sc, h('div', 'cap', `<b>${P0.name}</b><span>${P0.sub}</span>`));
    const key = s => id + ':' + s.id;
    for (const s of P0.spots) {
      const b = h('button', 's2s' + (S.seen[key(s)] ? ' dn' : '')); b.type = 'button'; b.setAttribute('aria-label', '查看');
      b.dataset.id = s.id; b.style.cssText = `left:${s.x}%;top:${s.y}%;width:${s.w}%;height:${s.h}%`;
      b.onclick = () => {
        if (v.querySelector('.say')) return;
        snd('press'); S.seen[key(s)] = 1; b.classList.add('dn'); save();
        mini(v, s.t, () => { if (s.ev && !S.ev.includes(s.ev)) give(s.ev, () => { }); });
      };
      im.append(b);
    }
    const go = h('button', 'goB', '回事務所'); go.type = 'button'; go.onclick = () => { snd('page'); K.board(); }; v.append(go);
    // 直式手機：鏡頭先從左掃到右再停下，讓人知道畫面可以滑
    requestAnimationFrame(() => {
      const w = sc.scrollWidth - sc.clientWidth, to = w * parseFloat(P0.start) / 100; if (w < 8 || RM()) { sc.scrollLeft = to; return; }
      let t0 = 0, stop = 0; sc.addEventListener('pointerdown', () => { stop = 1; }, { once: true });
      const st = t => { if (stop || !sc.isConnected) return; t0 = t0 || t; const k = Math.min(1, (t - t0) / 2200), e = .5 - Math.cos(Math.PI * k) / 2; sc.scrollLeft = k < .65 ? w * Math.min(1, e / .72) : w + (to - w) * (k - .65) / .35; if (k < 1) requestAnimationFrame(st); };
      requestAnimationFrame(st);
    });
  }
  function mini(v, lines, done) {
    let i = 0; const say = h('div', 'say'); v.append(say);
    const go = v.querySelector('.goB'); if (go) go.hidden = true;
    const nx = () => { const s = lines[i++]; if (!s) { say.remove(); if (go) go.hidden = false; v._next = null; return done(); } snd('page'); say.innerHTML = `<b>${CH[s.c].name}</b><p>${s.t}</p><i>▼</i>`; };
    say.onclick = e => { e.stopPropagation(); nx(); }; v._next = nx; nx();
  }

  /* ---------- 軟木板 ---------- */
  function hint() {
    const c = S.core, n = Object.keys(S.seen);
    if (!n.some(x => x.startsWith('alley'))) return '我們先去巷口看看吧。';
    if (!n.some(x => x.startsWith('store'))) return '119 是從超商打的。店裡也該去一趟。';
    if (!c.zou && S.ev.includes('clerk')) return '借電話、手會抖、改喝無糖茶……我好像認識這個人。';
    if (!c.dong && S.ev.includes('step')) return '小腿的瘀青離地四十公分。有什麼東西也是四十公分高？';
    if (!c.ye) return '便條寫著「給阿珠」。那信封最後到了沒有？';
    if (!c.hong) return '每晚一點都有人在那條巷子直播。他那天有開播嗎？';
    if (!c.zhan) return '詹先生的外套蓋在阿財伯身上。搶錢的人會這樣做嗎？';
    return '每個人都說了。律師，我們開庭吧。';
  }
  function board(msg) {
    alive++; S.phase = 'board'; save(); music('lobby');
    const v = view(), w = h('div', 's2b'); w.style.backgroundImage = `linear-gradient(rgba(10,7,5,.55),rgba(10,7,5,.7)),url(${bgURL('office')})`;
    const bd = h('div', 'bd'); w.append(bd); v.append(w); el = { bd };
    const mo = Array.from({ length: NIGHTS + S.bonus }, (_, i) => `<i class="${i < S.night ? 'g' : ''}"></i>`).join('');
    bd.append(h('div', 'tp', `<b>最後一單</b><span class="mo" aria-label="開庭前還有 ${left()} 個晚上">${mo}</span>`));
    const ph = h('div', 's2ph'), wt = h('div', 's2w'), cs = h('div', 's2cs'), dt = h('div', 's2d');
    for (const p of WHO) {
      const b = h('button', 's2p', `<span class="im"><img src="${face(p, S.core[p] ? 'sad' : 'normal', 'office')}" alt=""></span><b>${CH[p].name}</b><small>${ROLE[p]}</small>`);
      b.type = 'button'; b.dataset.p = p; b.onclick = () => { snd('tick'); S.who = S.who === p ? null : p; S.msg = null; paint(); }; ph.append(b);
    }
    for (const k in WHAT) { const b = h('button', '', WHAT[k]); b.type = 'button'; b.dataset.w = k; b.onclick = () => { snd('tick'); S.what = S.what === k ? null : k; S.msg = null; paint(); }; wt.append(b); }
    const nw = S.nw || []; S.nw = [];
    for (const k of S.ev) {
      const b = h('button', 's2c' + (nw.includes(k) ? ' nw' : ''), `<svg viewBox="0 0 48 48">${ICON[EV[k][1]]}</svg><b>${EV[k][0]}</b>`);
      b.type = 'button'; b.dataset.k = k; drag(b, k); cs.append(b);
    }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'th');
    bd.append(ph, wt, cs, dt, svg); Object.assign(el, { ph, wt, cs, dt, svg });
    S.msg = msg || null; if (S.card && !S.ev.includes(S.card)) S.card = null;
    paint();
    setTimeout(() => el.bd === bd && threads(), 560);
  }
  const xy = (e, r) => { const q = e.getBoundingClientRect(); return [q.left - r.left + q.width / 2, q.top - r.top + 2]; };
  const curve = (p, q) => `M${p[0]} ${p[1]}Q${(p[0] + q[0]) / 2} ${Math.max(p[1], q[1]) - Math.abs(p[1] - q[1]) * .3 + 16} ${q[0]} ${q[1]}`;
  function threads(nk) {
    if (!el.svg || !el.svg.isConnected) return; const r = el.svg.getBoundingClientRect(); let s = '';
    for (const p in S.links) for (const k of S.links[p]) {
      const c = el.cs.querySelector(`[data-k="${k}"]`), f = el.ph.querySelector(`[data-p="${p}"]`); if (!c || !f) continue;
      s += `<path pathLength="1" class="${nk === p + k ? 'nw' : ''}${S.who && S.who !== p ? ' of' : ''}" d="${curve(xy(c, r), xy(f, r))}"/>`;
    }
    el.svg.innerHTML = s;
  }
  function link(p, k) {
    const L = S.links[p] || (S.links[p] = []);
    if (L.includes(k)) { L.splice(L.indexOf(k), 1); snd('page'); paint(); return; }
    L.push(k); while (L.length > 2) L.shift();
    S.who = p; S.card = k; S.msg = null; snd('swoosh'); paint(p + k);
  }
  function drag(b, k) {
    let st = null;
    b.addEventListener('pointerdown', e => { st = [e.clientX, e.clientY, 0]; try { b.setPointerCapture(e.pointerId); } catch (x) { } });
    b.addEventListener('pointermove', e => {
      if (!st) return; if (!st[2] && Math.hypot(e.clientX - st[0], e.clientY - st[1]) < 9) return;
      if (!st[2]) { st[2] = 1; threads(); el.tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.svg.append(el.tmp); }
      const r = el.svg.getBoundingClientRect(); el.tmp.setAttribute('d', curve(xy(b, r), [e.clientX - r.left, e.clientY - r.top]));
      const o = over(e); el.ph.querySelectorAll('.s2p').forEach(x => x.style.outline = x === o ? '3px solid #ffd98a' : '');
    });
    const up = e => {
      if (!st) return; const m = st[2]; st = null; el.tmp && el.tmp.remove(); el.tmp = null;
      if (!m) { if (e.type === 'pointerup') { S.card = k; S.msg = null; snd('tick'); paint(); } return; }
      const o = e.type === 'pointerup' && over(e); el.ph.querySelectorAll('.s2p').forEach(x => x.style.outline = '');
      if (o && !(S.links[o.dataset.p] || []).includes(k)) link(o.dataset.p, k); else threads();
    };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('click', e => { if (e.detail === 0) { S.card = k; S.msg = null; paint(); } });   // 鍵盤
  }
  const over = e => { const x = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.closest && n.closest('.s2p')); return x && x.closest('.s2p'); };
  function paint(nk) {
    save(); const p = S.who, L = (p && S.links[p]) || [];
    el.ph.querySelectorAll('.s2p').forEach(b => { const q = b.dataset.p; b.classList.toggle('on', q === p); b.classList.toggle('dn', !!S.core[q]); b.classList.toggle('cd', !!S.cold[q]); b.setAttribute('aria-pressed', q === p); });
    el.wt.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.w === S.what); b.setAttribute('aria-pressed', b.dataset.w === S.what); });
    el.cs.querySelectorAll('.s2c').forEach(b => { b.classList.toggle('on', b.dataset.k === S.card); b.classList.toggle('lk', L.includes(b.dataset.k)); });
    let t = S.msg;
    if (!t && p && S.core[p]) t = `${CH[p].name}已經把那晚的事說出來了。`;
    if (!t && S.card && !(p && S.what && L.includes(S.card))) t = `<b>${EV[S.card][0]}</b>　${EV[S.card][2]}`;
    if (!t && p && S.what) t = `「${CH[p].name}${WHAT[S.what]}。」${L.length ? '憑的是' + L.map(k => EV[k][0]).join('、') + '。' : '還沒有拉上證物，只是猜。'}`;
    if (!t) t = p ? `${CH[p].name}做了什麼？` : '那天晚上，誰做了什麼？把證物拉到照片上，挑一句話，然後去問。';
    el.dt.innerHTML = `<p>${t}</p>`;
    const r1 = h('div', 'r'), B = (x, fn, c, dis) => { const b = h('button', c || '', x); b.type = 'button'; b.disabled = !!dis; b.onclick = fn; r1.append(b); return b; };
    if (p && S.card && !S.core[p]) B(L.includes(S.card) ? '拆掉紅線' : `紅線拉到${CH[p].name}`, () => link(p, S.card));
    if (left() > 0) B('就這樣去問', ask, 'k', !(p && S.what) || S.core[p]).id = 's2ask';
    B('巷口', () => { snd('page'); place('alley'); }); B('超商', () => { snd('page'); place('store'); });
    B('問小安', () => { S.msg = '小安：' + hint(); snd('tick'); paint(); });
    B('開庭', () => { snd('gavel'); prep(); }, left() > 0 ? '' : 'k').id = 's2court';
    el.dt.append(r1); threads(nk);
  }

  /* ---------- 去問 ---------- */
  function ask() {
    const p = S.who, w = S.what, L = (S.links[p] || []).slice(), sig = p + w + L.slice().sort().join();
    if (S.tried.includes(sig)) { S.msg = '同樣的話已經問過了。換個說法，或換一條線。'; snd('bad'); return paint(); }
    const ok = TRUE[p][w] && L.some(k => TRUE[p][w].includes(k));
    S.tried.push(sig); S.night++; snd('stamp');
    const harsh = HARSH[p].includes(w) && !(p === 'dong' && ok);
    let ln = [{ t: ['第一個晚上。', '第二個晚上。', '第三個晚上。', '第四個晚上。', '第五個晚上。', '開庭前一天的晚上。'][Math.min(S.night - 1, 5)] }, ...OPEN[p][w]];
    if (ok) {
      if (L[0]) ln.push(z(`（把「${EV[L.find(k => TRUE[p][w].includes(k))][0]}」放在桌上）`));
      ln = ln.concat(CORE[p]); S.core[p] = 1; S.wasCold = p === 'dong' ? !!S.cold.dong : S.wasCold;
      if (!harsh) delete S.cold[p];
      if (p === 'dong') ln.push(...dongChoice());
      if (harsh) { S.cold[p] = 1; ln.push({ c: p, m: 'angry', t: p === 'zou' ? '你一進門就當我是賊。……算了，我習慣了。' : '話我說完了。你走吧。' }); }
    } else {
      if (S.side[p]) ln = ln.concat(AGAIN[p]); else { ln = ln.concat(SIDE[p]); S.side[p] = 1; }
      if (harsh) { S.cold[p] = 1; ln.push(a(COLD[p], 'sad')); }
    }
    // 先把結果寫進存檔，中途離開也不會少拿證物
    const gives = ln.filter(s => s.give).map(s => s.give); S.pend = gives; save();
    music(ok ? 'pursuit' : 'cross');
    talk(ln, PLACE[p], () => { S.pend = null; S.what = null; S.card = null; if (S.core[p]) S.who = null; board(ok ? `${CH[p].name}說出來了。` : left() > 0 ? '不太對。不過，多知道了一件事。' : null); });
  }
  const COLD = { zhan: '律師……他剛剛看我們的眼神，跟看警察一樣。', zou: '他把茶放回架上，沒有買就走了。', dong: '他把鐵門拉下來了。下次來，他會有準備。', hong: '他把我們封鎖了。', ye: '她坐在那裡，手一直在抖。' };
  function dongChoice() {
    const later = () => { S.dongTold = 1; save(); return [z('明天開庭，我會說出來。'), { c: 'dong', m: 'sad', t: '……好。' }]; };
    const self = () => {
      if (S.wasCold) { S.dongSelf = -1; S.cold.dong = 1; save(); return [z('你還有一點時間。自己去說。'), { c: 'dong', m: 'angry', t: '你上次來，可不是這樣講話的。' }, a('他沒有答應。', 'sad')]; }
      S.dongSelf = 1; save(); return [z('開庭前還有時間。你自己去說，跟被我說出來，不一樣。'), { c: 'dong', m: 'sad', t: '……我先把店門關好。' }, { t: '那天晚上，董家小館的燈亮到很晚。' }];
    };
    return [{ pick: [['我會在庭上說出來', later], ['你自己去說', self]] }];
  }

  /* ---------- 開庭前 ---------- */
  const Q1 = { dong: '董國樑的貨車', zhan: '詹宏文', zou: '鄒建良', hong: '洪子軒', self: '他自己跌倒的' };
  const Q2 = { ye: '在葉阿珠家', rob: '被搶走了', truck: '掉在貨車上', spent: '被人花掉了' };
  const Q3 = { zou: '鄒建良', hong: '洪子軒', dong: '董國樑', zhan: '詹宏文', no: '不說。那個人不想被知道' };
  const OK1 = ['wound', 'step', 'skid', 'live', 'sheet', 'left', 'chat', 'cart', 'truth'], OK2 = ['tin', 'said', 'door', 'lock'], OK3 = ['clerk', 'c119', 'cam2', 'said'];
  function prep() {
    const q = h('div', 's2q'), A = S.ans || (S.ans = {}); root.querySelector('.v').append(q);
    const self = S.dongSelf === 1; if (self) A.a1 = 'dong', A.e1 = 'truth';
    const qs = [['a1', 'e1', '誰讓何阿財倒下？', Q1], ['a2', 'e2', '信封在哪裡？', Q2], ['a3', 'e3', '誰打了 119？', Q3]];
    const dr = () => {
      const y = q.scrollTop; q.innerHTML = ''; const n = h('div', 'in'); q.append(n);
      for (const [ak, ek, t, o] of qs) {
        n.append(h('h3', '', t)); if (ak === 'a1' && self) { n.append(h('small', '', '董國樑昨天已經去過派出所了。')); continue; } const r = h('div', 'o');
        for (const k in o) { if (k === 'no' && !S.core.zou) continue; const b = h('button', A[ak] === k ? 'on' : '', o[k]); b.type = 'button'; b.dataset.a = ak + k; b.onclick = () => { snd('tick'); A[ak] = k; dr(); }; r.append(b); }
        n.append(r);
        if (A[ak] && A[ak] !== 'no') {
          const e = h('div', 'o e'); n.append(h('small', '', '拿什麼給法官看？'));
          for (const k of A[ek] ? [A[ek]] : S.ev) { const b = h('button', A[ek] === k ? 'on' : '', EV[k][0]); b.type = 'button'; b.dataset.e = ek + k; b.title = EV[k][2]; b.onclick = () => { snd('tick'); A[ek] = A[ek] ? null : k; dr(); }; e.append(b); }
          if (A[ek]) { const c = h('button', '', '換一張'); c.type = 'button'; c.onclick = () => { A[ek] = null; dr(); }; e.append(c); }
          n.append(e); if (A[ek]) n.append(h('small', '', EV[A[ek]][2]));
        }
      }
      const full = qs.every(([ak, ek]) => A[ak] && (A[ek] || A[ak] === 'no'));
      const g = h('button', 'big', '走進法庭'); g.type = 'button'; g.id = 's2go'; g.disabled = !full; g.onclick = () => { S.phase = 'court'; save(); court(); };
      const bk = h('button', 'goB', left() > 0 ? `先不要，還有 ${left()} 個晚上` : '再看一次軟木板'); bk.type = 'button'; bk.style.cssText = 'position:static;transform:none'; bk.onclick = () => { q.remove(); save(); };
      n.append(g, bk); q.scrollTop = y; save();
    };
    dr();
  }

  /* ---------- 開庭 ---------- */
  const J = (t, m) => ({ c: 'judge', m, t }), M = (t, m) => ({ c: 'pros', m, t });
  const WRONG1 = {
    zhan: [z('……是詹宏文。'), { c: 'zhan', m: 'shock', t: '律師？', shake: 1 }, M('辯護人，你知道自己在說什麼嗎？', 'shock')],
    zou: [z('那晚鄒建良就在旁邊。'), { c: 'zou', m: 'angry', t: '我在店裡！我聽到「砰」才抬頭的，貨車的尾燈都還在！', shake: 1 }, { give: 'left' }],
    hong: [z('洪子軒那時候也在巷子裡。'), { c: 'hong', m: 'angry', t: '我離他十公尺！我的聊天室有兩百個人可以作證！', shake: 1 }, { give: 'chat' }],
    self: [z('他是自己跌倒的。'), M('那左小腿那道橫的瘀青，是怎麼來的？'), J('四十公分高，一條線。地上沒有這種東西。')]
  };
  function court() {
    const A = S.ans, r1 = A.a1 === 'dong' && OK1.includes(A.e1), r2 = A.a2 === 'ye' && OK2.includes(A.e2), r3 = A.a3 === 'no' || (A.a3 === 'zou' && OK3.includes(A.e3));
    const first = !S.hearing; S.hearing++; save(); music('trial');
    const L = [];
    if (first) L.push(J('開庭。被告詹宏文，被訴搶奪、傷害。', 'normal'), M('外套在被害人身上，機車在監視器裡，三萬元不見了。'), { c: 'zhan', m: 'sad', t: '……' }, J('辯護人，那天晚上發生了什麼事，請說。'));
    else L.push(J('上次的話，今天說清楚。辯護人，請。'));
    if (S.dongSelf === 1 && first) L.push({ t: '法庭的門開了。', at: 'lobby', snd: 'page' }, { c: 'dong', m: 'sad', t: '法官，我來自首的。昨天去過派出所了。' }, { c: 'zhan', m: 'shock', t: '……！' });
    // 一：誰讓他倒下
    if (r1) {
      L.push(z(`何阿財是被倒車的貨車碰倒的。請看${EV[A.e1][0]}。`, 'point'), { c: 'pros', m: 'think', t: EV[A.e1][2] });
      if (S.dongSelf !== 1) L.push({ c: 'dong', m: S.cold.dong ? 'angry' : 'shock', t: S.cold.dong ? '你們從一開始就認定是我！' : '……', shake: 1 }, J('證人董國樑。你下車看過嗎？'), { c: 'dong', m: 'sad', t: '……看過。我只看了推車。' });
      L.push(M('那麼，詹宏文到場的時候，人已經倒下了。'), { c: 'zhan', m: 'sad', t: '我只有把外套蓋上去。然後我就走了。對不起。' });
    } else if (A.a1 === 'dong') {
      L.push(z(`是董國樑的貨車。請看${EV[A.e1][0]}。`), M('這個東西，跟貨車有什麼關係？'), { c: 'dong', m: 'angry', t: '對啊，有什麼關係？' });
      if (!S.ev.includes('sheet')) L.push({ c: 'dong', t: '我一點十二分就走了，送貨單上寫得很清楚。' }, { give: 'sheet' });
    } else L.push(...WRONG1[A.a1]);
    if (!r1 && first) {
      if (WHO.includes(A.a1)) S.cold[A.a1] = 1;
      S.bonus++; S.night = Math.min(S.night, NIGHTS + S.bonus - 1); S.phase = 'board'; save();
      L.push(J('本庭聽到的，跟起訴書說的不一樣，也跟辯護人說的不一樣。'), J('改期。下次把話說完。'), { t: '你多了一個晚上。', at: 'office', snd: 'gavel' });
      return talk(L, c => CH[c] ? CH[c].pos : 'office', () => { S.ans = {}; board('多了一個晚上。剛才庭上那句話，好像有點用。'); });
    }
    // 二：信封
    if (r2) L.push(z(`三萬元沒有不見。請看${EV[A.e2][0]}。`), { c: 'ye', m: 'sad', t: S.cold.ye ? '……不是我偷的。真的不是我。' : '在這裡。我不知道是阿財的，我不敢說。' }, M('一張都沒少。……搶奪的部分，本席沒有話說了。', 'normal'));
    else if (A.a2 === 'ye') L.push(z('錢在葉阿珠家。'), M('你有看到嗎？'), z('……', 'sad'));
    else L.push(z({ rob: '有人搶走了。', truck: '應該掉在貨車上。', spent: '可能已經被花掉了。' }[A.a2] || '……'), M('是誰？在哪裡？你也不知道。'), a('（律師，便條上寫的是「給阿珠」……）', 'sweat'));
    // 三：電話
    if (A.a3 === 'no') L.push(J('打 119 的人是誰？'), z('我知道。他不想讓人知道，我想替他留著。'), J('……跟本案有沒有關係？'), z('沒有。他只是救了一個人。'), J('那就不用說了。', 'normal'), { t: '旁聽席最後一排，有人把帽子壓低了一點。', at: 'lobby' });
    else if (r3) L.push(z('打 119 的，是鄒建良。'), { c: 'zou', m: S.cold.zou ? 'angry' : 'shock', t: S.cold.zou ? '我說過不要講的。' : '……幹嘛講出來。' }, { c: 'zhan', m: 'shock', t: '是你？' }, { c: 'zou', m: 'sad', t: '上次在店裡的事，我還沒跟你說對不起。' });
    else L.push(z(`打 119 的，是${Q3[A.a3]}吧。`), { c: A.a3 === 'zou' ? 'pros' : A.a3, m: 'normal', t: A.a3 === 'zou' ? '光憑這個，看不出是他。' : '不是我。……要是我就好了。' }, J('那個人沒有留名字。本庭只能記下「一名男子」。'));
    L.push(J('本庭宣判。', 'gavel'), { c: 'judge', m: 'normal', t: '被告詹宏文，無罪。', shake: 1, snd: 'gavel' });
    if (!r1) L.push(J('現有的證據，沒辦法證明是他做的。至於是誰，本庭今天沒有答案。'));
    const end = !r1 ? 'c' : !(r2 && r3) ? 'b' : S.dongSelf === 1 ? 'd' : 'a';
    S.fin = { end, r1, r2, r3, no: A.a3 === 'no' }; S.phase = 'end'; save();
    talk(L, c => CH[c] ? CH[c].pos : 'stand', ending);
  }

  /* ---------- 結局 ---------- */
  const END = {
    a: ['那天晚上的五個人', '五個人都在那條巷子裡。每個人都做了一點事，也都有一件沒說的事。何阿財出院那天，紅門開著，桌上多擺了幾副碗筷。'],
    b: ['還有一格空著', '詹宏文沒事了。可是那晚的事，還有一段沒有人說。軟木板上，有一條紅線沒有接到任何人。'],
    c: ['巷子還是暗的', '無罪。詹宏文走出法院，沒有回頭。那條巷子後來還是有人經過，大家都走得很快。'],
    d: ['他自己走進來', '董國樑那天穿了一件燙過的襯衫。他說，門口那幾階，是他走過最長的路。何阿財聽完，只問他店裡的湯還有沒有在賣。']
  };
  function epi() {
    const f = S.fin, c = S.cold, k = S.core;
    return {
      zhan: c.zhan ? ['normal', '道了謝，沒有多說。後來換了一區跑單。'] : ['happy', '新外套的內側，還是寫名字。旁邊多寫了一行：看到有人倒下，先打電話。'],
      zou: f.no ? ['happy', '第一百天，超商店員請了他一瓶無糖茶。沒有人問為什麼。'] : f.r3 && !c.zou ? ['happy', '詹宏文每次送到這一帶，會按一下喇叭。他就舉一下茶。'] : c.zou ? ['sad', '再也沒有來過這間超商。'] : ['normal', '還是坐在窗邊喝茶。沒有人知道電話是他打的。'],
      dong: S.dongSelf === 1 ? ['sad', '該負的責任還在走程序。貨車後面多裝了一顆倒車鏡頭。'] : f.r1 ? ['sad', '停業一個月。鐵門上貼了一張紙，只寫「對不起」。'] : ['normal', '每天收店以後，還是會去擦那塊踏板。'],
      hong: k.hong && !c.hong ? ['normal', '把那支影片重新放上去，標題是「我那天走掉了」。留言他一則一則看完。'] : c.hong ? ['angry', '開了一場直播罵律師。那天的存檔，他還是藏著。'] : ['normal', '每晚一點，還是走那條巷子。經過電線桿的時候，會把聲音關掉。'],
      ye: f.r2 && !c.ye ? ['happy', '共餐班多了兩張椅子。茶葉罐又拿來裝茶葉了。'] : k.ye ? ['normal', '錢還給共餐班了。她還是每天晚上起來，看一次門鎖。'] : ['sad', '每天晚上起來一次，打開茶葉罐，再蓋回去。']
    };
  }
  function endView(o) {
    alive++; const v = view(), e = h('div', 's2e'), E = o.epi; v.append(e); music(o.bgm);
    e.style.backgroundImage = `linear-gradient(rgba(10,8,8,.72),rgba(10,8,8,.88)),url(${sceneBG(o.bg)})`;
    const got = ends(); if (!got.includes(o.id)) { got.push(o.id); try { localStorage.setItem(KEY2 + '-ends', JSON.stringify(got)); } catch (x) { } }
    e.innerHTML = `<p class="t">${o.end[0]}</p><p class="s">${o.end[1]}</p>`;
    const g = h('div', 'g'); o.who.forEach((p, i) => { const b = h('div', 's2p', `<span class="im"><img src="${face(p, E[p][0], 'office')}" alt=""></span><b>${CH[p].name}</b><p>${E[p][1]}</p>`); b.style.animationDelay = .5 + i * .35 + 's'; g.append(b); }); e.append(g);
    e.append(h('p', 's', `<span style="display:block;text-align:center;font-size:13px">看過的結局　${got.length} / 4</span>`));
    const bt = h('div', 'bt'), again = h('button', '', o.again), out = h('button', '', '回案件列表'); again.type = out.type = 'button';
    again.onclick = o.restart; out.onclick = close; bt.append(again, out); e.append(bt); window.PZ_S2 && PZ_S2(bt, o.pz || 's2', o.id, o.all || END, got);
    try { window.GSTAT && GSTAT('clear'); } catch (x) { }
    return got;
  }
  function ending() {
    const f = S.fin, got = endView({ id: f.end, end: END[f.end], bg: f.end === 'c' ? 'inv_c4' : 'inv_c12', bgm: f.end === 'c' ? 'lobby' : 'win', who: WHO, epi: epi(), again: '再走一次那條巷子', restart: () => { S = fresh(); intro(); } });
    unlock('s2a'); if (f.no && f.r1) setTimeout(() => unlock('s2no'), 1700); if (got.length >= 4) setTimeout(() => unlock('s2all'), 3400);
  }
  ACH.push(['s2a', '📌', '最後一單', '第二季第一案：走到一個結局'], ['s2no', '🧢', '替他留著', '第二季第一案：沒有說出打 119 的人'], ['s2all', '🧵', '四條紅線', '第二季第一案：看過四個結局']);

  /* ---------- 開場 ---------- */
  function intro() {
    save(); music('lobby');
    talk([
      { t: '二月，凌晨一點十一分。', at: 'inv_c4' },
      { t: '有人聽見聲音，有人看見他，有人撿到東西，有人打了電話。', at: 'inv_c4' },
      { t: '第二天，被抓的只有外送員。', at: 'inv_c4' },
      { c: 'zhan', m: 'sad', t: '律師，又是我。' },
      a('何阿財伯伯倒在巷口，身上蓋著詹先生的外套。三萬塊的共餐費不見了。', 'sad'),
      { c: 'zhan', m: 'sad', t: '我沒有拿。可是……我有事沒跟警察講。' },
      { c: 'he', m: 'sad', t: '（病房的電話）我記不得了。醒來就在醫院。你別怪那個外送的，外套很暖。' },
      z(`離開庭還有${'一二三四五'[NIGHTS - 1]}個晚上。那條巷子裡，一定還有別人。`, 'think')
    ], 'office', () => { board(); });
  }

  /* ---------- 進出 ---------- */
  /* 每個案件一份：key 存檔、ev 證物、places 現場、cast 預載的人、board/start/resize */
  const CASE1 = {
    key: KEY2, ev: EV, places: PLACES, title: '最後一單', cast: [...WHO, 'an', 'zhou', 'he'], board: () => board(), resize: () => threads(),
    start() {
      if (!S || S.phase === 'intro') { S = fresh(); intro(); }
      else if (S.phase === 'end') ending();
      else { if (S.phase === 'court') S.hearing = Math.max(0, S.hearing - 1); board(); }
    }
  };
  let K = CASE1;
  function open(k) {
    if (root) return; K = k && k.key ? k : CASE1; KEY2 = K.key; EV = K.ev; PLACES = K.places; S = load();
    root = h('div'); root.id = 's2'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '第二季 ' + K.title);
    const x = h('button', 'x', '離開'); x.type = 'button'; x.onclick = close; root.append(x); document.body.append(root); document.body.style.overflow = 'hidden';
    try { window.GSTAT && GSTAT('start'); } catch (e) { }
    K.cast.forEach(p => new Image().src = face(p, 'normal', 'office'));
    if (S && S.pend) { S.pend.forEach(k => S.ev.includes(k) || S.ev.push(k)); S.pend = null; }
    K.start();
  }
  function close() {
    if (!root) return; alive++; save(); root.remove(); root = null; document.body.style.overflow = ''; show('title'); renderCases();
    try { music(musicTitle()); } catch (e) { }
  }
  const musicTitle = () => (typeof MP3 !== 'undefined' && MP3.theme) ? 'theme' : 'lobby';
  window.addEventListener('keydown', e => {
    if (!root) return; e.stopImmediatePropagation();
    const g = root.querySelector('.got');
    if (e.key === 'Enter' || e.key === ' ') {
      if (g) { e.preventDefault(); return g._go && g._go(); }
      const v = root.querySelector('.v');
      if (e.target.closest && e.target.closest('#s2 button')) return;
      if (v && v._next) { e.preventDefault(); v._next(); }
    }
  }, true);
  addEventListener('resize', () => root && K.resize());

  const _rc = renderCases;
  renderCases = function () {
    _rc(); const s = load(CASE1.key), n = ends(CASE1.key).length;
    const b = h('button', 'cc s2card', `<span class="no">第二季　第一案</span><span class="ttl">最後一單</span><span class="chg">自由推理・約 15 分鐘・四個結局</span><span class="chg">凌晨一點，何阿財倒在巷口。那條巷子裡有五個人，沒有一個把話說完。</span><span class="tag open">${s && s.phase !== 'end' && s.phase !== 'intro' ? '繼續' : n ? `看過 ${n} / 4 個結局` : '隨時可玩'}</span>`);
    b.type = 'button'; b.id = 's2open'; b.addEventListener('click', e => { e.stopPropagation(); open(); });
    const t = h('h3', 'part', '第二季　自己找答案'); $('cases').prepend(t, b);
  };
  renderCases();
  if (Q.get('s2') === '1') setTimeout(open, 300);
  /* 給第二案以後用的共用引擎（season2b.js） */
  window.S2ENG = { h, snd, face, talk, give, view, place, save, load, ends, endView, sceneBG, curve, xy, RM, open, stop: () => ++alive, get S() { return S; }, set S(v) { S = v; }, get root() { return root; } };
  window.__s2 = { open, close, get S() { return S; }, set S(v) { S = v; }, board, TRUE, EV, next() { const g = root.querySelector('.got'); if (g) return g._go && g._go(); const v = root.querySelector('.v'); v && v._next && v._next(); } };
})();
