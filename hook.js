/* 第一次來的人：點開檔案室，直接面對第一案那句說謊的證詞。
   挑對證物就喊「異議！」，從第一案的 t1s 段接著演；也可以選擇從頭看。
   玩過（有結案、中途存檔或第二季存檔）就不出現。測試鉤 window.__hook。 */
(function () {
  const T = $('title'); if (!T || !CASES[0] || !CASES[0].n.t1s) return;
  const has = k => { try { return !!localStorage.getItem(k); } catch (e) { return false; } };
  const fresh = () => !Object.keys(P.done || {}).length && !loadResume() && !has('mc-s2-v1') && !has('mc-s2b-v1');
  const NO = {
    access: '她的卡九點四十分就刷出大樓，很可疑。可是保全會說：「說不定有人幫她開門。」先拆掉「看得一清二楚」這一句。',
    safe: '保險箱沒有撬痕，但這跟他看不看得到人沒有關係。再聽一次：他說走廊的燈很亮。'
  };
  const EV = [['access', '門禁刷卡紀錄', '林曉晴　21:40 刷卡離開大樓'], ['blackout', '停電維修通報', '3 樓　21:30–23:00 全層停電'], ['safe', '保險箱照片', '密碼鎖完好，沒有撬開的痕跡']];
  const css = document.createElement('style');
  css.textContent = `#title.fresh>.sub,#title.fresh>.heroArt,#title.fresh>.hero{display:none}
#title.fresh>.docket,#title.fresh>.how,#title.fresh>.daily{order:1}#title.fresh>.rowbtn,#title.fresh>p:not(.sub){order:2}
#title.cont>.resume{order:-1}
#title.fresh{padding-top:4px}#hook{max-width:620px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:10px}
#hook .hs{position:relative;height:clamp(96px,18vh,220px);overflow:hidden;border:1px solid var(--brass);border-radius:6px;background:#1a1411 center 30%/cover}
#hook .hs img{position:absolute;left:50%;bottom:-6%;height:104%;transform:translateX(-50%)}
#hook .hs i{position:absolute;left:10px;bottom:10px;padding:4px 12px;background:rgba(15,10,8,.85);border-left:3px solid var(--brass);font-style:normal;font-size:13px}
#hook .hi{margin:0;line-height:1.7}
#hook .hq{margin:0;padding:12px 16px;border-left:4px solid var(--testimony);background:var(--panel);color:var(--testimony);font-size:17px;line-height:1.75}
#hook .hq b{border-bottom:2px solid var(--seal)}
#hook h2{margin:2px 0 0;font:900 19px/1.5 var(--f-display)}
#hook .ho{display:grid;gap:8px}
#hook .ho button{min-height:56px;padding:9px 16px;text-align:left;border:1px solid #6b5636;border-radius:6px;background:linear-gradient(180deg,#2a211a,#1c1612)}
#hook .ho button:hover{border-color:var(--brass)}#hook .ho b{display:block;font-size:16px}#hook .ho span{font-size:13px;color:#c9bba3}
#hook .ho button.no{opacity:.45}
#hook .hr{margin:0;line-height:1.7;color:var(--thought)}#hook .hr:empty{display:none}
#hook .hl{align-self:center;min-height:44px;background:none;border:0;color:var(--brass);text-decoration:underline;text-underline-offset:4px}
#hook.hit .hs{animation:hkHit .38s}@keyframes hkHit{25%{transform:translateX(-7px)}50%{transform:translateX(6px)}75%{transform:translateX(-4px)}}
@media (min-width:600px){#hook .ho{grid-template-columns:repeat(3,1fr)}}
@media (prefers-reduced-motion:reduce){#hook.hit .hs{animation:none}}`;
  document.head.appendChild(css);
  let el = null, busy = false;
  // 等同在法庭上對第二句證詞出示停電通報，之後的存檔、評價都照原本的流程
  function enter() {
    ensureAC(); preloadCase(CASES[0]);
    C = CASES[0]; G = newGame(0); renderHP(); window.GSTAT && GSTAT('start');
    $('topTitle').textContent = C.name; $('topNo').textContent = C.no; $('over').hidden = true;
    show('game'); window.scrollTo(0, 0); good(); go('t1s');
  }
  function build() {
    busy = false; el = document.createElement('section'); el.id = 'hook';
    el.innerHTML = `<div class="hs" style="background-image:url(${bgURL('stand')})"><img src="${portURL('chen-smug')}" alt=""><i>證人　夜班保全　陳志明</i></div>
      <p class="hi">你是律師王小棒，第一次出庭。你的當事人林曉晴被控偷了公司四萬八千元，唯一的目擊者說：</p>
      <p class="hq">「晚上十點十五分，我看到她走進三樓檔案室。走廊的燈很亮，我<b>看得一清二楚</b>。」</p>
      <h2>他在說謊。哪一份證物能拆穿他？</h2>
      <p class="hr" aria-live="polite"></p>
      <div class="ho">${EV.map(e => `<button type="button" data-e="${e[0]}"><b>${e[1]}</b><span>${e[2]}</span></button>`).join('')}</div>
      <button type="button" class="hl">從頭看第一案的故事</button>`;
    el.querySelector('.ho').onclick = e => {
      const b = e.target.closest('button'); if (!b || busy) return;
      if (b.dataset.e !== 'blackout') { ensureAC(); sfx.page(); b.classList.add('no'); el.querySelector('.hr').textContent = NO[b.dataset.e]; return; }
      busy = true; el.classList.add('hit'); setTimeout(enter, 380);
    };
    el.querySelector('.hl').onclick = () => { if (!busy) { busy = true; startCase(0); } };
    T.prepend(el);
  }
  function sync() {
    const f = fresh(); T.classList.toggle('fresh', f); T.classList.toggle('cont', !!loadResume());
    if (el) { el.remove(); el = null; } if (f) build();
  }
  const _show = show; show = function (w) { _show(w); if (w === 'title') sync(); };
  const _rc = renderCases; renderCases = function () { _rc(); if (!T.hidden) sync(); };
  if (!T.hidden) sync();
  window.__hook = { fresh, sync, enter };
})();
