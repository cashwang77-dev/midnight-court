// 午夜檔案室：值班簿、每案評價與第二季結局的比例。
// 詞句表只能往後加，不能改順序或刪除：線上存的是編號，改了舊留言會變成別句。
PLAZA.init({
  game: 'midnight',
  theme: { bg: '#1f1a16', fg: '#ece3d0', accent: '#d0a54c', line: '#4a3c30', btn: '#2c241d', radius: '8px', font: '"Noto Sans TC","Microsoft JhengHei",sans-serif' },
  words: {
    see: ['時間', '日期', '監視器', '錄音', '收據', '證人站的位置', '合約上的小字', '手機訊息'],
    do: ['多追問一次', '回頭看證物', '把證詞再念一遍', '翻一下法典', '先喝口茶', '先別急著喊異議'],
    who: ['小安', '王小咪', '沈靜文', '何阿財伯伯', '被告', '證人']
  },
  lines: [
    ['卡住的時候，看看{0}。', 'see'],
    ['我一開始漏看了{0}。', 'see'],
    ['想不通就{0}。', 'do'],
    ['我錯了兩次才想到要{0}。', 'do'],
    ['先看{0}，再{1}。', 'see', 'do'],
    ['{0}那句話，我想了很久。', 'who'],
    ['{0}沒有說謊，只是沒說完。', 'who'],
    ['今晚輪到我值班。燈我留著。'],
    ['這一案打完，我去把家裡的合約找出來看了。'],
    ['辛苦了，律師。早點睡。']
  ]
});
(function () {
  var wall = { id: 'desk', title: '值班簿', sub: '半夜來過檔案室的人，留給下一位律師的話。', btn: '翻開值班簿' }, R = ['S', 'A', 'B', 'C'];
  window.PZ_END = function (id, rank) {
    var g = document.getElementById('reading'), h = document.getElementById('pzEnd'); if (!g || !PLAZA.on) return;
    if (h) h.remove(); h = document.createElement('div'); h.id = 'pzEnd'; g.after(h);
    PLAZA.poll(h, { id: 'r-' + id, mine: R.indexOf(rank), title: '你這一案拿到 ' + rank, see: '看看其他律師打得怎樣', opts: R });
    PLAZA.wall(h, wall);
  };
  // 第二季結局：沒看過的結局不寫名字
  window.PZ_S2 = function (before, key, k, END, got) {
    if (!PLAZA.on) return; var K = ['a', 'b', 'c', 'd'], h = document.createElement('div'); h.style.width = '100%'; before.before(h);
    PLAZA.poll(h, { id: 'r-' + key, each: true, mine: K.indexOf(k), title: '你走到了「' + END[k][0] + '」', see: '看看其他人走到哪裡', opts: K.map(function (x) { return got.indexOf(x) >= 0 ? END[x][0] : '？？？'; }) });
    PLAZA.wall(h, wall);
  };
  var c = document.getElementById('cases'); if (!c || !PLAZA.on) return;
  var b = document.createElement('button'); b.type = 'button'; b.className = 'go ghost'; b.id = 'pzDesk'; b.textContent = '📒 值班簿'; b.style.cssText = 'display:block;margin:14px auto';
  b.onclick = function () { PLAZA.open(wall); }; c.before(b);
})();
