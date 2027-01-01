/**
 * 會考英文每日測驗：成績接收程式（Google Apps Script）
 * 貼到「904 英文每日測驗成績」試算表的 擴充功能 → Apps Script，
 * 再「部署 → 新增部署作業 → 網頁應用程式」，存取權選「所有人」。
 */
const SHEET_NAME = '成績';
const DETAIL_NAME = '作答明細';   // 每題一列，給老師儀表板用（找不到會自動建立）
const DETAIL_HEAD = ['日期', '座號', '姓名', '回', '題號', '單字', '題型', '答對', '選的', '訂正', '交卷時間'];
// 直接指定試算表，不論這段程式放在哪個 Apps Script 專案都會寫進同一份試算表
const SPREADSHEET_ID = '1v_YtQtmFH29t1Zugvi4A8pej9MHkGRB7_Oe9VtpiK3o';

// ===== 三個班：904 座號 1–30；915／916 用 91501–91699（例如 91605 = 916 班 5 號）；31–99 是老師／來賓／測試帳號 =====
const CLASSES = ['904', '915', '916'];
// 老師帳號加入某一班（算進那班的排行、週目標、班級對抗），例如 31 號玠汝老師算 916
const STAFF_CLASS = { 31: '916' };
// 測試帳號：不上排行榜、不收每日信、不能送禮或收禮。
// 2026/12 從 30 號搬到 35 號（30 號給了真的學生）。這個座號本來在程式裡
// 寫死了 14 次，改名單的時候不會有人想到要一起改 —— 所以集中成一個常數。
const TEST_SEAT = 35;
function classOf_(seat) { seat = +seat; return seat >= 90000 ? String(Math.floor(seat / 100)) : seat > 0 && seat <= 30 ? '904' : STAFF_CLASS[seat] || ''; }
function isStudent_(seat) { return !!classOf_(seat); }
function validSeat_(seat) { seat = +seat; return (seat >= 1 && seat <= 99) || (seat >= 91501 && seat <= 91599) || (seat >= 91601 && seat <= 91699); }
function sheet_() {
  const sh = ss_().getSheetByName(SHEET_NAME);
  if (!sh) throw new Error('試算表裡找不到「' + SHEET_NAME + '」分頁');
  return sh;
}
// 答案卷放在 GitHub Pages 上，伺服器用它重新計分（學生改網頁分數沒有用）
const KEY_URL = 'https://nian-zu.github.io/904ENGVOC/answer-key.json';

// 開試算表一律用 ss_()：同一次執行只開一次，被拒絕就等一下再試。
// 2026-12-24 學生餵聖獸時看到「沒有權限存取文件」。權限沒有變，是 Google 偶爾會這樣回；以前餵一次要開 18 次，任何一次碰到就整個失敗。
// 不要再直接寫 SpreadsheetApp.openById
let SS_ = null;
function ss_() {
  for (let i = 0; !SS_; i++) {
    try { SS_ = SpreadsheetApp.openById(SPREADSHEET_ID); } catch (e) { if (i >= 3) throw e; Utilities.sleep(400 * Math.pow(2, i)); }
  }
  return SS_;
}
// 每個請求都計時，太慢的記在「慢速紀錄」分頁（見 lk_）
function doPost(e) { const t = Date.now(), r = doPost0_(e); slow_('整個請求', Date.now() - t, 15000); return r; }
function doGet(e) { const t = Date.now(), r = doGet0_(e); slow_('整個請求', Date.now() - t, 15000); return r; }
// 全校共用一把鎖，所以「誰握著鎖太久」就是大家交卷變慢的原因。握超過 4 秒、或排隊超過 10 秒就記一列，之後看「慢速紀錄」分頁就知道要改哪裡。
// 12 月放學的時候學生一直看到「上傳失敗」，過了三個星期才從「擋下紀錄」推出來是鎖的問題；有這張表就不用猜。
const SLOW_NAME = '慢速紀錄'; let ACT_ = '';
function slow_(what, ms, lim) {
  if (ms < lim) return;
  try { let sh = ss_().getSheetByName(SLOW_NAME); if (!sh) { sh = ss_().insertSheet(SLOW_NAME); sh.getRange(1, 1, 1, 4).setValues([['時間', '哪一種請求', '慢在哪裡', '秒']]).setFontWeight('bold'); sh.setFrozenRows(1); }
    if (sh.getLastRow() < 3000) sh.appendRow([new Date(), ACT_, what, Math.round(ms / 100) / 10]); } catch (e) {}
}
function lk_() {
  const L = LockService.getScriptLock(), t0 = Date.now(); let t1 = 0;
  return { waitLock: function (ms) { try { L.waitLock(ms); } catch (e) { slow_('排不到鎖', Date.now() - t0, 0); throw new Error('現在很多人在用，請再按一次（' + String(e.message || e).slice(0, 60) + '）'); } t1 = Date.now(); },
    tryLock: function (ms) { const ok = L.tryLock(ms); if (ok) t1 = Date.now(); return ok; },
    releaseLock: function () { const held = t1 ? Date.now() - t1 : 0, wait = t1 ? t1 - t0 : 0; L.releaseLock(); if (t1) { t1 = 0; slow_('握著鎖', held, 4000); slow_('排隊等鎖', wait, 10000); } } };
}
function doPost0_(e) {
  try {
    const body = JSON.parse(e.postData.contents); ACT_ = String(body.type || '交卷').slice(0, 20) + (body.act ? '・' + String(body.act).slice(0, 20) : '');
    const seat = parseInt(body.seat, 10);
    if (!validSeat_(seat)) return out_({ ok: false, error: '座號不正確' });
    // 開始測驗的憑證不需要密碼（學生常常寫完才輸入密碼）；交卷時一定會驗密碼，所以不影響安全
    if (body.type === 'start') return out_(startTok_(seat, body.ids, body.quiz));
    const pc = checkPin_(seat, body.pin);
    if (!pc.ok) return out_({ ok: false, error: pc.error, pin: true });
    if (body.type === 'avatar') return out_(saveAvatar_(seat, body.avatar));
    if (body.type === 'buy') return out_(buy_(seat, String(body.cat || ''), String(body.id || '')));
    if (body.type === 'show') return out_(saveShow_(seat, body.show));
    if (body.type === 'gift') return out_(gift_(seat, body));
    if (body.type === 'inbox') return out_(inbox_(seat));
    if (body.type === 'giftact') return out_(giftAct_(seat, body.id, body.act));
    if (body.type === 'giftpref') return out_(giftPref_(seat, !!body.block));
    if (body.type === 'feed') return out_(feedPet_(seat, !!body.big));
    if (body.type === 'duelnew') return out_(duelNew_(seat, body));
    if (body.type === 'duelplay') return out_(duelPlay_(seat, body));
    if (body.type === 'duels') { try { beastSettle_(); } catch (e) {} return out_(duels_(seat)); }   // 登入都會走這裡，順便結算聖獸昨天吃飽了沒
    if (body.type === 'dueldecline') return out_(duelDecline_(seat, body.id));
    if (body.type === 'bossinfo') return out_(bossInfo_(seat, body));
    if (body.type === 'bossmine') return out_(bossMine_(seat));     // 遺忘幽靈：這個人還沒會的字
    if (body.type === 'boss') return out_(bossFight_(seat, body));
    if (body.type === 'hi') return out_(hi_(seat, body));           // 廣場：打招呼
    if (body.type === 'squad') return out_(squad_(seat, body));     // 小隊聯賽：救援、擊掌
    if (body.type === 'thief') return out_(thief_(seat, body));     // 守夜：看狀態、從黑市贖回寶物
    if (body.type === 'saw') return out_(saw_(seat, body));       // 看過的通知，換裝置才不會重跳
    if (body.type === 'case') return out_(case_(seat, body));       // 本週案件：貼線索、指認
    if (body.type === 'year') return out_(year_(seat, body));             // 年度回顧
    if (body.type === 'isle') return out_(isle_(seat, body));       // 我的小島、隱藏地圖
    if (body.type === 'tour') return out_(tour_(seat, body));     // 寒假環島：到站、蓋章
    if (body.type === 'myst') return out_(myst_(seat, body));     // 劇本殺・謎案館：存進度、領破案獎勵
    if (body.type === 'mroom') return out_(mroom_(seat, body));   // 劇本殺連線房間
    if (body.type === 'story') return out_(story_(seat, body));     // 故事「消失的字」：存進度、領章節獎勵
    if (body.type === 'chain') return out_(chain_(seat, body));     // 單字接龍
    if (body.type === 'arena') return out_(arena_(seat, body));     // 擂台
    if (body.type === 'tower') return out_(tower_(seat, body));     // 試煉之塔
    if (body.type === 'mini') return out_(mini_(seat, body));       // 每日一關
    if (body.type === 'team') return out_(team_(seat, body));       // 三人團
    if (body.type === 'news') return out_(news_(seat, !!body.check));
    if (body.type === 'seen') { const I = seenIdx_(seat); return out_({ ok: true, seen: seenPack_(Object.keys(I.seen)), box: boxPack_(I.box) }); }   // 未踏地探險：這個人做過哪些題；回憶盒：每個字記到第幾級
    if (body.type === 'report') return out_(report_(seat, body));
    if (body.type === 'pledge') return out_(pledge_(seat, body));   // 押自己
    if (body.type === 'rest') return out_(rest_(seat, body));       // 休息券、救回連續天數
    if (body.type === 'beast') { beastSettle_(); return out_(beast_(seat, body)); }   // 班級聖獸：餵、出擊、送裝飾、換裝
    if (body.type === 'ask') return out_(ask_(seat, body));         // 出題權
    if (body.type === 'clap') return out_(clap_(seat, parseInt(body.id, 10)));
    // 名單上有這個座號就用名單的姓名（學生打錯字也會自動更正）
    const name = (roster_()[seat] || String(body.name || '').trim()).slice(0, 20);
    if (!name) return out_({ ok: false, error: '請輸入姓名' });
    const answers = Array.isArray(body.answers) ? body.answers.slice(0, 300) : [];
    if (!answers.length) return out_({ ok: false, error: '沒有作答資料' });
    const tk = checkTok_(seat, body, answers);
    if (!tk.ok) {
      try { blockedSheet_().appendRow([new Date(), seat, String(body.name || '').slice(0, 20), tk.error, String(body.range || '').slice(0, 60), answers.length, parseInt(body.seconds, 10) || 0]); } catch (e) {}
      return out_(tk);
    }

    // 重新計分
    let key = loadKey_();
    // 新加的克漏字題號可能還不在快取裡：缺題號就重新抓一次答案檔
    if (answers.some(function (a) { return !key[parseInt(a[0], 10)]; })) key = loadKey_(true);
    const kindZh = { word: '單字', verb: '動詞變化', prep: '介系詞', cloze: '克漏字', sense: '一字多義', phrase: '片語', cap: '會考文法', jt: '寂天', tb: '課本', read: '閱讀', listen: '聽力' };
    let range = String(body.range || '').slice(0, 120);
    const redo = range.indexOf('錯題重做') >= 0 ? 1 : 0;
    let right = 0;
    const wrong = [], detail = [];
    let ungraded = 0;
    answers.forEach(function (a) {
      const id = parseInt(a[0], 10), k = key[id];
      // 查不到題號的題不能「跳過但還算在分母裡」—— 那樣學生全對也會被算成低分。
      // 這裡算出來的 answered 是「真的判了分的題數」，所以分母和分子一定對得起來。
      if (!k) { ungraded++; return; }
      const ok = k[0] === parseInt(a[1], 10);
      if (ok) right++; else wrong.push(k[1]);
      detail.push([id, k, ok, String(a[2] == null ? '' : a[2]).slice(0, 40), kindZh[a[3]] || '']);
    });
    // 一題都判不出來一定是答案檔的問題，不是學生的問題：丟錯讓前端留在佇列下次重送，
    // 絕對不要把 0 分寫進成績。
    if (!detail.length) throw new Error('答案檔對不上任何題號，這次不算分（下次會自動重送）');
    const answered = detail.length;
    // 接關：三條命之外多錯幾題就是接了幾次。範圍後面註明，紀錄只看第三條命用完之前答對幾題
    let cont = 0;
    if (!redo && range.indexOf(SURV) === 0) {
      cont = Math.max(Math.min(parseInt(body.cont, 10) || 0, 20), answered - right - 3, 0);
      if (cont) {
        let miss = 0, solo = 0;
        detail.forEach(function (x) { if (miss < 3) { if (x[2]) solo++; else miss++; } });
        range = range.slice(0, 90) + '（接關 ' + cont + ' 次・一命到底 ' + solo + ' 題）';
      }
    }
    // 同一題同一天只有「第一次答對」算進答對數／代幣／排行榜（答錯後訂正答對也算；已經答對過再刷就不算）
    const todayK = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd'), okSet = okToday_(seat, todayK);
    let counted = 0;
    detail.forEach(function (x) {
      if (x[2] && !okSet[x[0]]) { okSet[x[0]] = 1; x.push(1); counted++; } else x.push(0);
    });
    // 未踏地探險：這一題是第一次遇到、而且答對，多 1 枚代幣（等於雙倍）。做過沒有由伺服器自己查，不信前端。
    // 索引查不到時當成都沒做過（抽題本來就只抽沒做過的），不能因為索引壞掉讓整份成績交不上來。
    let fresh = 0;
    if (!redo && range.indexOf(EXPL) === 0) {
      let sn = {};
      try { sn = seenFor_(seat); } catch (e) {}
      detail.forEach(function (x) { if (x[5] && !sn[x[0]]) fresh++; });
    }
    // 回憶盒：該複習的字答對，一個字多 1 枚。該不該複習也是伺服器自己查；沒交卷之前的紀錄，所以同一份裡重複的字只算一次
    if (!redo && range.indexOf(BOX_RANGE) === 0) {
      let bx = {}; const t = boxDay_(todayK), hit = {};
      try { bx = boxFor_(seat); } catch (e) {}
      detail.forEach(function (x) { const w = String(x[1][1]).trim(); if (x[5] && !hit[w] && boxDue_(bx[w], t)) { hit[w] = 1; fresh++; } });
    }
    // body.total 是前端發出的題數；有題目判不出分時要一起扣掉，不然會被誤判成「沒寫完」
    const planned = Math.min(300, parseInt(body.total, 10) || answered) - ungraded;
    const total = Math.max(answered, planned);
    const score = Math.round(right / answered * 100);
    const seconds = Math.max(0, Math.min(36000, parseInt(body.seconds, 10) || 0));
    const kinds = { all: '全部', word: '單字', verb: '動詞變化', prep: '介系詞', cloze: '克漏字', sense: '一字多義', phrase: '片語', cap: '會考文法', jt: '寂天', tb: '課本', read: '閱讀', listen: '聽力' };

    // 台灣時間
    const now = new Date();
    const p = Utilities.formatDate(now, 'Asia/Taipei', 'yyyy,M,d,H,m,s').split(',');
    const row = [
      '=DATE(' + p[0] + ',' + p[1] + ',' + p[2] + ')+TIME(' + p[3] + ',' + p[4] + ',' + p[5] + ')',
      '=DATE(' + p[0] + ',' + p[1] + ',' + p[2] + ')',
      seat, "'" + name, "'" + range,
      (String(body.kind || 'all').split('+').map(function (k) { return kinds[k]; }).filter(Boolean).join('、') || '全部'), total, answered, right, score, seconds,
      answered >= total ? '是' : '否', wrong.filter(Boolean).slice(0, 100).join(' ')
    ];
    // 每日小考：密碼正確就在 N 欄記下小考日期（錯題重做不算小考）
    let quiz = '';
    let retry = false;
    if (body.quiz && !redo) {
      const qt = quizTask_(body.quiz);
      if (qt) {
        // 寫完全部題目的小考都算正式作答（任一次達標就過關；老師頁另外看得到第一次分數和次數）；中途結束的記成「重考」，只算練習
        if (answered < total) retry = true; else quiz = qt.date;
        if (retry) quiz = '';
        if (retry) body._retryDate = qt.date;
      }
    }
    // 補做以前沒過關的任務：N 欄記「補＋任務日期」（任務統計會把它算進那天的任務，過關日期是今天＝補做）
    let makeup = '';
    if (!quiz && body.makeup && !redo) {
      const md = String(body.makeup).slice(0, 10), td = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
      if (md < td && readTasks_().some(function (t) { return t.date === md; })) makeup = md;
    }
    row.push(quiz ? "'" + quiz : body._retryDate ? "'重考" + body._retryDate : makeup ? "'補" + makeup : '');

    const lock = lk_();
    lock.waitLock(60000);   // 放學的時候大家一起交，寧可多等一下，不要讓學生看到「上傳失敗」
    try {
      // 排隊的時候同一份可能已經由另一次重送存進去了（12 月有 23 份被記了兩次），所以拿到鎖再看一次
      if (tk.tok) { const TC = CacheService.getScriptCache(); if (TC.get('tku|' + tk.tok)) return out_({ ok: false, error: '這份成績已經交過了' }); TC.put('tku|' + tk.tok, '1', 21600); }
      const sh = sheet_();
      if (sh.getMaxColumns() < row.length) sh.insertColumnsAfter(sh.getMaxColumns(), row.length - sh.getMaxColumns());
      if (!sh.getRange(1, 14).getValue()) sh.getRange(1, 14).setValue('小考').setFontWeight('bold');
      row.push(counted);   // O 欄：計分答對（同題同日只算第一次答對）
      if (!sh.getRange(1, 15).getValue()) sh.getRange(1, 15).setValue('計分答對').setFontWeight('bold');
      if (fresh) row.push('', fresh);   // P 欄是「修正備註」，留空；Q 欄：探險新題、回憶盒該複習的字（每題多 1 枚代幣）
      append_(sh, [row]);
      GRADE_VALUES_ = ROWS_ = PLEDGED_ = null;
      if (cont) ledgerAdd_(seat, '接關', contCost_(cont), cont + ' 次');
      if (fresh && !sh.getRange(1, 17).getValue()) sh.getRange(1, 17).setValue('探險新題').setFontWeight('bold');
      const day = "'" + p[0] + '-' + ('0' + p[1]).slice(-2) + '-' + ('0' + p[2]).slice(-2);
      const stamp = "'" + day.slice(1) + ' ' + ('0' + p[3]).slice(-2) + ':' + ('0' + p[4]).slice(-2) + ':' + ('0' + p[5]).slice(-2);
      const rows = detail.map(function (x) {
        return [day, seat, "'" + name, typeof x[1][2] === 'string' ? x[1][2] : 'D' + (183 - x[1][2]), x[0], "'" + x[1][1], x[4], x[2] ? 1 : 0, "'" + x[3], redo, stamp, x[5]];
      });
      if (rows.length) {
        const dt = detailSheet_();
        append_(dt, rows);
      }
      saveOkToday_(seat, todayK, okSet);
      SpreadsheetApp.flush();   // 放開鎖之前一定要真的寫進去，不然下一個人算「最後一列」會算錯、蓋掉這一份（12 月有 4 份明細是這樣不見的）
      bump_();   // 經驗值要重算
    } catch (e) { if (tk.tok) CacheService.getScriptCache().remove('tku|' + tk.tok); throw e;   // 沒存成功：憑證要還能再用
    } finally {
      lock.releaseLock();
    }
    let saved = 0;   // 小隊救援：幫隊友救了幾個字
    if (!redo && range.indexOf(RSC) === 0) { try { saved = sqRescue_(seat, detail.filter(function (x) { return x[2]; }).map(function (x) { return String(x[1][1]).trim(); }).filter(function (w, i, a) { return a.indexOf(w) === i; }).slice(0, RSC_N)); } catch (e) {} }
    try { petGain_(seat, right); } catch (e) {}   // 答對的題數也讓正在帶的寵物長大
    let cnRes = null;
    try { cnRes = logBehavior_(seat, body, answered, right, tk.v); } catch (e) {}
    return out_({ ok: true, score: score, right: right, answered: answered, counted: counted, retry: retry || null,
      ungraded: ungraded || null, fresh: fresh || null, saved: saved || null, cont: cont ? { n: cont, cost: contCost_(cont) } : null,
      quiz: quiz ? true : (body.quiz && !retry ? false : null), makeup: makeup || null, cn: cnRes });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

// 排行榜：GET ?action=board&period=day|week|month|all
// 回傳三種排行（答對數、答對率、進步）、稱號、歷屆週冠王與月冠王。30 號（測試用）不列入
// 答對率與進步只算一般測驗，不含錯題重做；答對數照舊全部加總
const BOARD_START = '2026-11-13';
const MIN_RATE = { day: 10, week: 30, month: 100, all: 100 };   // 上答對率榜至少要作答的題數
const MIN_UP = { day: 10, week: 20, month: 20 };                 // 進步榜：兩段各至少作答的題數

function doGet0_(e) {
  const p = (e && e.parameter) || {}; ACT_ = '看・' + String(p.action || '').slice(0, 20) + (p.fresh === '1' ? '・fresh' : '');
  if (p.action === 'dash') return out_(dash_(p.key, p.from, p.to));
  if (p.action === 'wrongq') return out_(teacherOk_(p.key) ? wrongQ_(p.seat, p.from, p.to) : { ok: false, error: '請輸入老師密碼' });
  if (p.action === 'anomaly') return out_(teacherOk_(p.key) ? anomalies_(p.from, p.to) : { ok: false, error: '請輸入老師密碼' });
  if (p.action === 'anomalyAct') return out_(teacherOk_(p.key) ? anomalyAct_(p.k, p.act) : { ok: false, error: '請輸入老師密碼' });
  if (p.action === 'boot') return out_(boot_(p.seat));
  if (p.action === 'badges') return out_(badgesC_());
  if (p.action === 'tasks') return out_(tasks_(p.key, p.seat));
  if (p.action === 'profile') return out_(profile_(p.seat, p.fresh === '1'));
  if (p.action === 'daily') return out_(dailyFor_(p.seat, p.fresh === '1'));
  if (p.action === 'plaza') return out_(plaza_(p.seat, p.fresh === '1'));   // 廣場：大家的角色
  if (p.action === 'mroom') return out_(mroomPoll_(p));   // 劇本殺連線房間：每幾秒問一次，只看快取
  if (p.action === 'names') return out_(names_());
  if (p.action === 'news') return out_(newsC_());   // 光榮榜：不用登入也能看
  if (p.action === 'parent') return out_(parent_(p.key, p.seat));
  if (p.action === 'who') { const ws = parseInt(p.seat, 10), wn = roster_()[ws]; return out_({ ok: true, given: wn ? givenName(wn) : '' }); }
  if (p.action === 'login') {
    const ls = parseInt(p.seat, 10), lc = checkPin_(ls, p.pin);
    return out_(lc.ok ? { ok: true, given: roster_()[ls] ? givenName(roster_()[ls]) : '', rep: 1 } : { ok: false, error: lc.error });   // rep：這一版收得到題目回報，網頁才顯示按鈕
  }
  if (p.action === 'quizpw') { const qt = quizTask_(p.pw); return out_(qt ? { ok: true, date: qt.date, n: qt.n, days: qt.days } : { ok: false, error: '密碼不對，或今天沒有小考' }); }
  if (p.action !== 'board') return out_({ ok: true, message: '成績接收程式運作中' });
  return out_(boardCached_(p));
}

// ===== 快取：有人交卷、存造型、買東西時把版本號換掉，所有排行／徽章／等級快取一起失效 =====
// ================= 每日挑戰、全班週目標、連續交卷獎勵、生存挑戰 =================
const QUEST_START = '2026-11-19';
const SURV = '生存挑戰';
const isSurv_ = function (r) { return r.range.indexOf(SURV) === 0; };
function survTop_(rs) { return rs.filter(isSurv_).reduce(function (a, r) { return Math.max(a, Math.min(r.right, survN_(r))); }, 0); }
// 每天從三個難度各抽一個（全班同一組）；val(當天這個人的成績列) 算出進度
const QUESTS = [
  { id: 'r30', tier: 1, coin: 10, need: 30, t: '今天答對 30 題', val: function (rs) { return sum_(rs, 'right'); } },
  { id: 'two', tier: 1, coin: 10, need: 2, t: '今天交卷 2 次', val: function (rs) { return rs.length; } },
  { id: 'redo', tier: 1, coin: 10, need: 1, t: '完成一次錯題重做', val: function (rs) { return rs.filter(function (r) { return r.redo; }).length; } },
  { id: 'early', tier: 1, coin: 10, need: 1, t: '早上 8 點前交卷一次', val: function (rs) { return rs.filter(function (r) { return r.h < 8; }).length; } },
  { id: 'cloze', tier: 1, coin: 10, need: 5, t: '克漏字答對 5 格', val: function (rs, dk) { return dk['克漏字'] || 0; } },
  { id: 'r60', tier: 2, coin: 20, need: 60, t: '今天答對 60 題', val: function (rs) { return sum_(rs, 'right'); } },
  { id: 'three', tier: 2, coin: 20, need: 3, t: '今天交卷 3 次', val: function (rs) { return rs.length; } },
  { id: 'acc90', tier: 2, coin: 20, need: 1, t: '一次作答 20 題以上，答對率 90% 以上', val: function (rs) { return rs.filter(function (r) { return r.answered >= 20 && r.raw >= r.answered * 0.9; }).length; } },
  { id: 'jt20', tier: 2, coin: 20, need: 20, t: '寂天答對 20 題', val: function (rs, dk) { return dk['寂天'] || 0; } },
  { id: 'surv8', tier: 2, coin: 20, need: 8, t: '生存挑戰撐到 8 題', val: survTop_ },
  { id: 'verb10', tier: 2, coin: 20, need: 10, t: '動詞變化答對 10 題', val: function (rs, dk) { return dk['動詞變化'] || 0; } },
  { id: 'r100', tier: 3, coin: 30, need: 100, t: '今天答對 100 題', val: function (rs) { return sum_(rs, 'right'); } },
  { id: 'full15', tier: 3, coin: 30, need: 1, t: '一次作答 15 題以上全對', val: function (rs) { return rs.filter(function (r) { return !isSurv_(r) && r.answered >= 15 && r.raw === r.answered; }).length; } },
  { id: 'surv15', tier: 3, coin: 30, need: 15, t: '生存挑戰撐到 15 題', val: survTop_ },
  { id: 'big40', tier: 3, coin: 30, need: 1, t: '一次作答 40 題以上，答對率 80% 以上', val: function (rs) { return rs.filter(function (r) { return r.answered >= 40 && r.raw >= r.answered * 0.8; }).length; } }
];
const QUEST_CLEAR = 30;   // 三項全完成的額外獎勵
function sum_(rs, k) { return rs.reduce(function (a, r) { return a + (r[k] || 0); }, 0); }
function max_(rs, k) { return rs.reduce(function (a, r) { return Math.max(a, r[k] || 0); }, 0); }
function hash_(t) { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 1000003; return h; }
function questsOf_(d) {
  return [1, 2, 3].map(function (tier) {
    const qs = QUESTS.filter(function (q) { return q.tier === tier; });
    return qs[hash_(d + '#' + tier) % qs.length];
  });
}
function mondayOf_(d) { return weekStart_(d); }   // 週次規則見 weekStart_（第一週 11/14–11/22）
// 全部算好放快取：每人每天的挑戰完成、連續交卷、全班週目標、生存紀錄
function daily_() {
  const tz = 'Asia/Taipei', today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const rows = readRows_(), by = {}, days = {};
  rows.forEach(function (r) {
    const k = r.seat + '|' + r.d; (by[k] = by[k] || []).push(r);
    (days[r.seat] = days[r.seat] || {})[r.d] = 1;
  });
  // 作答明細：每人每天各題型答對數（克漏字、寂天、動詞變化）
  const dkBy = {};
  digestRows_().forEach(function (r) {
    if (r.d < QUEST_START || !r.right) return;
    const m = dkBy[r.seat + '|' + r.d] = dkBy[r.seat + '|' + r.d] || {};
    m[r.kind] = (m[r.kind] || 0) + r.right;
  });
  const per = {};
  const P = function (seat) { return per[seat] = per[seat] || { qcoin: 0, clear: 0, scoin: 0, streak: 0, gcoin: 0, goals: 0, survBest: 0, survWeek: 0, today: null }; };
  // 1) 每日挑戰
  Object.keys(by).forEach(function (k) {
    const seat = +k.split('|')[0], d = k.split('|')[1];
    if (d < QUEST_START) return;
    const rs = by[k], dk = dkBy[k] || {}, qs = questsOf_(d), p = P(seat);
    let n = 0;
    qs.forEach(function (q) { if (q.val(rs, dk) >= q.need) { p.qcoin += q.coin; n++; } });
    if (n === 3) { p.qcoin += QUEST_CLEAR; p.clear++; }
  });
  // 2) 連續交卷獎勵：連續第 n 天交卷得 min(n,10)×2 代幣（從挑戰開始那天算）
  const bySeat = {};
  rows.forEach(function (r) { (bySeat[r.seat] = bySeat[r.seat] || []).push(r); });
  Object.keys(roster_()).concat(Object.keys(days)).forEach(function (seat) {
    const p = P(+seat); if (p.play) return;
    const y = playOf_(+seat, bySeat[seat] || []);
    Object.keys(y.streak.run).forEach(function (d) { if (d >= QUEST_START) p.scoin += Math.min(y.streak.run[d], 10) * 2; });
    p.streak = y.streak.cur; p.done = y.done; p.play = y.play;
  });
  // 3) 全班週目標：本週全班答對題數；目標＝上週的 1.1 倍（至少 2000）。達成時本週作答 50 題以上的人各得 50 代幣
  // 每個班各自的週目標（鍵：班級|週一日期）
  const wk = {}, wkSeat = {};
  rows.forEach(function (r) {
    const c = classOf_(r.seat); if (!c) return;
    const w = c + '|' + mondayOf_(r.d);
    wk[w] = (wk[w] || 0) + r.right;
    const ws = wkSeat[w] = wkSeat[w] || {}; ws[r.seat] = (ws[r.seat] || 0) + r.answered;
  });
  const goalOf = function (cw) { const c = cw.split('|')[0], w = cw.split('|')[1]; return Math.max(2000, Math.round((wk[c + '|' + prevWeek_(w)] || 0) * 1.1 / 100) * 100); };
  Object.keys(wk).forEach(function (cw) {
    if (cw.split('|')[1] < mondayOf_(QUEST_START) || wk[cw] < goalOf(cw)) return;
    Object.keys(wkSeat[cw]).forEach(function (seat) { if (wkSeat[cw][seat] >= 50) { const p = P(+seat); p.gcoin += 50; p.goals++; } });
  });
  const thisW = mondayOf_(today);
  // 3b) 班級對抗：每週比「平均每人答對題數」（各班人數不同，用平均才公平）。
  //     贏的班，本週作答 50 題以上的人各得 40 代幣；每班每週答對最多的人是該班 MVP
  const nCls = {};
  Object.keys(roster_()).forEach(function (k) { const c = classOf_(+k); if (c) nCls[c] = (nCls[c] || 0) + 1; });
  const avgOf = function (c, w) { return nCls[c] ? Math.round((wk[c + '|' + w] || 0) / nCls[c] * 10) / 10 : 0; };
  const weeks = {};
  Object.keys(wk).forEach(function (cw) { weeks[cw.split('|')[1]] = 1; });
  Object.keys(weeks).forEach(function (w) {
    if (w < mondayOf_(QUEST_START)) return;
    const done = w < thisW;   // 本週還沒結束：勝負週日晚上才算
    // MVP：每班本週答對最多的人（週結束才算）
    CLASSES.forEach(function (c) {
      const rs = {};
      rows.forEach(function (r) { if (classOf_(r.seat) === c && mondayOf_(r.d) === w) rs[r.seat] = (rs[r.seat] || 0) + r.right; });
      const best = Object.keys(rs).sort(function (a, b) { return rs[b] - rs[a]; })[0];
      if (done && best && rs[best] > 0) P(+best).mvp = (P(+best).mvp || 0) + 1;
    });
    if (!done) return;
    // 各班平均最高的贏（平手就不算）
    const avgs = CLASSES.map(function (c) { return [c, avgOf(c, w)]; }).sort(function (x, y) { return y[1] - x[1]; });
    if (!avgs.length || avgs[0][1] <= 0 || (avgs[1] && avgs[1][1] === avgs[0][1])) return;
    const win = avgs[0][0], ws = wkSeat[win + '|' + w] || {};
    Object.keys(ws).forEach(function (seat) { if (ws[seat] >= 50) { const p = P(+seat); p.bcoin = (p.bcoin || 0) + 40; p.wins = (p.wins || 0) + 1; } });
  });
  // 今天各班交卷率
  const todayBy = {};
  rows.forEach(function (r) { if (r.d === today && classOf_(r.seat)) (todayBy[classOf_(r.seat)] = todayBy[classOf_(r.seat)] || {})[r.seat] = 1; });
  const battle = CLASSES.reduce(function (o, c) {
    o[c] = { avg: avgOf(c, thisW), n: nCls[c] || 0, today: Math.min(nCls[c] || 0, Object.keys(todayBy[c] || {}).length),
      lastAvg: avgOf(c, prevWeek_(thisW)) };
    return o;
  }, {});
  // 4) 生存挑戰紀錄
  rows.forEach(function (r) {
    if (!isSurv_(r)) return;
    const p = P(r.seat);
    p.survBest = Math.max(p.survBest, survN_(r));
    if (r.d >= thisW) p.survWeek = Math.max(p.survWeek, survN_(r));
  });
  // 今天每個人的挑戰進度
  const qs = questsOf_(today);
  Object.keys(roster_()).forEach(function (seat) {
    const k = seat + '|' + today, rs = by[k] || [], dk = dkBy[k] || {};
    P(+seat).today = qs.map(function (q) { return Math.min(q.need, q.val(rs, dk)); });
  });
  const survTop = Object.keys(per).filter(function (k) { return per[k].survWeek > 0 && +k !== TEST_SEAT; })
    .map(function (k) { return { seat: +k, given: givenName(roster_()[k] || ''), best: per[k].survWeek }; })
    .sort(function (a, b) { return b.best - a.best; }).slice(0, 10);
  return { ok: true, today: today, quests: qs.map(function (q) { return { id: q.id, t: q.t, need: q.need, coin: q.coin, tier: q.tier }; }), clear: QUEST_CLEAR,
    week: CLASSES.reduce(function (o, c) { const cw = c + '|' + thisW; o[c] = { from: thisW, total: wk[cw] || 0, goal: goalOf(cw), mine: wkSeat[cw] || {} }; return o; }, {}),
    survTop: survTop, battle: battle, per: per, beasts: beastsPub_(), fed: (function () { const B = beasts_(), o = {}; CLASSES.forEach(function (c) { o[c] = { ever: B[c].ever, day: B[c].day }; }); return o; })(), hits: beasts_().hits, authors: authors_(), mini: miniAll_(today), tower: towerAll_(today) };
}
function dailyC_(fresh) { return cachedSoft_('daily6|' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd'), 21600, fresh ? 0 : 120, daily_); }
function dailyFor_(seat, fresh) {   // fresh：剛交卷的人要看到最新進度，不沿用兩分鐘內的舊資料
  const D = dailyC_(fresh), s = parseInt(seat, 10), p = D.per[s] || { today: [0, 0, 0], streak: 0, survBest: 0, survWeek: 0 };
  return { ok: true, today: D.today, quests: D.quests.map(function (q, i) { return Object.assign({ val: (p.today || [])[i] || 0 }, q); }), clear: D.clear,
    streak: p.streak, doneToday: !!p.done, streakCoin: Math.min(p.done ? p.streak : p.streak + 1, 10) * 2, survBest: p.survBest, survWeek: p.survWeek, survTop: D.survTop,
    week: (function () { const W = D.week[classOf_(s) || '904'] || {}, M = W.mine || {};
      return { cls: classOf_(s) || '904', from: W.from, total: W.total || 0, goal: W.goal || 2000, mine: M[s] || 0, people: Object.keys(M).filter(function (k) { return M[k] >= 50; }).length }; })(),
    battle: D.battle || null, wins: p.wins || 0, mvp: p.mvp || 0,
    play: Object.assign({}, p.play || playOf_(s, []).play, { beasts: beastLive_(D.beasts), authors: D.authors, rules: playRules_(), hunger: beastHunger_(), fed: beastFed_(s, Object.assign({ hits: D.hits }, D.fed)) }),
    mini: miniFor_(s, D.mini),   // 每日一關；網頁看到這個才顯示
    squad: (function () { try { return sqFor_(s, fresh); } catch (e) { return null; } })(),   // 小隊聯賽；壞了也不能拖累今日挑戰
    tog: (function () { try { return togFor_(s); } catch (e) { return null; } })(),   // 單字接龍、擂台
    thief: (function () { try { return thiefFor_(s, fresh); } catch (e) { return null; } })(),   // 守夜和夜賊
    year: yearOn_(s) ? YEAR.y : 0,   // 年度回顧開放中
    box: 1,   // 回憶盒：網頁看到這個才去拿、才顯示
    exam: (function () { try { return examDay_(); } catch (e) { return null; } })(),   // 段考倒數
    kase: (function () { try { return caseFor_(s, fresh); } catch (e) { return null; } })(),   // 本週案件
    isle: (function () { try { return lampFor_(s, fresh); } catch (e) { return null; } })(),   // 燈塔、隱藏地圖、我的小島
    tour: (function () { try { return tourFor_(s); } catch (e) { return null; } })(),   // 寒假環島
    myst: (function () { try { return mystFor_(s); } catch (e) { return null; } })(),   // 劇本殺・謎案館
    story: (function () { try { return storyFor_(s); } catch (e) { return null; } })(),   // 故事「消失的字」
    seen: (function () { try { return sawFor_(s); } catch (e) { return undefined; } })(),   // 看過的通知：沒有這一格＝舊伺服器，null＝還沒記過
    tower: towerFor_(s, D.tower),   // 試煉之塔
    boss: bossToday_(),   // 今日懸賞；網頁看到這個才顯示首頁的 BOSS 卡片
    coins: { quest: p.qcoin || 0, streak: p.scoin || 0, goal: p.gcoin || 0, battle: p.bcoin || 0 }, clearDays: p.clear || 0 };
}
// ===== 開頁一次抓完 =====
// 學生開一次網頁本來要打 5–7 次（tasks／daily／profile／news／badges／who），
// 每一次都是一支獨立的 Apps Script 執行，各自開一次試算表。三十個人同時開頁
// 就是兩百次並行，很容易逾時、或回一頁沒有 CORS 標頭的錯誤頁，學生就看到
// 「今日任務不見了」「成績上傳失敗」。這支把它們併成一次執行。
// 任何一塊壞掉只讓那一塊是 null，不會整個 boot 失敗；網頁那邊缺哪塊就自己補抓。
function boot_(seat) {
  const s = parseInt(seat, 10) || 0;
  const out = { ok: true, boot: 1 };
  const safe = function (name, fn) { try { out[name] = fn(); } catch (e) { out[name] = null; } };
  // 座號清單直接從「名單」給，網頁就不用再自己寫死一份（以前加學生要改兩個地方）
  safe('seats', function () {
    const ro = roster_(), a = [];
    Object.keys(ro).forEach(function (k) { a.push({ seat: +k, given: givenName(ro[k]) }); });
    return a.sort(function (x, y) { return x.seat - y.seat; });
  });
  safe('news', newsC_);
  safe('badges', badgesC_);
  if (s) {
    safe('tasks', function () { return taskFor_(s); });
    safe('daily', function () { return dailyFor_(s); });
    safe('profile', function () { return profile_(s, false); });
  }
  return out;
}
function newsC_() { return cachedSoft_('news0', 21600, 180, function () { return news_(0, false); }); }
function badgesC_() { return cachedSoft_('badges4|' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd'), 21600, 240, badges_); }
function ver_() { return CacheService.getScriptCache().get('ver') || '0'; }
function bump_() { CacheService.getScriptCache().put('ver', Date.now() + '.' + Math.floor(Math.random() * 1e6), 21600); }
// 排行榜這類「大家都在看、晚一分鐘也沒關係」的資料：有人交卷後，舊結果最多再用 stale 秒才重算，
// 避免下課大家一直交卷時，每個人打開排行榜都要等伺服器從頭算一次
function cachedSoft_(name, sec, stale, fn) {
  const cache = CacheService.getScriptCache(), ver = ver_(), now = Date.now(), hit = cache.get(name);
  if (hit) {
    try {
      const h = JSON.parse(hit);
      if (h.ver === ver || now - h.t < stale * 1000) return h.v;
    } catch (e) {}
  }
  const v = fn(), t = JSON.stringify({ ver: ver, t: now, v: v });
  if (t.length < 95000) try { cache.put(name, t, sec); } catch (e) {}
  return v;
}
function cached_(name, sec, fn) {
  const cache = CacheService.getScriptCache(), k = name + '|' + ver_(), hit = cache.get(k);
  if (hit) return JSON.parse(hit);
  const v = fn(), t = JSON.stringify(v);
  if (t.length < 95000) try { cache.put(k, t, sec); } catch (e) {}
  return v;
}

// 排行榜：同一個版本內大家共用計算結果；「我」的成績另外從裡面挑出來
// 排行榜期間：day／week／month／all，或 w＋週一日期（例如 w2026-11-23＝那一週，用來看以前的週次）
function boardPeriod_(v) {
  v = String(v || '');
  if (['day', 'week', 'month', 'all', 'lweek', 'lmonth'].indexOf(v) >= 0) return v;
  if (/^w\d{4}-\d{2}-\d{2}$/.test(v) && v.slice(1) >= FIRST_WEEK[0]) return 'w' + weekStart_(v.slice(1));
  return 'week';
}
function boardCached_(p) {
  const period = boardPeriod_(p.period);
  const type = /^[a-z]{2,6}$/.test(String(p.type || '')) ? p.type : 'all';
  const cls = CLASSES.indexOf(p.cls) >= 0 ? p.cls : '';
  const r = cachedSoft_('bd2|' + period + '|' + type + '|' + cls + '|' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd'), 21600, 120, function () { return boardCore_({ period: period, type: type, cls: cls }); });
  const all = r.mineAll || {};
  delete r.mineAll;
  r.me = null;
  const ms = parseInt(p.seat, 10);
  if (ms && p.pin && checkPin_(ms, p.pin).ok) r.me = all[ms] || { seat: ms, right: 0, answered: 0, tests: 0, rate: null, fAns: 0, rank: null, total: r.total || 0 };
  delete r.total;
  return r;
}

function boardCore_(p) {
  const period = boardPeriod_(p.period);
  const tz = 'Asia/Taipei';
  const today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');

  let from = '0000-00-00', to = today, prevFrom = '', prevTo = '';
  if (period === 'day') { from = today; prevFrom = prevTo = shift_(today, -1); }
  if (period === 'week') { from = weekStart_(today); prevFrom = prevWeek_(from); prevTo = shift_(from, -1); }
  if (period === 'month') { from = today.slice(0, 8) + '01'; prevTo = shift_(from, -1); prevFrom = prevTo.slice(0, 8) + '01'; }
  // 上週／上月／指定某一週：期間有結束日，進步榜跟再前一段比
  const wOf = function (w) { from = w; to = weekEnd_(w); if (to > today) to = today; prevFrom = prevWeek_(w); prevTo = shift_(w, -1); };
  if (period === 'lweek') wOf(prevWeek_(weekStart_(today)));
  const isW = /^w\d/.test(period);
  if (isW) wOf(period.slice(1));
  if (period === 'lmonth') { to = shift_(today.slice(0, 8) + '01', -1); from = to.slice(0, 8) + '01'; prevTo = shift_(from, -1); prevFrom = prevTo.slice(0, 8) + '01'; }
  const pk = period === 'lmonth' ? 'month' : period === 'lweek' || isW ? 'week' : period;   // 門檻、稱號用的期間種類

  // type=word|verb|prep|cloze：只算這種題型（用「作答明細」逐題資料）；不給就是全部題型（用「成績」）
  const TYPE_ZH = { word: '單字', verb: '動詞變化', prep: '介系詞', cloze: '克漏字', sense: '一字多義', phrase: '片語', cap: '會考文法', jt: '寂天', tb: '課本', read: '閱讀', listen: '聽力' };
  const type = TYPE_ZH[p.type] ? p.type : 'all';
  // 只看某一班（cls=904／916）：其他班和老師帳號都不列入
  const keep = CLASSES.indexOf(p.cls) >= 0 ? function (xs) { return xs.filter(function (r) { return classOf_(r.seat) === p.cls; }); } : function (xs) { return xs; };
  const allRows = keep(readRows_());
  const rows = type === 'all' ? allRows : keep(readDetail_(TYPE_ZH[type]));
  const clozeRows = keep(readDetail_('克漏字'));
  const cur = agg_(rows, from, to), prv = prevFrom ? agg_(rows, prevFrom, prevTo) : {};
  // 「全部」排行不算克漏字：從每人的題數扣掉同期間克漏字的題數
  // 「全部」也不算寂天、二段複習（各有自己的排行）
  if (type === 'all') {
    const jtRows = keep(readDetail_('寂天'));
    // 逐題明細分不出哪些寂天題是生存挑戰／BOSS 戰；那些題本來就沒算進答對率，扣的時候要先排除
    const timedRows = allRows.filter(function (r) { return timed_(r.range) && !r.redo; });
    const jtMinus = function (a, b) {
      const z = agg_(jtRows, a, b), t = agg_(timedRows.map(function (r) { return Object.assign({}, r, { range: '' }); }), a, b);
      Object.keys(z).forEach(function (k) { if (t[k]) { z[k].fAns = Math.max(0, z[k].fAns - t[k].fAns); z[k].fRight = Math.max(0, z[k].fRight - t[k].fRight); } });
      return z;
    };
    minus_(cur, agg_(clozeRows, from, to)); if (prevFrom) minus_(prv, agg_(clozeRows, prevFrom, prevTo));
    minus_(cur, jtMinus(from, to)); if (prevFrom) minus_(prv, jtMinus(prevFrom, prevTo));
    // 二段複習（課本 L3–L4）也有自己的排行，不算進單字書
    const tbRows = keep(readDetail_('課本'));
    minus_(cur, agg_(tbRows, from, to)); if (prevFrom) minus_(prv, agg_(tbRows, prevFrom, prevTo));
    Object.keys(cur).forEach(function (k) { const c = cur[k]; c.fAns = Math.max(0, c.fAns); c.fRight = Math.max(0, Math.min(c.fRight, c.fAns)); });
    Object.keys(cur).forEach(function (k) { if (cur[k].answered <= 0) delete cur[k]; });
  }
  const list = Object.keys(cur).map(function (k) { return cur[k]; });
  const rateOf = function (s) { return s.fAns ? Math.round(s.fRight / s.fAns * 100) : null; };
  const entry = function (s) {
    const q = prv[s.seat], d = upOf_(s, q, pk);
    return { seat: s.seat, given: givenName(s.name), right: s.right, answered: s.answered, tests: s.tests,
      rate: rateOf(s), fAns: s.fAns, prevRate: q && q.fAns ? rateOf(q) : null, up: d };
  };
  const boards = {
    right: rank_(list, function (s) { return s.right || null; }, entry),
    rate: rank_(list, function (s) { return s.fAns >= MIN_RATE[pk] ? rateOf(s) : null; }, entry),
    up: pk === 'all' ? [] : rank_(list, function (s) { const d = upOf_(s, prv[s.seat], pk); return d > 0 ? d : null; }, entry)
  };

  // 連續交卷天數（不分期間）
  const days = {};
  rows.forEach(function (r) { (days[r.seat] = days[r.seat] || {})[r.d] = 1; });
  const names = {};
  rows.forEach(function (r) { names[r.seat] = r.name; });
  const TK = type === 'all' ? tickets_() : {};   // 只看某一種題型時，不套用休息券
  const streaks = Object.keys(days).map(function (seat) {
    return { seat: +seat, name: names[seat], streak: streakOf_(days[seat], today, TK[seat]).cur };
  });

  // 每個人自己的成績（沒進前 10 名也看得到；回傳前只留下帶對密碼的那一位）
  const total = list.filter(function (x) { return x.right > 0; }).length, mineAll = {};
  list.forEach(function (s) {
    const m = entry(s);
    m.rank = s.right > 0 ? 1 + list.filter(function (x) { return x.right > s.right; }).length : null;
    m.total = total;
    mineAll[s.seat] = m;
  });
  return { ok: true, period: period, from: from, to: to, today: today, top: boards.right, boards: boards, mineAll: mineAll, total: total,
    min: { rate: MIN_RATE[pk], up: MIN_UP[pk] || null },
    type: type, titles: titles_(list, prv, streaks, pk), fame: fame_(allRows, today, clozeRows.concat(keep(readDetail_('寂天')), keep(readDetail_('課本')))), av: avMap_() };
}

// 老師儀表板：GET ?action=dash&key=密碼
// 密碼（選用）放在「專案設定 → 指令碼屬性」的 TEACHER_KEY；沒設就不用密碼
// 回傳「儀表板資料」分頁各區塊（由公式整理好的統計）
const DASH_BLOCKS = { daily: [1, 7], unit_stats: [9, 4], item_stats: [14, 3], wrong_picks: [18, 3],
  type_stats: [22, 4], wrong_words: [27, 3], redo_stats: [31, 4] }; // [起始欄（A=1）, 欄數]

function dash_(key, from, to) {
  // 沒設 TEACHER_KEY 就不需要密碼；設了就要輸入正確密碼
  const want = PropertiesService.getScriptProperties().getProperty('TEACHER_KEY');
  if (want && String(key || '') !== want) return { ok: false, error: key ? '密碼不正確' : '請輸入老師密碼' };
  // 直接從「成績」「作答明細」算，才能依期間（from～to，yyyy-MM-dd）篩選；沒給期間就是全部
  try { return dashRange_(from, to); } catch (e) {}
  const sh = ss_().getSheetByName('儀表板資料');
  if (!sh) return { ok: false, error: '找不到「儀表板資料」分頁' };
  const n = Math.max(1, sh.getLastRow());
  const all = sh.getRange(1, 1, n, 34).getDisplayValues();
  const blocks = {};
  Object.keys(DASH_BLOCKS).forEach(function (k) {
    const c = DASH_BLOCKS[k][0] - 1, w = DASH_BLOCKS[k][1];
    blocks[k] = all.map(function (r) { return r.slice(c, c + w); })
      .filter(function (r, i) { return i === 0 || r.some(function (x) { return x !== ''; }); });
  });
  return { ok: true, at: Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm'), blocks: blocks };
}

// ===== 讀成績表（加速）=====
// 算一次排行榜或個人等級要用到成績表的地方有好幾處（等級、任務、徽章、每日挑戰……），以前每一處都自己
// 整張讀一次：2026-12-22 實測一次 board 會讀 7 次、77 萬格，還呼叫 16 萬次 Utilities.formatDate，
// 線上要等 14–26 秒。所以同一次執行只讀一次，日期用 fmt_ 自己換算。
// 這兩個變數只活在同一次請求裡。寫進成績表之後要把它們設回 null，不然同一次執行會讀到舊的。
let GRADE_VALUES_ = null, ROWS_ = null;
function gradeValues_() {
  if (GRADE_VALUES_) return GRADE_VALUES_;
  const sh = sheet_(), n = sh.getLastRow() - 1, C = CacheService.getScriptCache();
  if (n <= 0) return (GRADE_VALUES_ = []);
  let m = null, old = null;
  try {
    m = JSON.parse(C.get('gv|meta') || 'null');
    if (m && m.n <= n && Date.now() - m.t < GV_FULL) {
      const ks = []; for (let i = 0; i < m.k; i++) ks.push('gv|' + m.id + '|' + i);
      const g = C.getAll(ks); if (ks.every(function (k) { return g[k] != null; })) old = gvOpen_(ks.map(function (k) { return g[k]; }).join(''), m.w);
      if (old && old.length !== m.n) old = null;
    }
  } catch (e) { old = null; }
  if (old) {
    const add = n - old.length; GRADE_VALUES_ = add ? old.concat(sh.getRange(old.length + 2, 1, add, m.w).getValues()) : old;
    if (add >= 60) gvSave_(GRADE_VALUES_, m.w, m.t);   // 每交一份就重存一次太浪費，差 60 列以上再存
    return GRADE_VALUES_;
  }
  const w = Math.min(17, sh.getLastColumn()); GRADE_VALUES_ = sh.getRange(2, 1, n, w).getValues(); gvSave_(GRADE_VALUES_, w, Date.now());
  return GRADE_VALUES_;
}
// 整張成績表一萬列，讀一次線上要 3–5 秒，放學那幾分鐘每個人交卷都要重讀好幾次（2027/1/2 查到的）。
// 所以壓縮之後放快取，之後只讀新增的那幾列；每 25 分鐘還是整張重讀一次，**直接在試算表改舊的成績，最慢 25 分鐘才會反映**。
// 「答錯的字」「修正備註」沒有地方用到，不存。每次存都換一組新的代號（id），兩個人同時存才不會混在一起。
const GV_FULL = 1500000, GV_BASE = Date.UTC(2026, 10, 1);
const gvDay_ = function (t) { return Math.floor((t + 288e5) / 864e5) * 864e5 - 288e5; };
function gvSave_(V, w, t) {
  try {
    const A = { a: [], b: [], c: [] }, I = { a: {}, b: {}, c: {} }, ix = function (k, v) { v = String(v); if (!Object.prototype.hasOwnProperty.call(I[k], v)) { I[k][v] = A[k].length; A[k].push(v); } return I[k][v]; }, ms = function (d) { return d instanceof Date ? d.getTime() - GV_BASE : typeof d === 'number' ? null : String(d); };
    const rows = V.map(function (r) {
      const a = ms(r[0]), b = ms(r[1]); if (a == null || b == null) throw new Error('x');
      const q = r[13] instanceof Date ? [r[13].getTime()] : r[13] == null ? '' : r[13];
      return [a, typeof a === 'number' && typeof b === 'number' && gvDay_(a + GV_BASE) === b + GV_BASE ? 0 : typeof b === 'number' ? [b] : b, r[2], ix('a', r[3]), ix('b', r[4]), ix('c', r[5]), r[6], r[7], r[8], r[9], r[10], r[11] === '是' ? 1 : String(r[11] == null ? '' : r[11]), q, r[14] == null ? '' : r[14], r[16] == null ? '' : r[16]];
    });
    const T = JSON.stringify({ A: A, r: rows }), id = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), N = 30000, P = {}; let k = 0;   // 中文一個字 3 個位元組，30000 字最多 90KB
    for (; k * N < T.length; k++) P['gv|' + id + '|' + k] = T.slice(k * N, (k + 1) * N);
    const C = CacheService.getScriptCache(); C.putAll(P, 3600); C.put('gv|meta', JSON.stringify({ id: id, k: k, n: V.length, w: w, t: t }), 3600);   // 先放內容、最後才換目錄
  } catch (e) {}
}
function gvOpen_(T, w) {
  const o = JSON.parse(T), A = o.A, D = function (x) { return new Date(x + GV_BASE); };
  return o.r.map(function (r) {
    const t = typeof r[0] === 'number' ? D(r[0]) : r[0];
    return [t, r[1] === 0 ? new Date(gvDay_(t.getTime())) : Array.isArray(r[1]) ? D(r[1][0]) : r[1], r[2], A.a[r[3]], A.b[r[4]], A.c[r[5]], r[6], r[7], r[8], r[9], r[10], r[11] === 1 ? '是' : r[11], '', Array.isArray(r[12]) ? new Date(r[12][0]) : r[12], r[13], '', r[14]].slice(0, w);
  });
}
// 台灣固定比 UTC 快 8 小時、沒有日光節約，自己加就好。Utilities.formatDate 每叫一次都要離開程式
// 去問 Google 的服務，放在逐列的迴圈裡就是幾萬次。只有迴圈裡才需要用這支，其他地方照舊。
function fmt_(d, p) {
  const t = new Date(d.getTime() + 288e5).toISOString();   // yyyy-MM-ddTHH:mm:ss.sssZ
  return p === 'yyyy-MM-dd' ? t.slice(0, 10) : p === 'yyyy-MM-dd HH:mm' ? t.slice(0, 10) + ' ' + t.slice(11, 16) : p === 'HH' ? t.slice(11, 13) : t.slice(0, 10) + ' ' + t.slice(11, 19);
}
function readRows_() {
  if (ROWS_) return ROWS_;
  const vals = gradeValues_(), w = vals.length ? vals[0].length : 0, out = [];
  vals.forEach(function (r) { // A:Q（O＝計分答對、P＝修正備註、Q＝探險新題）
    const seat = parseInt(r[2], 10);
    if (!seat || seat === TEST_SEAT) return;
    const d = r[1] instanceof Date ? fmt_(r[1], 'yyyy-MM-dd') : String(r[1]);
    if (invMatch_(seat, r[4], d)) return;   // 老師標成無效的紀錄
    out.push({ d: d, seat: seat, name: roster_()[seat] || String(r[3]),
      redo: String(r[4]).indexOf('錯題重做') >= 0, answered: Number(r[7]) || 0,
      right: (w >= 15 && r[14] !== '' && r[14] != null) ? Number(r[14]) || 0 : Number(r[8]) || 0,   // 計分答對（同題同日只算一次）
      expl: w >= 17 ? Number(r[16]) || 0 : 0,
      raw: Number(r[8]) || 0,                                                                     // 實際答對（算答對率用）
      range: String(r[4]), kind: String(r[5]), h: r[0] instanceof Date ? Number(fmt_(r[0], 'HH')) : 12 });
  });
  ROWS_ = out;   // 全部讀完才記住：中途出錯不能留半份給後面的程式用
  return out;
}

// 「作答明細」某一題型的逐題資料，依每次交卷合併成一列（格式同 readRows_）
let DETAIL_VALUES_ = null;   // 同一次執行內只讀一次「作答明細」
function detailValues_() {
  if (DETAIL_VALUES_) return DETAIL_VALUES_;
  const sh = ss_().getSheetByName(DETAIL_NAME);
  DETAIL_VALUES_ = !sh || sh.getLastRow() < 2 ? [] : sh.getRange(2, 1, sh.getLastRow() - 1, Math.min(12, sh.getLastColumn())).getValues();
  const inv = invStamps_();
  if (inv.n) DETAIL_VALUES_ = DETAIL_VALUES_.filter(function (r) { return !inv.s[parseInt(r[1], 10) + '|' + String(r[10])]; });
  return DETAIL_VALUES_;
}
// ===== 作答明細摘要（加速）=====
// 「作答明細」每答一題就多一列，幾萬列每次整張讀要好幾秒、而且越來越慢。
// 改成把它濃縮成「每人每次交卷每種題型：日期、是否錯題重做、作答數、答對數」＋「每人練過哪些天數／單元」，
// 存在快取；之後每次只讀新增的那幾列（舊的資料不會變），所以排行榜、徽章、每日挑戰都不用再整張讀。
let DIGEST_ = null;
function digest_() {
  if (DIGEST_) return DIGEST_;
  const cache = CacheService.getScriptCache(), tz = 'Asia/Taipei';
  let dg = null;
  try {
    const meta = JSON.parse(cache.get('dg5|meta') || 'null');
    if (meta && meta.n) {
      const keys = []; for (let i = 0; i < meta.n; i++) keys.push('dg5|' + (meta.id || '') + i);
      const got = cache.getAll(keys);
      if (keys.every(function (k) { return got[k] != null; })) dg = JSON.parse(keys.map(function (k) { return got[k]; }).join(''));
    }
  } catch (e) { dg = null; }
  const sh = ss_().getSheetByName(DETAIL_NAME);
  const lastRow = sh ? sh.getLastRow() : 1;
  if (!dg || dg.last > lastRow) dg = { last: 1, S: {}, U: {} };   // 第一次、或有人刪了列 → 從頭建
  if (lastRow > dg.last) {
    const was = dg.last, inv = invStamps_();
    sh.getRange(dg.last + 1, 1, lastRow - dg.last, Math.min(12, sh.getLastColumn())).getValues().forEach(function (r) {
      const seat = parseInt(r[1], 10); if (!seat || seat === TEST_SEAT) return;
      if (inv.n && inv.s[seat + '|' + String(r[10])]) return;   // 老師標成無效的紀錄
      const d = r[0] instanceof Date ? fmt_(r[0], 'yyyy-MM-dd') : String(r[0]).replace(/^'/, '').slice(0, 10);
      const k = seat + '|' + String(r[10]) + '|' + String(r[6]);
      const t = dg.S[k] = dg.S[k] || [d, Number(r[9]) === 1 ? 1 : 0, 0, 0, 0];
      t[2]++; if (Number(r[7]) === 1) { t[3]++; if (r[11] === '' || r[11] == null || Number(r[11]) === 1) t[4] = (t[4] || 0) + 1; }
      const u = String(r[3]);
      if (/^[DU]\d+$/.test(u)) { const us = dg.U[seat] = dg.U[seat] || ''; if ((',' + us + ',').indexOf(',' + u + ',') < 0) dg.U[seat] = us ? us + ',' + u : u; }
    });
    dg.last = lastRow;
    if (was === 1 || lastRow - was >= 300) try {   // 少少幾列就不用存：下一個人再讀一次那幾列比較快
      const t = JSON.stringify(dg), parts = {}, N = 80000, n = Math.ceil(t.length / N);   // 一格上限 100KB：中文一個字佔 3 個位元組，切 90000 字時已經用到 98%，超過就整份存不進去、每次都要重讀
      const id = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36) + '|';   // 每次換新代號：兩個人同時存，才不會你一段我一段混在一起
      for (let i = 0; i < n; i++) parts['dg5|' + id + i] = t.slice(i * N, (i + 1) * N);
      cache.putAll(parts, 21600); cache.put('dg5|meta', JSON.stringify({ n: n, last: dg.last, id: id }), 21600);
    } catch (e) {}
  }
  DIGEST_ = dg;
  return dg;
}
// 摘要逐筆：{seat, stamp, kind, d, redo, answered, right}
function digestRows_() {
  const dg = digest_();
  return Object.keys(dg.S).map(function (k) {
    const p = k.split('|'), v = dg.S[k];
    return { seat: +p[0], stamp: p[1], kind: p.slice(2).join('|'), d: v[0], redo: v[1] === 1, answered: v[2], right: v[4] != null ? v[4] : v[3], raw: v[3] };
  });
}
// ===== 未踏地探險：每個人做過哪些題 =====
// 「作答明細」十幾萬列，不能每次整張掃。另外存一張「踏過題號」：一個座號一列，題號排序後存相鄰差值（36 進位），
// 讀到第幾列記在指令碼屬性 SEEN_LAST，之後只補讀新增的列。
// 故意不動 digest_()：那支一壞，排行榜、徽章、每日挑戰會一起掛掉。
// 要整個重建：把「踏過題號」分頁刪掉即可。
const EXPL = '未踏地探險', SEEN_NAME = '踏過題號', SEEN_CELL = 45000;   // 試算表一格上限 5 萬字
const BAD_NAME = '還沒會的字', BAD_MAX = 400;   // 每人最後一次作答是錯的字（之後答對就拿掉），新的排後面；遺忘幽靈用
// 回憶盒（12/29）：每個字記「第幾級」和「哪一天升到這一級」。隔了 BOX_GAP 天以上再答對才升級，同一天刷再多次也只算一次；答錯回到 0。
// 1 剛認識、2 隔 3 天還記得、3 隔 7 天、4 隔 14 天、5 隔 30 天＝記牢了。網頁的 bxStep 是同一條規則，要改兩邊一起改。
// 存成「字=級數＋日期」（日期是從 2026-11-16 起第幾天，36 進位）
const BOX_NAME = '回憶盒', BOX_GAP = [0, 3, 7, 14, 30], BOX_D0 = '2026-11-16', BOX_RANGE = '回憶盒';
const boxDay_ = function (d) { return Math.max(0, Math.round((Date.parse(d + 'T00:00:00Z') - Date.parse(BOX_D0 + 'T00:00:00Z')) / 864e5)); };
function boxStep_(x, ok, d) { return !ok ? [0, d] : !x || !x[0] ? [1, d] : x[0] < 5 && d - x[1] >= BOX_GAP[x[0]] ? [x[0] + 1, d] : x; }
const boxDue_ = function (x, d) { return !!x && (x[0] === 0 || (x[0] < 5 && d - x[1] >= BOX_GAP[x[0]])); };
function boxUnpack_(t) { const o = Object.create(null); if (t) t.split('|').forEach(function (x) { const i = x.lastIndexOf('='); if (i > 0) o[x.slice(0, i)] = [+x[i + 1], parseInt(x.slice(i + 2), 36) || 0]; }); return o; }
const boxPack_ = function (o) { return Object.keys(o).map(function (w) { return w + '=' + o[w][0] + o[w][1].toString(36); }).join('|'); };
function boxFor_(seat) { return seenIdx_(seat).box; }
function seenPack_(ids) {
  let p = 0;
  return ids.map(Number).sort(function (a, b) { return a - b; }).map(function (x) { const d = x - p; p = x; return d.toString(36); }).join(',');
}
function seenUnpack_(t) {
  const o = {}; let p = 0;
  if (t) t.split(',').forEach(function (x) { p += parseInt(x, 36); o[p] = 1; });
  return o;
}
function seenFor_(seat) { return seenIdx_(seat).seen; }
function badFor_(seat) { return seenIdx_(seat).bad; }
function seenIdx_(seat) {
  const ss = ss_(), P = PropertiesService.getScriptProperties();
  const read = function (name) {
    const sh = ss.getSheetByName(name), m = {};
    if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().forEach(function (r, i) {
      if (r[0]) m[r[0]] = { row: i + 2, t: r.slice(1).map(function (x) { return String(x).slice(1); }).join('') };   // 每格開頭的 s 是防止試算表當成數字
    });
    return m;
  };
  const words = function (m, s) { const t = (m[s] || {}).t; return t ? t.split('|') : []; };
  const before = String(P.getProperty('SEEN_LAST'));   // 一定要在讀索引之前記下來，存檔時才看得出有沒有別人插隊
  let map = read(SEEN_NAME), bad = read(BAD_NAME), box = read(BOX_NAME), last = parseInt(before, 10) || 1;
  const dt = ss.getSheetByName(DETAIL_NAME), end = dt ? dt.getLastRow() : 1;
  const rebuild = last > end || !Object.keys(map).length || !ss.getSheetByName(BAD_NAME) || !ss.getSheetByName(BOX_NAME);   // 有人刪了明細、或索引分頁不見了 → 從頭建
  if (rebuild) { last = 1; map = {}; bad = {}; box = {}; }
  if (end <= last) return { seen: seenUnpack_((map[seat] || {}).t), bad: words(bad, seat), box: boxUnpack_((box[seat] || {}).t) };
  // 慢的部分（讀明細）放在鎖外面：交卷也用同一把鎖，第一次建索引不能把全班的成績卡住
  const add = {}, chg = {}, hist = {}, dayOf = {};
  dt.getRange(last + 1, 1, end - last, 8).getValues().forEach(function (r) {   // A–H：日期 座號 姓名 回 題號 單字 題型 答對
    const s = parseInt(r[1], 10), id = parseInt(r[4], 10), w = String(r[5]).trim();
    if (!s || !(id >= 0)) return;
    (add[s] = add[s] || {})[id] = 1;
    if (!w || r[6] === '會考文法') return;   // 會考文法考的是整句，不是這個字
    const m = chg[s] = chg[s] || Object.create(null);
    delete m[w]; m[w] = Number(r[7]) === 1 ? 1 : 0;   // 先刪再放，順序才會是「最後一次作答」的先後
    const k = r[0] instanceof Date ? r[0].getTime() : String(r[0]), d = dayOf[k] == null ? (dayOf[k] = boxDay_(dstr_(r[0]).slice(0, 10))) : dayOf[k];
    (hist[s] = hist[s] || []).push([w.replace(/[|=]/g, ''), m[w], d]);
  });
  const merged = function (m, s) { return Object.assign(seenUnpack_((m[s] || {}).t), add[s] || {}); };
  const badOf = function (m, s) {
    const c = chg[s] || Object.create(null);
    return words(m, s).filter(function (w) { return !(w in c); }).concat(Object.keys(c).filter(function (w) { return !c[w]; })).slice(-BAD_MAX);
  };
  const boxOf = function (m, s) { const o = boxUnpack_((m[s] || {}).t); (hist[s] || []).forEach(function (h) { o[h[0]] = boxStep_(o[h[0]], h[1], h[2]); }); return o; };
  const mine = { seen: merged(map, seat), bad: badOf(bad, seat), box: boxOf(box, seat) }, lock = lk_();
  if (!lock.tryLock(3000)) return mine;   // 搶不到鎖就先用，下次再存
  try {
    if (String(P.getProperty('SEEN_LAST')) !== before) return mine;   // 別人剛存過
    const save = function (name, head, text) {
      let sh = ss.getSheetByName(name);
      if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, 1, 2).setValues([['座號', head + '（系統用，請勿修改）']]).setFontWeight('bold'); sh.setFrozenRows(1); }
      const cur = rebuild ? {} : read(name);
      if (rebuild && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent();
      let next = rebuild ? 2 : sh.getLastRow() + 1; const bulk = [];
      Object.keys(add).forEach(function (s) {
        const t = text(cur, s), row = [+s];
        for (let i = 0; i < t.length || !i; i += SEEN_CELL) row.push('s' + t.slice(i, i + SEEN_CELL));
        if (rebuild) { bulk.push(row); return; }   // 從頭建的時候一次寫完，不要一個人寫一次（全校 67 個人 × 3 張，會卡住別人交卷）
        const at = cur[s] ? cur[s].row : next++;
        if (at > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 50);
        if (row.length > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), row.length - sh.getMaxColumns());
        sh.getRange(at, 1, 1, row.length).setValues([row]);
      });
      if (bulk.length) {
        const wide = bulk.reduce(function (a, r) { return Math.max(a, r.length); }, 2); bulk.forEach(function (r) { while (r.length < wide) r.push(''); });
        if (bulk.length + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), bulk.length + 50); if (wide > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), wide - sh.getMaxColumns());
        sh.getRange(2, 1, bulk.length, wide).setValues(bulk);
      }
    };
    save(SEEN_NAME, '做過的題號', function (cur, s) { return seenPack_(Object.keys(merged(cur, s))); });
    save(BAD_NAME, '最後一次答錯的字', function (cur, s) { return badOf(cur, s).join('|'); });
    save(BOX_NAME, '每個字記到第幾級', function (cur, s) { return boxPack_(boxOf(cur, s)); });
    SpreadsheetApp.flush();
    P.setProperty('SEEN_LAST', String(end));   // 最後才前進：中途失敗下次會重讀，重複加入沒有影響
  } finally { lock.releaseLock(); }
  return mine;
}
function readDetail_(kindZh) {
  const ro = roster_();
  return digestRows_().filter(function (r) { return r.kind === kindZh; }).map(function (r) {
    return { d: r.d, seat: r.seat, name: ro[r.seat] || '', redo: r.redo, answered: r.answered, right: r.right, raw: r.raw };
  });
}

function agg_(rows, from, to) {
  const st = {};
  rows.forEach(function (r) {
    if (r.d < from || r.d > to) return;
    const s = st[r.seat] || (st[r.seat] = { seat: r.seat, name: '', right: 0, answered: 0, tests: 0, fRight: 0, fAns: 0, days: {} });
    s.name = r.name; s.right += r.right; s.answered += r.answered; s.tests++; s.days[r.d] = 1;
    if (!r.redo && !timed_(r.range)) { s.fRight += (r.raw != null ? r.raw : r.right); s.fAns += r.answered; }   // 答對率不算錯題重做、生存挑戰和 BOSS 戰
  });
  return st;
}

// 生存挑戰、BOSS 戰：限時、而且一定會答錯到結束，所以不算進答對率
function timed_(range) { range = String(range || ''); return range.indexOf('生存挑戰') === 0 || range.indexOf('BOSS 戰') === 0; }
function minus_(st, cz) {
  Object.keys(cz).forEach(function (k) {
    const s = st[k], c = cz[k];
    if (!s) return;
    s.right -= c.right; s.answered -= c.answered; s.fRight -= c.fRight; s.fAns -= c.fAns;
  });
}

function upOf_(s, q, period) {
  const m = MIN_UP[period];
  if (!m || !q || s.fAns < m || q.fAns < m) return null;
  return Math.round(s.fRight / s.fAns * 100) - Math.round(q.fRight / q.fAns * 100);
}

// 依 val 由大到小排名，同分同名次，取前 10 名（含並列）
function rank_(list, val, entry) {
  const xs = list.filter(function (s) { return val(s) != null; })
    .sort(function (a, b) { return val(b) - val(a) || b.fAns - a.fAns || a.seat - b.seat; });
  const out = [];
  let rank = 0, prev = null;
  xs.forEach(function (s, i) {
    const v = val(s);
    if (v !== prev) { rank = i + 1; prev = v; }
    if (rank <= 10) { const o = entry(s); o.rank = rank; out.push(o); }
  });
  return out;
}

function shift_(d, n) {
  return fmt_(new Date(Date.parse(d + 'T12:00:00+08:00') + n * 86400000), 'yyyy-MM-dd');
}
// 週次：第一週是 11/14（六）～11/22（日）共 9 天，之後每週一到週日
const FIRST_WEEK = ['2026-11-14', '2026-11-22'];
function weekStart_(d) {
  if (d >= FIRST_WEEK[0] && d <= FIRST_WEEK[1]) return FIRST_WEEK[0];
  const dow = new Date(Date.parse(d + 'T12:00:00+08:00')).getUTCDay() || 7; // 1=週一 … 7=週日
  return shift_(d, 1 - dow);
}
function prevWeek_(w) { return weekStart_(shift_(w, -1)); }
function weekEnd_(w) { const e = w === FIRST_WEEK[0] ? FIRST_WEEK[1] : shift_(w, 6); return w < FIRST_WEEK[0] && e >= FIRST_WEEK[0] ? shift_(FIRST_WEEK[0], -1) : e; }

// 稱號：最強、神準、進步最多、最勤奮、連續達人（同分全部並列）
function titles_(list, prv, streaks, period) {
  const out = [];
  function best(key, label, desc, cands, val, show) {
    let top = null;
    cands.forEach(function (s) { const v = val(s); if (v != null && (top == null || v > top)) top = v; });
    if (top == null) return;
    const who = cands.filter(function (s) { return val(s) === top; }).sort(function (a, b) { return a.seat - b.seat; });
    out.push({ key: key, label: label, desc: desc, value: show(top),
      who: who.map(function (s) { return { seat: s.seat, given: givenName(s.name) }; }) });
  }
  const unit = { day: '昨天', week: '上週', month: '上個月' }[period];
  best('strong', '最強', '答對題數最多', list, function (s) { return s.right || null; }, function (v) { return v + ' 題'; });
  best('sharp', '神準', '答對率最高（至少作答 ' + MIN_RATE[period] + ' 題）', list,
    function (s) { return s.fAns >= MIN_RATE[period] ? Math.round(s.fRight / s.fAns * 100) : null; }, function (v) { return v + '%'; });
  if (unit) best('up', '進步最多', '答對率比' + unit + '進步最多', list,
    function (s) { const d = upOf_(s, prv[s.seat], period); return d > 0 ? d : null; }, function (v) { return '+' + v + ' 分'; });
  if (period !== 'day') best('busy', '最勤奮', '交卷天數最多', list, function (s) { return Object.keys(s.days).length; }, function (v) { return v + ' 天'; });
  best('streak', '連續達人', '目前連續每天交卷的天數', streaks, function (s) { return s.streak >= 2 ? s.streak : null; }, function (v) { return '連續 ' + v + ' 天'; });
  return out;
}

// 歷屆週冠王、月冠王（答對題數最多，同分並列），最新的在前面，各取最近 8 個
// 克漏字不算：從「成績」的答對題數扣掉同一人同一天克漏字答對的題數
function fame_(rows, today, clozeRows) {
  function champs(keyOf, labelOf, curKey) {
    const by = {};
    rows.forEach(function (r) {
      const k = keyOf(r.d), g = by[k] || (by[k] = {});
      const s = g[r.seat] || (g[r.seat] = { seat: r.seat, name: r.name, right: 0 });
      s.name = r.name; s.right += r.right;
    });
    (clozeRows || []).forEach(function (r) {
      const g = by[keyOf(r.d)], s = g && g[r.seat];
      if (s) s.right -= r.right;
    });
    return Object.keys(by).sort().reverse().slice(0, 8).map(function (k) {
      const xs = Object.keys(by[k]).map(function (x) { return by[k][x]; });
      const top = Math.max.apply(null, xs.map(function (s) { return s.right; }));
      return { key: k, label: labelOf(k), current: k === curKey, value: top + ' 題',
        who: xs.filter(function (s) { return s.right === top; }).sort(function (a, b) { return a.seat - b.seat; })
          .map(function (s) { return { seat: s.seat, given: givenName(s.name) }; }) };
    });
  }
  const md = function (d) { return parseInt(d.slice(5, 7), 10) + '/' + parseInt(d.slice(8), 10); };
  return {
    weeks: champs(weekStart_, function (k) { return md(k) + '–' + md(weekEnd_(k)); }, weekStart_(today)),
    months: champs(function (d) { return d.slice(0, 7); }, function (k) { return parseInt(k.slice(0, 4), 10) + ' 年 ' + parseInt(k.slice(5), 10) + ' 月'; }, today.slice(0, 7))
  };
}

// 接在最後一列後面；工作表列數不夠時先加列
function append_(sh, rows) {
  if (rows[0].length > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), rows[0].length - sh.getMaxColumns());
  const at = sh.getLastRow() + 1, need = at + rows.length - 1 - sh.getMaxRows();
  if (need > 0) sh.insertRowsAfter(sh.getMaxRows(), Math.max(need, 500));
  sh.getRange(at, 1, rows.length, rows[0].length).setValues(rows);
}

function detailSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(DETAIL_NAME);
  if (!sh) {
    sh = ss.insertSheet(DETAIL_NAME);
    sh.getRange(1, 1, 1, DETAIL_HEAD.length).setValues([DETAIL_HEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

// 只留名字、去掉姓氏（複姓去兩字）；英文或其他寫法照原樣
function givenName(n) {
  n = String(n || '').trim();
  // 31 號以後是老師／來賓帳號：名單上怎麼寫就怎麼顯示（不去掉姓）。30 號是學生（2026-12-28 學生發現只有他露出全名，這裡以前寫成 30）
  const ro = roster_();
  if (Object.keys(ro).some(function (k) { return isStaff_(+k) && ro[k] === n; })) return n;
  if (!/^[\u4e00-\u9fff]{3,5}$/.test(n)) return n;   // 兩個字的名字整個顯示
  const two = ['歐陽', '司馬', '諸葛', '上官', '張簡', '范姜', '端木', '皇甫', '司徒', '東方', '公孫', '令狐', '夏侯', '慕容', '尉遲', '長孫', '宇文', '軒轅', '單于', '呼延'];
  const cut = (n.length >= 4 || (n.length === 3 && two.indexOf(n.slice(0, 2)) >= 0)) ? 2 : 1;
  return n.slice(cut) || n;
}

function loadKeyMain_(fresh) {
  const cache = CacheService.getScriptCache();
  const parts = fresh ? null : cache.get('key_parts');
  if (parts) {
    const cached = cacheGetBig_(cache, 'key');
    if (cached) return JSON.parse(cached);
  }
  const text = UrlFetchApp.fetch(fresh_(KEY_URL)).getContentText();
  try { cachePutBig_(cache, 'key', text); } catch (e) {}
  return JSON.parse(text);
}

// CacheService 單筆上限 100KB，超過就「靜默」不存 —— 不會丟錯，只是下次 get 拿不到。
// answer-key-extra.json 已經 151KB，所以它的 cache.put 從來沒成功過，每次交卷都要重抓
// 151KB，任何一次抓取失敗就會讓那次成績算錯。這裡統一分段存。
function cachePutBig_(cache, name, text) {
  const size = 90000, obj = {};
  let n = 0;
  for (let i = 0; i < text.length; i += size) obj[name + '_' + (n++)] = text.slice(i, i + size);
  obj[name + '_parts'] = String(n);
  cache.putAll(obj, 21600);
}
function cacheGetBig_(cache, name) {
  const parts = cache.get(name + '_parts');
  if (!parts) return null;
  const n = parseInt(parts, 10), keys = [];
  for (let i = 0; i < n; i++) keys.push(name + '_' + i);
  const got = cache.getAll(keys);
  if (Object.keys(got).length !== n) return null;
  return keys.map(function (k) { return got[k]; }).join('');
}

// 答案檔抓不到時「絕對不能」當成空的繼續算分：講義題（題號 40000 起）現在有六千多題，
// 是學生看到的大多數，當成空的會讓滿分變成三十幾分。這裡直接丟錯，讓前端的補送佇列
// 留著這筆下次再送（qFlush 只有在伺服器有回應時才把它拿掉）。
function fetchKeyOrThrow_(cache, name, url) {
  let text = cacheGetBig_(cache, name);
  if (text) return text;
  try {
    text = UrlFetchApp.fetch(fresh_(url)).getContentText();
  } catch (e) {
    throw new Error('答案檔 ' + name + ' 抓不到，這次不算分（下次會自動重送）：' + e);
  }
  if (!text || text.charAt(0) !== '{') throw new Error('答案檔 ' + name + ' 內容不對，這次不算分（下次會自動重送）');
  // 存快取失敗絕對不能影響判分 —— 2026/12/10 就是這樣炸的：答案檔長到超過 100KB，
  // cache.put 丟錯，而那個 put 被包在 fetch 的 try 裡面，catch 就把抓到的好答案檔
  // 換成了 '{}'，於是六千多題講義題整天判不出分。資料已經在手上了，存不進快取最多
  // 只是下次要再抓一次。
  try { cachePutBig_(cache, name, text); } catch (e) {}
  return text;
}

// 講義題（一字多義／片語／會考文法）的答案另放 answer-key-extra.json（題號 40000 起），不跟克漏字的答案檔互相干擾
const KEY_EXTRA_URL = 'https://nian-zu.github.io/904ENGVOC/answer-key-extra.json';
const KEY_JT_URL = 'https://nian-zu.github.io/904ENGVOC/answer-key-jt.json';
// 課本 翰林 iEnglish 三年級 L3–L4（題號 60000 起）
const KEY_TB_URL = 'https://nian-zu.github.io/904ENGVOC/answer-key-tb.json';
function loadKey_(fresh) {
  const key = loadKeyMain_(fresh);
  const cache = CacheService.getScriptCache();
  if (fresh) cache.remove('key_extra_parts');
  const text = fetchKeyOrThrow_(cache, 'key_extra', KEY_EXTRA_URL);
  const ex = JSON.parse(text);
  Object.keys(ex).forEach(function (id) { key[parseInt(id, 10)] = ex[id]; });
  // 寂天 Reading Success 3（題號 50000 起）
  if (fresh) cache.remove('key_jt_parts');
  const jt = fetchKeyOrThrow_(cache, 'key_jt', KEY_JT_URL);
  const jx = JSON.parse(jt);
  Object.keys(jx).forEach(function (id) { key[parseInt(id, 10)] = jx[id]; });
  if (fresh) cache.remove('key_tb_parts');
  const tb = fetchKeyOrThrow_(cache, 'key_tb', KEY_TB_URL);
  const tx = JSON.parse(tb);
  Object.keys(tx).forEach(function (id) { key[parseInt(id, 10)] = tx[id]; });
  return key;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ===== 收集徽章：從「成績」和「作答明細」即時計算，不另外存檔 =====
const BADGE_DEFS = [
  { id: 'full', icon: '🎯', name: '滿分出擊', desc: '單次測驗 10 題以上全對' },
  { id: 'streak3', icon: '🔥', name: '連續 3 天', desc: '連續 3 天交卷' },
  { id: 'streak7', icon: '🔥', name: '連續 7 天', desc: '連續 7 天交卷' },
  { id: 'streak14', icon: '🌋', name: '連續 14 天', desc: '連續 14 天交卷' },
  { id: 'streak30', icon: '🏔️', name: '連續 30 天', desc: '連續 30 天交卷' },
  { id: 'q100', icon: '💪', name: '百題新手', desc: '累積作答 100 題' },
  { id: 'q500', icon: '🦾', name: '五百題好手', desc: '累積作答 500 題' },
  { id: 'q1000', icon: '🧠', name: '千題大師', desc: '累積作答 1000 題' },
  { id: 'early', icon: '🌅', name: '早鳥', desc: '早上 4 點到 7 點之間交卷' },
  { id: 'redo10', icon: '♻️', name: '錯題獵人', desc: '完成錯題重做 10 次' },
  { id: 'improve', icon: '📈', name: '進步之星', desc: '某一週比前一週答對率高 10 分以上，或錯誤率少 4 成（兩週各作答 20 題）' },
  { id: 'cloze85', icon: '📖', name: '克漏字高手', desc: '克漏字作答 50 題以上，答對率 85% 以上' },
  { id: 'allkind', icon: '🎨', name: '全能選手', desc: '四種題型各作答 30 題以上' },
  { id: 'week', icon: '🏆', name: '週冠王', desc: '拿下一次完整一週的答對數冠軍' },
  { id: 'month', icon: '👑', name: '月冠王', desc: '拿下一次完整一個月的答對數冠軍' },
  { id: 'streak60', icon: '🌠', name: '連續 60 天', desc: '連續 60 天交卷' },
  { id: 'streak100', icon: '💯', name: '百日不斷', desc: '連續 100 天交卷' },
  { id: 'days30', icon: '📅', name: '三十天勤學', desc: '累積 30 天有交卷（不用連續）' },
  { id: 'days100', icon: '🗓️', name: '一百天勤學', desc: '累積 100 天有交卷（不用連續）' },
  { id: 'q2000', icon: '🚀', name: '兩千題達人', desc: '累積作答 2000 題' },
  { id: 'q5000', icon: '🌌', name: '五千題傳說', desc: '累積作答 5000 題' },
  { id: 'full5', icon: '🎳', name: '滿分連發', desc: '5 次不同的測驗 10 題以上全對' },
  { id: 'full20', icon: '🏹', name: '神射手', desc: '20 次不同的測驗 10 題以上全對' },
  { id: 'acc90', icon: '🔍', name: '精準之眼', desc: '累積作答 300 題以上，總答對率 90% 以上' },
  { id: 'marathon', icon: '🏃', name: '單字馬拉松', desc: '單次測驗作答 50 題以上' },
  { id: 'day100', icon: '⚡', name: '爆發日', desc: '一天之內作答 100 題以上' },
  { id: 'redo50', icon: '🔁', name: '錯題剋星', desc: '完成錯題重做 50 次' },
  { id: 'fix20', icon: '🩹', name: '訂正新手', desc: '錯題重做累積答對 20 題' },
  { id: 'fix50', icon: '🔧', name: '訂正達人', desc: '錯題重做累積答對 50 題' },
  { id: 'fix100', icon: '🛠️', name: '訂正職人', desc: '錯題重做累積答對 100 題' },
  { id: 'fix300', icon: '🏗️', name: '訂正大師', desc: '錯題重做累積答對 300 題' },
  { id: 'first', icon: '🥇', name: '搶頭香', desc: '某一天全班第一個交卷' },
  { id: 'first10', icon: '🐓', name: '頭香常客', desc: '10 天是全班第一個交卷' },
  { id: 'weekend', icon: '🛋️', name: '週末也努力', desc: '8 個不同的週六、週日有交卷' },
  { id: 'comeback', icon: '🔙', name: '王者回歸', desc: '休息 7 天以上之後又回來交卷' },
  { id: 'word300', icon: '🔤', name: '單字王', desc: '單字題答對 300 題' },
  { id: 'verb200', icon: '🔧', name: '動詞達人', desc: '動詞變化答對 200 題' },
  { id: 'prep200', icon: '🧭', name: '介系詞達人', desc: '介系詞答對 200 題' },
  { id: 'cloze200', icon: '📚', name: '閱讀小書蟲', desc: '克漏字答對 200 題' },
  { id: 'sense100', icon: '🪞', name: '一字多義通', desc: '一字多義答對 100 題' },
  { id: 'phrase100', icon: '🧩', name: '片語通', desc: '片語答對 100 題' },
  { id: 'cap80', icon: '📝', name: '會考文法通', desc: '會考文法答對 80 題' },
  { id: 'jt100', icon: '📘', name: '寂天新手', desc: '寂天 Reading Success 3 答對 100 題' },
  { id: 'jt500', icon: '📗', name: '寂天達人', desc: '寂天 Reading Success 3 答對 500 題' },
  { id: 'quest1', icon: '✅', name: '挑戰達成', desc: '某一天完成全部 3 項每日挑戰' },
  { id: 'quest7', icon: '🎖️', name: '挑戰常勝軍', desc: '累積 7 天完成全部每日挑戰' },
  { id: 'quest30', icon: '🏆', name: '挑戰傳奇', desc: '累積 30 天完成全部每日挑戰' },
  { id: 'surv20', icon: '🛡️', name: '生存者', desc: '生存挑戰撐到 20 題' },
  { id: 'surv50', icon: '⚔️', name: '不倒戰士', desc: '生存挑戰撐到 50 題' },
  { id: 'surv100', icon: '🐲', name: '生存傳說', desc: '生存挑戰撐到 100 題' },
  { id: 'goal1', icon: '🤝', name: '團隊合作', desc: '全班達成一次週目標（那週自己作答 50 題以上）' },
  { id: 'goal4', icon: '🏫', name: '班級支柱', desc: '全班達成 4 次週目標，每次都有出力' },
  // ---- 進階／長期目標 ----
  { id: 'q10000', icon: '🌠', name: '萬題宗師', desc: '累積作答 10000 題' },
  { id: 'streak150', icon: '🌋', name: '一百五十天不斷', desc: '連續 150 天交卷' },
  { id: 'days150', icon: '📆', name: '一百五十天勤學', desc: '累積 150 天有交卷（不用連續）' },
  { id: 'early20', icon: '🌄', name: '晨型人', desc: '20 個不同的早上（4–7 點）交卷' },
  { id: 'week7', icon: '🗓️', name: '全勤週', desc: '某一週星期一到星期日每天都交卷' },
  { id: 'speed', icon: '⚡', name: '閃電手', desc: '一次 20 題以上全對，平均每題 6 秒內' },
  { id: 'full50', icon: '💎', name: '滿分機器', desc: '50 次不同的測驗 10 題以上全對' },
  { id: 'first30', icon: '🦚', name: '頭香之王', desc: '30 天是全班第一個交卷' },
  { id: 'cover50', icon: '🗺️', name: '探索者', desc: '練過單字書 50 個不同的天數（Day）' },
  { id: 'cover100', icon: '🧭', name: '冒險家', desc: '練過單字書 100 個不同的天數' },
  { id: 'cover183', icon: '🌏', name: '全書制霸', desc: '183 天的單字書每一天都練過' },
  { id: 'jtcover25', icon: '📒', name: '寂天半本', desc: '練過寂天 25 個不同的單元' },
  { id: 'jtcover50', icon: '📚', name: '寂天全制霸', desc: '寂天 50 個單元每一個都練過' },
  { id: 'word1000', icon: '🔠', name: '單字大師', desc: '單字題答對 1000 題' },
  { id: 'verb600', icon: '🛠️', name: '動詞大師', desc: '動詞變化答對 600 題' },
  { id: 'prep600', icon: '🗝️', name: '介系詞大師', desc: '介系詞答對 600 題' },
  { id: 'cloze500', icon: '📖', name: '閱讀大師', desc: '克漏字答對 500 題' },
  { id: 'sense300', icon: '🔮', name: '一字多義大師', desc: '一字多義答對 300 題' },
  { id: 'phrase300', icon: '🧠', name: '片語大師', desc: '片語答對 300 題' },
  { id: 'cap200', icon: '🎓', name: '會考文法大師', desc: '會考文法答對 200 題' },
  { id: 'jt1500', icon: '📕', name: '寂天大師', desc: '寂天答對 1500 題' },
  { id: 'surv150', icon: '☄️', name: '生存之神', desc: '生存挑戰撐到 150 題' },
  { id: 'quest60', icon: '🏅', name: '挑戰狂人', desc: '累積 60 天完成全部每日挑戰' },
  { id: 'quest100', icon: '👑', name: '挑戰之王', desc: '累積 100 天完成全部每日挑戰' },
  { id: 'goal10', icon: '🏟️', name: '班級英雄', desc: '全班達成 10 次週目標，每次都有出力' },
  { id: 'shop5', icon: '🛍️', name: '購物達人', desc: '在商店買 5 件商品' },
  { id: 'shop15', icon: '🧳', name: '收藏家', desc: '在商店買 15 件商品' },
  // ---- 班級對抗 ----
  { id: 'win1', icon: '🚩', name: '班級對抗勝利', desc: '自己的班贏得一次週對抗（那週自己作答 50 題以上）' },
  { id: 'win4', icon: '🏆', name: '常勝之班', desc: '幫自己的班贏得 4 次週對抗' },
  { id: 'win10', icon: '🏯', name: '王者之班', desc: '幫自己的班贏得 10 次週對抗' },
  { id: 'mvp1', icon: '🌟', name: '班級 MVP', desc: '某一週答對題數是全班第一' },
  { id: 'mvp4', icon: '💫', name: 'MVP 常客', desc: '當 4 次班級 MVP' },
  { id: 'gift1', icon: '🎁', name: '送禮新手', desc: '送出第一份禮物' },
  { id: 'gift10', icon: '💝', name: '慷慨大方', desc: '送出 10 份禮物' },
  { id: 'friends5', icon: '🤗', name: '好人緣', desc: '收到 5 位不同同學的禮物' },
  { id: 'duel1', icon: '🤺', name: '初次對戰', desc: '完成第一場單字對戰' },
  { id: 'duelwin10', icon: '🥊', name: '對戰常勝', desc: '單字對戰贏 10 場' },
  { id: 'duel30', icon: '🏟️', name: '對戰老手', desc: '完成 30 場單字對戰' },
  { id: 'pet5', icon: '🐾', name: '寵物達人', desc: '把一隻寵物養到 Lv.5' },
  { id: 'pet10', icon: '🐲', name: '神寵飼主', desc: '把一隻寵物養到 Lv.10' },
  { id: 'pet20', icon: '🌌', name: '星靈飼主', desc: '把一隻寵物養到 Lv.20' },
  { id: 'pet30', icon: '🌈', name: '守護神飼主', desc: '把一隻寵物養到 Lv.30' },
  { id: 'feed1', icon: '🥕', name: '聖獸保母', desc: '第一次餵班級聖獸' },
  { id: 'feed20', icon: '🍱', name: '聖獸管家', desc: '有 20 天餵過班級聖獸' },
  { id: 'feed60', icon: '🍖', name: '聖獸大廚', desc: '有 60 天餵過班級聖獸' },
  { id: 'strike1', icon: '🏹', name: '初次出擊', desc: '第一次帶班級聖獸出擊' },
  { id: 'strike20', icon: '🛡️', name: '守護戰士', desc: '帶班級聖獸出擊 20 次' },
  // ---- 12/26 加的：給這幾天的新玩法。門檻寫死，不要跟著 BOSS 隻數走，不然以後加了新 BOSS，拿到的人會被收回 ----
  { id: 'boss1', icon: '🗡️', name: '初次討伐', desc: '第一次打倒 BOSS' },
  { id: 'boss5', icon: '👹', name: 'BOSS 獵人', desc: '打倒 5 隻不同的 BOSS' },
  { id: 'boss10', icon: '🔱', name: 'BOSS 剋星', desc: '打倒 10 隻不同的 BOSS' },
  { id: 'boss15', icon: '☠️', name: '魔王終結者', desc: '打倒 15 隻不同的 BOSS' },
  { id: 'myth1', icon: '🌠', name: '踏進星界', desc: '打倒隕星巨龍或時空之王' },
  { id: 'hard6', icon: '🪐', name: '六星連珠', desc: '深海歌姬、疾風劍聖、日月雙子、獅身人面獸、隕星巨龍、時空之王全部打倒' },
  { id: 'hard3s', icon: '💫', name: '無瑕', desc: '用三顆星打倒上面那六隻的其中一隻' },
  { id: 'story1', icon: '📖', name: '翻開故事', desc: '走完故事《消失的字》第一章' },
  { id: 'story5', icon: '🖋️', name: '把字找回來', desc: '走完故事《消失的字》全部五章' },
  { id: 'tour7', icon: '🚂', name: '出發了', desc: '寒假環島走了 7 站' },
  { id: 'tour21', icon: '🗺️', name: '環島一圈', desc: '寒假環島 21 站全部走完' },
  { id: 'story8', icon: '🐚', name: '把聲音帶回來', desc: '走完故事第二部《沒有聲音的早晨》' },
  { id: 'story6', icon: '🎭', name: '故事裡的對手', desc: '剪刀蟹、眨眼貓頭鷹、亂序指揮家、鏡子魔女、墨漬糊糊、無字王全部打倒' },
  { id: 'myst1', icon: '🔍', name: '初次破案', desc: '在劇本殺・謎案館破一個案子' },
  { id: 'myst3', icon: '🗂️', name: '破案高手', desc: '在謎案館破三個案子' },
  { id: 'myst5', icon: '🏛️', name: '謎案館長', desc: '在謎案館破五個案子' },
  { id: 'myst3s', icon: '🎯', name: '一針見血', desc: '在謎案館用三顆星破三個案子' },
  { id: 'mroom1', icon: '🎭', name: '入戲', desc: '跟同學連線玩完一場劇本殺' },
  { id: 'mroom3', icon: '🎬', name: '演什麼像什麼', desc: '跟同學連線玩完三個不同的案子' },
  { id: 'mod1', icon: '💔', name: '自己加難度', desc: '拿到第一枚挑戰獎章（打倒過的 BOSS，加條件再打贏一次）' },
  { id: 'mod15', icon: '⛓️', name: '條件獵人', desc: '拿到 15 枚挑戰獎章' },
  { id: 'mod40', icon: '🌋', name: '沒有什麼難得倒', desc: '拿到 40 枚挑戰獎章' },
  { id: 'bossw20', icon: '⚒️', name: '身經百戰', desc: '一共打贏 BOSS 20 次' },
  { id: 'boss3s', icon: '✨', name: '毫髮無傷', desc: '用三顆星打倒 5 隻不同的 BOSS' },
  { id: 'team1', icon: '🤜', name: '團結力量大', desc: '和隊友打倒一隻三人團 BOSS' },
  { id: 'team5', icon: '🛶', name: '老班底', desc: '三人團打贏 5 次' },
  { id: 'raid3', icon: '🐙', name: '三王討伐', desc: '三隻三人團 BOSS 都打倒過' },
  { id: 'teamjob', icon: '🎭', name: '什麼都能演', desc: '前鋒、射手、軍師三個位置都打贏過' },
  { id: 'cross', icon: '🌉', name: '跨班好隊友', desc: '和別班的同學一起打贏三人團' },
  { id: 'tower5', icon: '🧱', name: '爬塔新手', desc: '試煉之塔爬到第 5 層' },
  { id: 'tower10', icon: '🧗', name: '攀登者', desc: '試煉之塔爬到第 10 層' },
  { id: 'tower20', icon: '🌤️', name: '雲端之上', desc: '試煉之塔爬到第 20 層' },
  { id: 'tower30', icon: '🗼', name: '登頂', desc: '爬到試煉之塔的塔頂（30 層）' },
  { id: 'towerw4', icon: '⛰️', name: '每週都爬', desc: '有 4 個星期，試煉之塔都爬到第 10 層' },
  { id: 'mini5', icon: '🕹️', name: '小遊戲通', desc: '每日一關的 5 種玩法都過關' },
  { id: 'mini15', icon: '🎮', name: '小遊戲王', desc: '每日一關的 5 種玩法都拿到三顆星' },
  { id: 'miniw4', icon: '📮', name: '集章達人', desc: '有 4 個星期，每日一關集滿 4 個印章' },
  { id: 'land500', icon: '👣', name: '踏出腳步', desc: '走過 500 題不同的題目' },
  { id: 'land2000', icon: '🪧', name: '開路先鋒', desc: '走過 2000 題不同的題目' },
  { id: 'land5000', icon: '🏕️', name: '大探險家', desc: '走過 5000 題不同的題目' },
  { id: 'hex30', icon: '🔷', name: '六邊形戰士', desc: '角色的六種能力都到 30' },
  { id: 'hex50', icon: '🔯', name: '沒有弱點', desc: '角色的六種能力都到 50' },
  { id: 'peak75', icon: '⭐', name: '登峰造極', desc: '力量、敏捷、智慧、魔力其中一種到 75' },
  { id: 'pledge1', icon: '✊', name: '說到做到', desc: '「押自己」做到 1 次' },
  { id: 'pledge5', icon: '📜', name: '言出必行', desc: '「押自己」做到 5 次' },
  { id: 'turn1', icon: '🔄', name: '逆轉勝', desc: '同一個範圍先考不到 60 分，後來考到 100 分（10 題以上）' },
  { id: 'turn5', icon: '🌪️', name: '逆轉大師', desc: '有 5 個不同的範圍逆轉勝' },
  { id: 'pal1', icon: '🎀', name: '聖獸造型師', desc: '送班級聖獸一件裝飾或一隻夥伴' },
  { id: 'pal5', icon: '🎪', name: '聖獸贊助人', desc: '送班級聖獸 5 件裝飾或夥伴' },
  { id: 'hi10', icon: '👋', name: '到處打招呼', desc: '跟 10 位不同的同學打過招呼' },
  { id: 'pets3', icon: '🐣', name: '熱鬧的家', desc: '有 3 隻寵物都養到 Lv.5' },
  { id: 'bug1', icon: '🐞', name: '抓蟲高手', desc: '回報的題目查證後真的有錯' },
  { id: 'ask1', icon: '✍️', name: '小小出題者', desc: '自己出的題目被採用' },
  { id: 'squad1', icon: '🏆', name: '聯賽冠軍', desc: '和隊友拿下一次小隊聯賽冠軍' },
  { id: 'squad4', icon: '🧩', name: '可靠的隊友', desc: '有 4 個星期幫小隊加過分' },
  { id: 'resc30', icon: '🛟', name: '救援隊員', desc: '幫隊友救援 30 個字' },
  { id: 'chain10', icon: '🔗', name: '接龍好手', desc: '單字接龍接過 10 個字' },
  { id: 'chain60', icon: '⛓️', name: '接龍達人', desc: '單字接龍接過 60 個字' },
  { id: 'arena3', icon: '🏟️', name: '擂台主', desc: '擺的擂台有 3 個人來挑戰' },
  { id: 'arena8', icon: '🛡️', name: '人氣擂主', desc: '同一座擂台有 8 個人來挑戰' },
  { id: 'dojo10', icon: '🥋', name: '踢館高手', desc: '一次過關 10 座擂台' },
  { id: 'case1', icon: '🔍', name: '小偵探', desc: '第一次抓對本週案件的犯人' },
  { id: 'case5', icon: '🕵️', name: '名偵探', desc: '抓對 5 次本週案件的犯人' },
  { id: 'clue15', icon: '📌', name: '線索提供者', desc: '在班級線索牆貼過 15 條線索' },
  { id: 'mem20', icon: '💎', name: '記得牢', desc: '回憶盒有 20 個字記牢了（隔一個月還答對）' },
  { id: 'mem200', icon: '🧠', name: '過目不忘', desc: '回憶盒有 200 個字記牢了' },
  // sec：還沒拿到的時候，網頁只顯示提示（hint）
  { id: 's100', icon: '🎲', name: '剛剛好', desc: '某一天不多不少，剛好作答 100 題', sec: 1, hint: '不多也不少' },
  { id: 'shat', icon: '🎩', name: '帽子戲法', desc: '同一天有 3 次測驗全對（10 題以上）', sec: 1, hint: '好事成三，而且要在同一天' },
  { id: 'smix', icon: '🍲', name: '大雜燴', desc: '有 5 天，一天就練了 8 種題型', sec: 1, hint: '每一種題型都來一點，而且不只一天' },
  { id: 'salmost', icon: '🤏', name: '差一點點', desc: '有 15 次考 20 題以上，只錯 1 題', sec: 1, hint: '可惜！就差那麼一點，而且好多次' },
  { id: 'snew', icon: '🎆', name: '新年第一題', desc: '元旦當天有交卷', sec: 1, hint: '一年只有一次機會' }
];
// 徽章分類與等級（1 銅、2 銀、3 金、4 鑽石）：同一系列越後面越難
const BADGE_SERIES = [
  ['堅持', '🔥', [['streak3', 'streak7', 'streak14', 'streak30', 'streak60', 'streak100', 'streak150'], ['days30', 'days100', 'days150'], ['weekend', 'week7'], ['comeback']]],
  ['題量', '📈', [['q100', 'q500', 'q1000', 'q2000', 'q5000', 'q10000'], ['marathon', 'day100']]],
  ['精準', '🎯', [['full', 'full5', 'full20', 'full50'], ['acc90', 'speed'], ['improve']]],
  ['好習慣', '🌅', [['early', 'early20'], ['first', 'first10', 'first30'], ['redo10', 'redo50'], ['fix20', 'fix50', 'fix100', 'fix300']]],
  ['題型大師', '🧩', [['word300', 'word1000'], ['verb200', 'verb600'], ['prep200', 'prep600'], ['cloze85', 'cloze200', 'cloze500'], ['sense100', 'sense300'], ['phrase100', 'phrase300'], ['cap80', 'cap200'], ['allkind']]],
  ['寂天', '📘', [['jt100', 'jt500', 'jt1500'], ['jtcover25', 'jtcover50']]],
  ['探索', '🗺️', [['cover50', 'cover100', 'cover183'], ['land500', 'land2000', 'land5000'], ['mem20', 'mem200']]],
  ['BOSS 與冒險', '👹', [['boss1', 'boss5', 'boss10', 'boss15'], ['bossw20'], ['boss3s'], ['myth1'], ['hard6'], ['hard3s'], ['story1', 'story5', 'story8'], ['story6'], ['myst1', 'myst3', 'myst5'], ['myst3s'], ['mroom1', 'mroom3'], ['tour7', 'tour21'], ['mod1', 'mod15', 'mod40'], ['team1', 'team5'], ['raid3'], ['teamjob'], ['cross'], ['squad1'], ['squad4'], ['resc30'], ['tower5', 'tower10', 'tower20', 'tower30'], ['towerw4'], ['mini5', 'mini15'], ['miniw4']]],
  ['角色', '🦸', [['hex30', 'hex50'], ['peak75'], ['pledge1', 'pledge5'], ['turn1', 'turn5']]],
  ['挑戰', '💀', [['quest1', 'quest7', 'quest30', 'quest60', 'quest100'], ['surv20', 'surv50', 'surv100', 'surv150']]],
  ['班級', '⚔️', [['goal1', 'goal4', 'goal10'], ['win1', 'win4', 'win10'], ['mvp1', 'mvp4'], ['week', 'month'], ['feed1', 'feed20', 'feed60'], ['strike1', 'strike20'], ['pal1', 'pal5']]],
  ['收藏', '🛍️', [['shop5', 'shop15']]],
  ['友誼', '🎁', [['gift1', 'gift10'], ['friends5'], ['hi10'], ['chain10', 'chain60'], ['arena3', 'arena8'], ['dojo10'], ['case1', 'case5'], ['clue15'], ['bug1'], ['ask1']]],
  ['對戰與寵物', '🤺', [['duel1', 'duel30'], ['duelwin10'], ['pet5', 'pet10', 'pet20', 'pet30'], ['pets3']]],
  ['秘密', '🔮', [['s100'], ['shat'], ['smix'], ['salmost'], ['snew']]]
];
(function () {
  const meta = {};
  let ORD = 0;
  BADGE_SERIES.forEach(function (g) {
    g[2].forEach(function (ser) {
      ser.forEach(function (id, i) {
        const top = Math.min(4, ser.length + 1), t = ser.length === 1 ? 2 : 1 + Math.round(i * (top - 1) / (ser.length - 1));
        meta[id] = { cat: g[0], tier: t, ord: ++ORD };
      });
    });
  });
  meta.boss15.tier = meta.tower30.tier = meta.hard6.tier = 4; meta.myth1.tier = meta.hard3s.tier = 3; meta.hex50.tier = meta.raid3.tier = meta.towerw4.tier = meta.peak75.tier = 3;
  meta.pet10.tier = 3;   // 系列變長了，已經拿到的人不要從金牌變銀牌
  BADGE_DEFS.forEach(function (d) { Object.assign(d, meta[d.id] || { cat: '其他', tier: 2 }); });
})();
const BADGE_CATS = BADGE_SERIES.map(function (g) { return { name: g[0], icon: g[1] }; });


// 「作答明細」各題型統計（不含錯題重做）
function detailStats_() {
  const out = {};
  digestRows_().forEach(function (r) {
    if (r.redo) return;
    const s = out[r.seat] = out[r.seat] || {};
    const o = s[r.kind] = s[r.kind] || { ans: 0, right: 0 };
    o.ans += r.answered; o.right += r.right;
  });
  return out;
}

// 已結束的每週／每月答對數冠軍（不含克漏字、不含進行中的那一期）
function champsAll_(rows, clozeRows, today, keyOf) {
  const by = {};
  rows.forEach(function (r) { const g = by[keyOf(r.d)] = by[keyOf(r.d)] || {}; const s = g[r.seat] = g[r.seat] || { right: 0 }; s.right += r.right; });
  (clozeRows || []).forEach(function (r) { const g = by[keyOf(r.d)], s = g && g[r.seat]; if (s) s.right -= r.right; });
  const curKey = keyOf(today), out = {};
  Object.keys(by).forEach(function (k) {
    if (k === curKey) return;
    const g = by[k];
    let top = 0;
    Object.keys(g).forEach(function (seat) { if (g[seat].right > top) top = g[seat].right; });
    if (top <= 0) return;
    Object.keys(g).forEach(function (seat) { if (g[seat].right === top) out[seat] = 1; });
  });
  return out;
}

// 歷史上任何一個「完整週」答對率比前一週高 10 分以上（兩週各作答 20 題，不含錯題重做）
function improveEver_(rows, today) {
  const byWeek = {};
  rows.forEach(function (r) {
    if (r.redo || timed_(r.range)) return;
    const w = weekStart_(r.d);
    const s = byWeek[r.seat] = byWeek[r.seat] || {};
    const o = s[w] = s[w] || { fa: 0, fr: 0 };
    o.fa += r.answered; o.fr += r.right;
  });
  const curW = weekStart_(today), out = {};
  Object.keys(byWeek).forEach(function (seat) {
    const s = byWeek[seat];
    Object.keys(s).forEach(function (w) {
      if (w === curW) return;
      const a = s[w], b = s[prevWeek_(w)];
      if (!(a && b && a.fa >= 20 && b.fa >= 20)) return;
      // 兩種算法取其一就算進步：
      // 1) 答對率比前一週高 10 個百分點
      // 2) 錯誤率比前一週少 4 成
      // 為什麼要有第 2 條：百分點的進步幅度被自己原本的答對率鎖死 ——
      // 長期穩在 92% 的人最多只能進步 8 分（衝到 100%），**數學上永遠拿不到 10 分**，
      // 除非先考壞一次再爬回來。2026-12 就有學生反映這件事：他長期 92%，
      // 掉到 80% 之後爬回 89%，進步 9 分，差 1 分拿不到，而班上拿到的 8 個人
      // 全是從低基期跳上來的。那樣這個徽章獎勵的是波動，不是進步。
      // 錯誤率降幅在任何基期都走得通：8% 的錯誤率降到 4.8% 和 20% 降到 12% 一樣是少 4 成。
      const ra = Math.round(a.fr / a.fa * 100), rb = Math.round(b.fr / b.fa * 100);
      const ea = 1 - a.fr / a.fa, eb = 1 - b.fr / b.fa;
      if (ra - rb >= 10 || (eb > 0 && (eb - ea) / eb >= 0.40)) out[seat] = 1;
    });
  });
  return out;
}

// 新玩法的徽章要的數字：{座號: {…}}。每張表各讀一次，壞一張不影響別的
function newPlay_() {
  const o = {}, T = function (s) { return o[s] = o[s] || { b: {}, b3: {}, bw: 0, tr: 0, tw: 0, twk: {}, mi: {}, mwk: {}, team: 0, raid: {}, job: {}, cross: 0, land: 0, pal: 0, hi: {}, bug: 0, ask: 0, pl: 0, sq: 0, sqw: 0, rs: 0, ch: 0, ah: 0, aw: 0, cs: 0, ct: 0, mem: 0, md: 0, st: 0, my: 0, my3: 0, mr: 0 }; };
  const safe = function (f) { try { f(); } catch (e) {} };
  safe(function () {
    const real = {}; BOSSES.forEach(function (b) { real[b.id] = 1; });
    bossRows_().forEach(function (r) {
      if (!r.seat) return;
      const x = T(r.seat), g = miniId_(r);
      if (r.md) x.md += r.md.length;
      else if (r.boss.indexOf('myst:') === 0) { x.my++; if (r.star >= 3) x.my3++; }   // 一案只會有一列
      else if (r.boss.indexOf('mroom:') === 0) x.mr++;   // 一案只會有一列
      else if (r.boss.indexOf('tour:') === 0) x.tr = Math.max(x.tr, parseInt(r.boss.slice(5), 10) || 0);
      else if (r.boss.indexOf('story:') === 0) x.st = Math.max(x.st, parseInt(r.boss.slice(6), 10) || 0);
      else if (r.boss === 'tower') { x.tw = Math.max(x.tw, r.star); if (r.star >= 10) x.twk[weekStart_(r.day)] = 1; }
      else if (g) { x.mi[g] = Math.max(x.mi[g] || 0, r.star); if (r.star) { const w = weekStart_(r.day); (x.mwk[w] = x.mwk[w] || {})[g] = 1; } }
      else if (r.win && real[r.boss]) { x.bw++; x.b[r.boss] = 1; if (r.star >= 3) x.b3[r.boss] = 1; }
    });
  });
  safe(function () {
    teamRows_().forEach(function (t) {
      if (t.st !== TEAM_WON) return;
      const ss = teamSeats_(t);
      ss.forEach(function (s) { const x = T(s); x.team++; x.raid[t.B.id] = 1; x.job[teamJob_(t, s)] = 1; if (ss.some(function (k) { return classOf_(k) !== classOf_(s) && !isStaff_(k); })) x.cross++; });
    });
  });
  safe(function () {
    const sh = ss_().getSheetByName(SEEN_NAME);
    if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().forEach(function (r) {
      if (r[0]) T(r[0]).land = Object.keys(seenUnpack_(r.slice(1).map(function (x) { return String(x).slice(1); }).join(''))).length;
    });
  });
  safe(function () {
    const sh = ss_().getSheetByName(BOX_NAME);
    if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().forEach(function (r) { if (r[0]) T(r[0]).mem = (r.slice(1).map(function (x) { return String(x).slice(1); }).join('').match(/=5/g) || []).length; });
  });
  safe(function () { ledger_().forEach(function (x) { if (x.item === '聖獸裝飾') T(x.seat).pal++; }); });
  safe(function () { const P = pledges_(); Object.keys(P).forEach(function (s) { T(s).pl = P[s].filter(function (p) { return p.st === 'won'; }).length; }); });
  safe(function () { ledger_().forEach(function (x) { if (x.item === '小隊聯賽') { const t = T(x.seat); t.sq++; if (/\|1$/.test(x.ref)) t.sqw++; } }); });
  safe(function () { rscRows_().forEach(function (x) { T(x.by).rs++; }); });
  safe(function () { const G = togTotals_(); Object.keys(G).forEach(function (s) { const t = T(s); t.ch = G[s].ch; t.ah = G[s].host; t.aw = G[s].win1; }); });
  safe(function () { const G = caseTotals_(); Object.keys(G).forEach(function (s) { const t = T(s); t.cs = G[s].n; t.ct = G[s].tip; }); });
  safe(function () { asks_().forEach(function (a) { if (a.st === '採用') T(a.seat).ask++; }); });
  safe(function () {
    const sh = ss_().getSheetByName(HI_NAME), n = sh ? sh.getLastRow() - 1 : 0;
    if (n > 0) sh.getRange(2, 2, n, 2).getValues().forEach(function (r) { if (r[0]) T(r[0]).hi[r[1]] = 1; });
  });
  safe(function () {   // 題目回報：老師或 Claude 在「處理狀態」寫「已修正」的才算
    const sh = ss_().getSheetByName(REP_NAME), n = sh ? sh.getLastRow() - 1 : 0;
    if (n > 0) sh.getRange(2, 2, n, 14).getValues().forEach(function (r) { if (r[0] && String(r[13]).indexOf('已修正') >= 0) T(r[0]).bug++; });
  });
  return o;
}
function badges_() {
  const tz = 'Asia/Taipei', today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const vals = gradeValues_(), per = {}, first = {};
  if (vals.length) {
    vals.forEach(function (r) { // 用到 A:K
      const seat = parseInt(r[2], 10);
      if (!seat || seat === TEST_SEAT) return;
      const p = per[seat] = per[seat] || { days: {}, early: false, earlyD: {}, full: false, fullN: 0, ans: 0, right: 0, redoN: 0, dayAns: {}, big: false, speed: false, dayFull: {}, near: 0, low: {}, turn: {} };
      const d = r[1] instanceof Date ? fmt_(r[1], 'yyyy-MM-dd') : String(r[1]).replace(/\//g, '-');
      if (invMatch_(seat, r[4], d)) return;
      p.days[d] = 1;
      const answered = Number(r[7]) || 0, right = Number(r[8]) || 0;
      if (String(r[4]).indexOf('錯題重做') >= 0) { p.redoN++; p.fixN = (p.fixN || 0) + (Number(r[8]) || 0); }
      else {
        p.ans += answered; p.right += right;
        if (answered >= 10 && right === answered) { p.full = true; p.fullN++; }
        if (answered >= 20 && right === answered && (Number(r[10]) || 999) > 0 && Number(r[10]) <= answered * 6) p.speed = true;
        if (answered >= 50) p.big = true;
        if (answered >= 10 && right === answered) p.dayFull[d] = (p.dayFull[d] || 0) + 1;
        if (answered >= 20 && right === answered - 1) p.near++;
        if (answered >= 10 && String(r[4]).indexOf('生存') < 0) { const at = String(r[4]); if (right === answered) { if (p.low[at]) p.turn[at] = 1; } else if (right / answered < .6) p.low[at] = 1; }
        p.dayAns[d] = (p.dayAns[d] || 0) + answered;
      }
      const ts = r[0] instanceof Date ? r[0].getTime() : Date.parse(String(r[0]).replace(/\//g, '-').replace(' ', 'T'));
      if (isFinite(ts) && (!first[d] || ts < first[d].ts)) first[d] = { ts: ts, seat: seat };
      let hh = -1;
      if (r[0] instanceof Date) hh = Number(fmt_(r[0], 'HH'));
      else { const m = String(r[0]).match(/(\d{1,2}):\d{2}/); if (m) hh = Number(m[1]); }
      if (hh >= 4 && hh < 7) { p.early = true; p.earlyD[d] = 1; }
    });
  }
  const rows = readRows_(), cloze = readDetail_('克漏字').concat(readDetail_('寂天'), readDetail_('課本'));   // 週／月冠王不算克漏字、寂天、二段複習
  const wk = champsAll_(rows, cloze, today, weekStart_);
  const mo = champsAll_(rows, cloze, today, function (d) { return d.slice(0, 7); });
  const imp = improveEver_(rows, today);
  const det = detailStats_();
  // 練過哪些天數／單元（作答明細 D 欄：D183、U12）
  const cover = {}, DU = digest_().U;
  Object.keys(DU).forEach(function (seat) {
    const c = cover[seat] = { D: {}, U: {} };
    DU[seat].split(',').forEach(function (u) { if (/^D\d+$/.test(u)) c.D[u] = 1; else if (/^U\d+$/.test(u)) c.U[u] = 1; });
  });
  // 商店買了幾件（造型分頁 D 欄）
  const bought = {};
  try {
    const av = avSheet_();
    if (av.getLastRow() > 1) av.getRange(2, 1, av.getLastRow() - 1, 4).getValues().forEach(function (r) {
      const k = parseInt(r[0], 10); if (!k) return;
      try { bought[k] = JSON.parse(String(r[3] || '[]')).length; } catch (e) {}
    });
  } catch (e) {}
  let dper = {};
  try { dper = dailyC_().per || {}; } catch (e) {}
  let GT = {}, DTb = {}, PAb = {}, BSb = {};
  try { BSb = beastCount_(); } catch (e) {}
  try { GT = giftTotals_(); } catch (e) {}
  try { DTb = duelTotals_(); } catch (e) {}
  try { PAb = petAll_(); } catch (e) {}
  const NP = newPlay_(), mix = {};
  digestRows_().forEach(function (r) { if (r.redo) return; const m = mix[r.seat] = mix[r.seat] || {}; (m[r.d] = m[r.d] || {})[r.kind] = 1; });
  const KINDS4 = ['單字', '動詞變化', '介系詞', '克漏字'], TK = tickets_();
  const out = {}, firstN = {};
  Object.keys(first).forEach(function (d) { const k = first[d].seat; firstN[k] = (firstN[k] || 0) + 1; });
  Object.keys(per).forEach(function (seat) {
    const p = per[seat], ids = [];
    if (p.full) ids.push('full');
    const st = streakOf_(p.days, today, TK[seat]).best;
    if (st >= 3) ids.push('streak3');
    if (st >= 7) ids.push('streak7');
    if (st >= 14) ids.push('streak14');
    if (st >= 30) ids.push('streak30');
    if (p.ans >= 100) ids.push('q100');
    if (p.ans >= 500) ids.push('q500');
    if (p.ans >= 1000) ids.push('q1000');
    if (p.early) ids.push('early');
    if (p.redoN >= 10) ids.push('redo10');
    [[20, 'fix20'], [50, 'fix50'], [100, 'fix100'], [300, 'fix300']].forEach(function (x) { if ((p.fixN || 0) >= x[0]) ids.push(x[1]); });
    if (imp[seat]) ids.push('improve');
    const dk = det[seat] || {}, cz = dk['克漏字'];
    if (cz && cz.ans >= 50 && cz.right / cz.ans >= 0.85) ids.push('cloze85');
    if (KINDS4.every(function (k) { return dk[k] && dk[k].ans >= 30; })) ids.push('allkind');
    if (wk[seat]) ids.push('week');
    if (mo[seat]) ids.push('month');
    // 進階徽章
    if (st >= 60) ids.push('streak60');
    if (st >= 100) ids.push('streak100');
    const dl = Object.keys(p.days).sort();
    if (dl.length >= 30) ids.push('days30');
    if (dl.length >= 100) ids.push('days100');
    if (p.ans >= 2000) ids.push('q2000');
    if (p.ans >= 5000) ids.push('q5000');
    if (p.fullN >= 5) ids.push('full5');
    if (p.fullN >= 20) ids.push('full20');
    if (p.ans >= 300 && p.right / p.ans >= 0.9) ids.push('acc90');
    if (p.big) ids.push('marathon');
    if (Object.keys(p.dayAns).some(function (d) { return p.dayAns[d] >= 100; })) ids.push('day100');
    if (p.redoN >= 50) ids.push('redo50');
    const fN = firstN[seat] || 0;
    if (fN >= 1) ids.push('first');
    if (fN >= 10) ids.push('first10');
    if (dl.filter(function (d) { const w = new Date(d + 'T12:00:00+08:00').getDay(); return w === 0 || w === 6; }).length >= 8) ids.push('weekend');
    for (let i = 1; i < dl.length; i++) {
      if ((new Date(dl[i] + 'T12:00:00+08:00') - new Date(dl[i - 1] + 'T12:00:00+08:00')) / 864e5 >= 8) { ids.push('comeback'); break; }
    }
    [['單字', 300, 'word300'], ['動詞變化', 200, 'verb200'], ['介系詞', 200, 'prep200'], ['克漏字', 200, 'cloze200'],
     ['一字多義', 100, 'sense100'], ['片語', 100, 'phrase100'], ['會考文法', 80, 'cap80'], ['寂天', 100, 'jt100'], ['寂天', 500, 'jt500']].forEach(function (x) {
      if (dk[x[0]] && dk[x[0]].right >= x[1]) ids.push(x[2]);
    });
    const dp = dper[seat] || {};
    [[1, 'quest1'], [7, 'quest7'], [30, 'quest30']].forEach(function (x) { if ((dp.clear || 0) >= x[0]) ids.push(x[1]); });
    [[20, 'surv20'], [50, 'surv50'], [100, 'surv100']].forEach(function (x) { if ((dp.survBest || 0) >= x[0]) ids.push(x[1]); });
    [[1, 'goal1'], [4, 'goal4'], [10, 'goal10']].forEach(function (x) { if ((dp.goals || 0) >= x[0]) ids.push(x[1]); });
    // 進階徽章
    if (p.ans >= 10000) ids.push('q10000');
    if (st >= 150) ids.push('streak150');
    if (dl.length >= 150) ids.push('days150');
    if (Object.keys(p.earlyD).length >= 20) ids.push('early20');
    if (dl.some(function (d) { if (new Date(d + 'T12:00:00+08:00').getDay() !== 1) return false; for (let i = 1; i < 7; i++) if (!p.days[shift_(d, i)]) return false; return true; })) ids.push('week7');
    if (p.speed) ids.push('speed');
    if (p.fullN >= 50) ids.push('full50');
    if (fN >= 30) ids.push('first30');
    const cv = cover[seat] || { D: {}, U: {} }, nD = Object.keys(cv.D).length, nU = Object.keys(cv.U).length;
    if (nD >= 50) ids.push('cover50');
    if (nD >= 100) ids.push('cover100');
    if (nD >= 183) ids.push('cover183');
    if (nU >= 25) ids.push('jtcover25');
    if (nU >= 50) ids.push('jtcover50');
    [['單字', 1000, 'word1000'], ['動詞變化', 600, 'verb600'], ['介系詞', 600, 'prep600'], ['克漏字', 500, 'cloze500'],
     ['一字多義', 300, 'sense300'], ['片語', 300, 'phrase300'], ['會考文法', 200, 'cap200'], ['寂天', 1500, 'jt1500']].forEach(function (x) {
      if (dk[x[0]] && dk[x[0]].right >= x[1]) ids.push(x[2]);
    });
    if ((dp.survBest || 0) >= 150) ids.push('surv150');
    [[60, 'quest60'], [100, 'quest100']].forEach(function (x) { if ((dp.clear || 0) >= x[0]) ids.push(x[1]); });
    if ((bought[seat] || 0) >= 5) ids.push('shop5');
    if ((bought[seat] || 0) >= 15) ids.push('shop15');
    [[1, 'win1'], [4, 'win4'], [10, 'win10']].forEach(function (x) { if ((dp.wins || 0) >= x[0]) ids.push(x[1]); });
    [[1, 'mvp1'], [4, 'mvp4']].forEach(function (x) { if ((dp.mvp || 0) >= x[0]) ids.push(x[1]); });
    const dt = DTb[seat] || { n: 0, win: 0 }, pxs = Object.keys(PAb[seat] || {}).map(function (k) { return petLv_(PAb[seat][k]); });
    if (dt.n >= 1) ids.push('duel1');
    if (dt.n >= 30) ids.push('duel30');
    if (dt.win >= 10) ids.push('duelwin10');
    if (pxs.some(function (l) { return l >= 5; })) ids.push('pet5');
    [10, 20, 30].forEach(function (n) { if (pxs.some(function (l) { return l >= n; })) ids.push('pet' + n); });
    const bs = BSb[seat] || { d: 0, h: 0 };
    [1, 20, 60].forEach(function (n) { if (bs.d >= n) ids.push('feed' + n); });
    [1, 20].forEach(function (n) { if (bs.h >= n) ids.push('strike' + n); });
    const gt = GT[seat] || { sent: 0, from: {} };
    if (gt.sent >= 1) ids.push('gift1');
    if (gt.sent >= 10) ids.push('gift10');
    if (Object.keys(gt.from).filter(function (k) { return +k !== +seat; }).length >= 5) ids.push('friends5');
    // ---- 12/26 加的 ----
    const np = NP[seat] || { b: {}, b3: {}, bw: 0, tw: 0, twk: {}, mi: {}, mwk: {}, team: 0, raid: {}, job: {}, cross: 0, land: 0, pal: 0, hi: {}, bug: 0, ask: 0, pl: 0, sq: 0, sqw: 0, rs: 0, ch: 0, ah: 0, aw: 0, cs: 0, ct: 0, mem: 0, md: 0, st: 0, my: 0, my3: 0, mr: 0 }, cnt = function (x) { return Object.keys(x).length; };
    const s6 = stats_(dk, PAb[seat] || {}, dl.length), low6 = Math.min.apply(null, s6), minis = MINIS.map(function (m) { return np.mi[m.id] || 0; });
    const H6 = ['siren', 'blade', 'twins', 'sphinx', 'meteor', 'chronos'], has = function (o, L) { return L.filter(function (k) { return o[k]; }).length; };   // 寫死六隻，以後再加也不會收回
    [[has(np.b, ['meteor', 'chronos']), [[1, 'myth1']]], [has(np.b, H6), [[6, 'hard6']]], [has(np.b3, H6), [[1, 'hard3s']]], [np.st, [[1, 'story1'], [5, 'story5'], [8, 'story8']]], [has(np.b, ['snip', 'blink', 'muddle', 'mirra', 'smudge', 'blank']), [[6, 'story6']]], [np.my, [[1, 'myst1'], [3, 'myst3'], [5, 'myst5']]], [np.my3, [[3, 'myst3s']]], [np.mr, [[1, 'mroom1'], [3, 'mroom3']]], [np.tr, [[7, 'tour7'], [21, 'tour21']]], [np.md, [[1, 'mod1'], [15, 'mod15'], [40, 'mod40']]], [cnt(np.b), [[1, 'boss1'], [5, 'boss5'], [10, 'boss10'], [15, 'boss15']]], [np.bw, [[20, 'bossw20']]], [cnt(np.b3), [[5, 'boss3s']]],
     [np.team, [[1, 'team1'], [5, 'team5']]], [cnt(np.raid), [[3, 'raid3']]], [cnt(np.job), [[3, 'teamjob']]], [np.cross, [[1, 'cross']]],
     [np.sqw, [[1, 'squad1']]], [np.sq, [[4, 'squad4']]], [np.rs, [[30, 'resc30']]], [np.ch, [[10, 'chain10'], [60, 'chain60']]], [np.ah, [[3, 'arena3'], [8, 'arena8']]], [np.cs, [[1, 'case1'], [5, 'case5']]], [np.ct, [[15, 'clue15']]], [np.mem, [[20, 'mem20'], [200, 'mem200']]], [np.aw, [[10, 'dojo10']]],
     [np.tw, [[5, 'tower5'], [10, 'tower10'], [20, 'tower20'], [30, 'tower30']]], [cnt(np.twk), [[4, 'towerw4']]],
     [Math.min.apply(null, minis), [[1, 'mini5'], [3, 'mini15']]], [Object.keys(np.mwk).filter(function (w) { return cnt(np.mwk[w]) >= MINI_NEED; }).length, [[4, 'miniw4']]],
     [np.land, [[500, 'land500'], [2000, 'land2000'], [5000, 'land5000']]], [low6, [[30, 'hex30'], [50, 'hex50']]], [Math.max.apply(null, s6.slice(0, 4)), [[75, 'peak75']]],
     [np.pl, [[1, 'pledge1'], [5, 'pledge5']]], [cnt(p.turn), [[1, 'turn1'], [5, 'turn5']]], [np.pal, [[1, 'pal1'], [5, 'pal5']]], [cnt(np.hi), [[10, 'hi10']]],
     [pxs.filter(function (l) { return l >= 5; }).length, [[3, 'pets3']]], [np.bug, [[1, 'bug1']]], [np.ask, [[1, 'ask1']]], [p.near, [[15, 'salmost']]],
     [dl.filter(function (d) { return d < today && p.dayAns[d] === 100; }).length, [[1, 's100']]],   // 今天還可能再做，過完才算
     [dl.filter(function (d) { return p.dayFull[d] >= 3; }).length, [[1, 'shat']]], [Object.keys(mix[seat] || {}).filter(function (d) { return cnt(mix[seat][d]) >= 8; }).length, [[5, 'smix']]],
     [dl.filter(function (d) { return d.slice(5) === '01-01'; }).length, [[1, 'snew']]]
    ].forEach(function (g) { g[1].forEach(function (x) { if (g[0] >= x[0]) ids.push(x[1]); }); });
    if (ids.length) out[seat] = ids;
  });
  return { ok: true, ttl: 1, defs: BADGE_DEFS, cats: BADGE_CATS, badges: out, today: today };
}

// ===== 每日任務：老師在「每日任務」分頁設定每天要考的範圍、題數、過關答對率 =====
// 欄位：日期 | 起 | 迄 | 題數 | 過關答對率(%) | 備註 | 小考密碼
// 有填小考密碼：只有輸入密碼的「每日小考」才算；起迄可以留空，系統以當天多數同學考的範圍為準
// 過關：任務當天或之後，範圍和任務完全相同、作答題數 ≥ 題數、答對率 ≥ 過關標準的任一次測驗（錯題重做不算）
const TASK_NAME = '每日任務';
const TASK_HEAD = ['日期', '起', '迄', '題數', '過關答對率(%)', '備註', '小考密碼'];

function taskSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(TASK_NAME);
  if (!sh) {
    sh = ss.insertSheet(TASK_NAME);
    sh.getRange(1, 1, 1, TASK_HEAD.length).setValues([TASK_HEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function ymd_(v) {
  if (v instanceof Date) return fmt_(v, 'yyyy-MM-dd');
  const m = String(v).trim().match(/(\d{4})\D(\d{1,2})\D(\d{1,2})/);
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
}

// 「D183–D180」「D183」「D183, D181」→ 回數清單（由大到小）
function dayNums_(text) {
  text = String(text || '');
  if (text.indexOf('錯題重做') >= 0) return null;
  const set = {};
  const m = text.match(/^\s*D?(\d+)\s*[–\-~～]\s*D?(\d+)\s*$/);
  if (m) {
    const a = +m[1], b = +m[2];
    for (let d = Math.min(a, b); d <= Math.max(a, b); d++) set[d] = 1;
  } else {
    (text.match(/D\s*\d+/g) || []).forEach(function (t) { set[parseInt(t.replace(/\D/g, ''), 10)] = 1; });
  }
  const out = Object.keys(set).map(Number).sort(function (a, b) { return b - a; });
  return out.length ? out : null;
}

function readTasks_() {
  const sh = taskSheet_(), n = sh.getLastRow() - 1, out = [];
  if (n <= 0) return out;
  sh.getRange(2, 1, n, 7).getValues().forEach(function (r) {
    const date = ymd_(r[0]), pw = String(r[6] == null ? '' : r[6]).trim();
    const s1 = String(r[1]).trim(), s2 = String(r[2] || '').trim();
    let days;
    if (/[,，、;；\s]/.test(s1.replace(/^\s+|\s+$/g, '')) && (s1.match(/\d+/g) || []).length > 1) {
      // 不連續：「起」欄填 D183, D175, D170（迄欄留空）
      days = dayNums_(s1.replace(/[，、;；]/g, ','));
    } else {
      days = dayNums_(s2 ? s1 + '–' + s2 : s1);
    }
    if (!date || (!days && !pw)) return;
    const base = { date: date, pw: pw, n: parseInt(r[3], 10) || 20, pass: Number(r[4]) || 80, note: String(r[5] || '') };
    if (!days) { out.push(Object.assign(base, { days: null, list: false, from: '', to: '', label: '自選範圍（以多數同學為準）' })); return; }
    const contiguous = days.length === days[0] - days[days.length - 1] + 1;
    out.push(Object.assign(base, { days: days, list: !contiguous,
      from: 'D' + days[0], to: 'D' + days[days.length - 1],
      label: contiguous ? ('D' + days[0] + (days.length > 1 ? '–D' + days[days.length - 1] : '')) : days.map(function (d) { return 'D' + d; }).join(', ') }));
  });
  return out.sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : 0; });
}

// 學生端（每次開網頁都會問）：只算今天的任務，全班共用一份快取，交卷後才重算
function taskFor_(seat) {
  const tz = 'Asia/Taipei', today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const C = cachedSoft_('tday3|' + today, 21600, 45, function () { const r = tasks_(null, null, true); return { tasks: r.tasks || [], results: r.results || {} }; });
  const ro = roster_();
  let t = null, pw = '';
  C.tasks.forEach(function (x) { if (x.date === today) { t = JSON.parse(JSON.stringify(x)); pw = x.pw || ''; } });
  if (t) { delete t.dist; delete t.pw; }
  // 「設定」分頁的「小考密碼公開時間」到了，就把今天的小考密碼直接顯示給學生
  if (t && t.quiz) {
    const show = hhmm_(setting_('小考密碼公開時間')), until = hhmm_(setting_('小考密碼公開到'));
    const now = Utilities.formatDate(new Date(), tz, 'HH:mm');
    if (show) {
      t.pwAt = show; t.pwUntil = until || '';
      if (pw && now >= show && (!until || now < until)) t.pwShow = pw;
    }
    t.now = now;
  }
  return { ok: true, today: today, task: t, me: t ? ((C.results[t.date] || {})[seat] || null) : null,
    given: ro[seat] ? givenName(ro[seat]) : '', owe: oweFor_(seat, today) };
}

// 補做任務要用的大表：所有任務 × 所有同學的結果。整包 JSON 會超過 CacheService
// 單一 key 的上限（cachedSoft_ 超過 95000 字元就直接不快取），結果是每一次
// action=tasks 都要重讀整張成績表兩次，實測固定要 19 秒，而且學生越多越慢。
// 改成拆開存：索引一個 key（任務定義＋每個人第一次交卷日），每個日期的結果各一個 key。
function oweAll_(today) {
  const cache = CacheService.getScriptCache(), ver = ver_(), now = Date.now();
  const idxKey = 'owei|' + today, STALE = 600000;
  const hit = cache.get(idxKey);
  if (hit) {
    try {
      const h = JSON.parse(hit);
      if (h.ver === ver || now - h.t < STALE) {
        const parts = cache.getAll(h.keys || []);
        if ((h.keys || []).every(function (k) { return parts[k]; })) {
          const results = {};
          h.keys.forEach(function (k) {
            const o = JSON.parse(parts[k]);
            Object.keys(o).forEach(function (d) { results[d] = o[d]; });
          });
          return { tasks: h.tasks || [], first: h.first || {}, results: results };
        }
      }
    } catch (e) {}
  }
  const r = tasks_(null, null, false, true), first = {};
  readRows_().forEach(function (x) { if (!first[x.seat] || x.d < first[x.seat]) first[x.seat] = x.d; });
  (r.tasks || []).forEach(function (t) { delete t.pw; delete t.dist; });
  // 只留補做判斷真正用得到的三個欄位（passAt／best／attempts），其他（wrong／short／
  // first／retry／passDate）丟掉。原本整包存會把腳本快取塞爆，連學生的作答憑證都被擠掉。
  const results = r.results || {}, keys = [], put = {};
  Object.keys(results).forEach(function (d) {
    const slim = {}, src = results[d] || {};
    Object.keys(src).forEach(function (s) {
      const x = src[s] || {};
      slim[s] = { passAt: x.passAt || '', best: x.best || 0, attempts: x.attempts || 0 };
    });
    const k = 'ower|' + today + '|' + d, one = {};
    one[d] = slim;
    const s = JSON.stringify(one);
    if (s.length < 60000) { keys.push(k); put[k] = s; }
  });
  const idx = JSON.stringify({ ver: ver, t: now, keys: keys, tasks: r.tasks || [], first: first });
  if (idx.length < 95000) {
    try { cache.putAll(put, 1800); cache.put(idxKey, idx, 1800); } catch (e) {}
  }
  const slimAll = {};
  keys.forEach(function (k) { const o = JSON.parse(put[k]); Object.keys(o).forEach(function (d) { slimAll[d] = o[d]; }); });
  return { tasks: r.tasks || [], first: first, results: slimAll };
}

// 補做任務：以前的任務還沒過關的（從這位同學第一次交卷那天之後的任務才算），最近的在前面
function oweFor_(seat, today) {
  if (seat === TEST_SEAT || isStaff_(seat)) return [];
  try {
    const A = oweAll_(today);
    const f = A.first[seat];
    if (!f) return [];
    return A.tasks.filter(function (t) { return t.date < today && t.date >= f && !(((A.results[t.date] || {})[seat] || {}).passAt); })
      .reverse().map(function (t) {
        const me = (A.results[t.date] || {})[seat] || {};
        return { date: t.date, label: t.label, from: t.from, to: t.to, list: t.list, days: t.days, n: t.n, pass: t.pass, quiz: t.quiz,
          refLabel: t.refLabel || '', best: me.best || 0, attempts: me.attempts || 0 };
      });
  } catch (e) { return []; }
}

function tasks_(key, seatOnly, todayOnly, internal) {
  const tz = 'Asia/Taipei', today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  if (parseInt(seatOnly, 10)) return taskFor_(parseInt(seatOnly, 10));
  const tasks = readTasks_().filter(function (t) { return !todayOnly || t.date === today; });
  const onlySeat = 0;
  if (!todayOnly && !internal) {
    const want = PropertiesService.getScriptProperties().getProperty('TEACHER_KEY');
    if (want && String(key || '') !== want) return { ok: false, error: key ? '密碼不正確' : '請輸入老師密碼' };
  }
  const results = {}, names = {}, dists = {};
  const blank = function () { return { attempts: 0, best: 0, passAt: '', passDate: '' }; };
  tasks.forEach(function (t) { results[t.date] = {}; });
  // 先把成績讀成清單
  const rows = [], sh = sheet_(), n = sh.getLastRow() - 1;
  if (n > 0 && tasks.length) {
    const w = Math.min(14, sh.getLastColumn());
    // 只算今天的任務時，不必把整張成績表（幾千列）讀進來：成績是一列一列往下加的，
    // 今天的紀錄一定在最後面。先讀尾巴 TAIL 列；萬一尾巴第一列就已經是今天的
    // （那天交卷特別多），再退回去整張讀，結果才不會漏。
    const TAIL = 1500;
    let vals = null;
    if (todayOnly && n > TAIL && !GRADE_VALUES_) {   // 這次執行已經讀過整張就直接用，不必再讀尾巴
      const probe = sh.getRange(n + 1 - TAIL + 1, 2).getValue();
      if (ymd_(probe) < today) vals = sh.getRange(n + 1 - TAIL + 1, 1, TAIL, w).getValues();
    }
    (vals || gradeValues_()).forEach(function (r) { // 用到 A:N
      const seat = parseInt(r[2], 10);
      if (!seat || seat === TEST_SEAT) return;
      names[seat] = roster_()[seat] || String(r[3]);
      const days = dayNums_(r[4]);
      const answered = Number(r[7]) || 0;
      if (!days || !answered) return;
      rows.push({ seat: seat, days: days, key: days.join(','), range: String(r[4]), d: ymd_(r[1]),
        answered: answered, right: Number(r[8]) || 0,
        quiz: w >= 14 && String(r[13]).indexOf('重考') < 0 ? ymd_(r[13]) : '', retry: w >= 14 && String(r[13]).indexOf('重考') >= 0 ? ymd_(r[13]) : '',
        when: r[0] instanceof Date ? fmt_(r[0], 'yyyy-MM-dd HH:mm') : String(r[0]).replace(/\//g, '-') });
    });
  }
  const rateOf = function (x) { return Math.round(x.right / x.answered * 1000) / 10; };
  tasks.forEach(function (t) {
    const res = results[t.date];
    let ref = t.days ? t.days.join(',') : '';
    let pool;
    if (t.pw) {
      // 每日小考：只看輸入了當天密碼的紀錄
      pool = rows.filter(function (x) { return x.quiz === t.date; });
      // 範圍分布（每人算一次，以他第一次小考的範圍）
      const first = {}, cnt = {}, lab = {};
      pool.forEach(function (x) { if (!first[x.seat]) first[x.seat] = x; });
      Object.keys(first).forEach(function (s) { const x = first[s]; cnt[x.key] = (cnt[x.key] || 0) + 1; lab[x.key] = x.range; });
      const keys = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
      if (!ref && keys.length) ref = keys[0];
      dists[t.date] = keys.map(function (k) { return { range: lab[k], count: cnt[k], ok: k === ref }; });
      if (!t.days && ref) dists[t.date].ref = lab[keys[0]];
    } else {
      pool = rows.filter(function (x) { return x.d >= t.date; });
    }
    if (!ref) return;
    if (t.pw) rows.forEach(function (x) {   // 重考（同一天第二次以後的小考）：只記次數，不算成績
      if (x.retry === t.date && (!onlySeat || x.seat === onlySeat)) { const o3 = res[x.seat] = res[x.seat] || blank(); o3.retry = (o3.retry || 0) + 1; }
    });
    const refDays = ref.split(',').map(Number);
    pool.forEach(function (x) {
      if (onlySeat && x.seat !== onlySeat) return;
      if (x.key !== ref) {
        // 小考：範圍和多數人（或任務）不同；一般任務：當天考了有重疊但範圍不同
        if (t.pw || (x.d === t.date && x.days.some(function (y) { return refDays.indexOf(y) >= 0; }))) {
          const o1 = res[x.seat] = res[x.seat] || blank();
          o1.wrong = { range: x.range, rate: rateOf(x), at: x.when };
        }
        return;
      }
      if (x.answered < t.n) {
        if (t.pw || x.d === t.date) { const o2 = res[x.seat] = res[x.seat] || blank(); o2.short = { n: x.answered, rate: rateOf(x), at: x.when }; }
        return;
      }
      const o = res[x.seat] = res[x.seat] || blank(), rate = rateOf(x);
      if (!o.attempts) o.first = rate;   // 第一次寫完的分數
      o.attempts++;
      if (rate > o.best) o.best = rate;
      if (!o.passAt && x.right * 100 >= t.pass * x.answered) { o.passAt = x.when; o.passDate = x.d; }
    });
    t.refKey = ref;
  });
  const pub = tasks.map(function (t) {
    const ref = t.refKey ? t.refKey.split(',').map(Number) : null;
    const o = { date: t.date, from: t.from, to: t.to, label: t.label, list: t.list, days: t.days, n: t.n, pass: t.pass, note: t.note,
      quiz: !!t.pw, dist: dists[t.date] || null };
    if (!t.days && ref) o.refLabel = (dists[t.date] && dists[t.date].ref) || '';
    if (!onlySeat) o.pw = t.pw;
    return o;
  });
  const ro = roster_();
  Object.keys(ro).forEach(function (s) { if (!names[s]) names[s] = ro[s]; });
  if (onlySeat) {
    // 學生端：只回今天的任務和自己的狀態（不給密碼、不給範圍分布）
    let t = null;
    pub.forEach(function (x) { if (x.date === today) t = x; });
    if (t) delete t.dist;
    // 「設定」分頁的「小考密碼公開時間」到了，就把今天的小考密碼直接顯示給學生
    if (t && t.quiz) {
      const show = hhmm_(setting_('小考密碼公開時間')), until = hhmm_(setting_('小考密碼公開到'));
      const now = Utilities.formatDate(new Date(), tz, 'HH:mm');
      if (show) {
        t.pwAt = show; t.pwUntil = until || '';
        const raw = tasks.filter(function (x) { return x.date === today && x.pw; })[0];
        if (raw && now >= show && (!until || now < until)) t.pwShow = raw.pw;
      }
      t.now = now;
    }
    return { ok: true, today: today, task: t, me: t ? (results[t.date][onlySeat] || null) : null,
      given: ro[onlySeat] ? givenName(ro[onlySeat]) : '' };
  }
  return { ok: true, today: today, tasks: pub, results: results, names: names };
}

// 學生按「開始每日小考」前先確認密碼：GET ?action=quizpw&pw=xxxx
function quizTask_(pw) {
  pw = String(pw || '').trim().toLowerCase();
  if (!pw) return null;
  const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  let hit = null;
  readTasks_().forEach(function (t) { if (t.date === today && t.pw && t.pw.toLowerCase() === pw) hit = t; });
  return hit;
}

// 「名單」分頁：座號 → 姓名（只存在試算表，不放在公開網頁）
let ROSTER_ = null, PINS_ = {};
// 「名單」分頁：座號 | 姓名 | 個人密碼（有填個人密碼的座號，交卷時要輸入對才收）
function roster_() {
  if (ROSTER_) return ROSTER_;
  // 先看快取（3 分鐘），省掉開試算表的時間；改了名單最多 3 分鐘後生效
  const cache = CacheService.getScriptCache(), hit = cache.get('roster-v1');
  if (hit) { const o = JSON.parse(hit); ROSTER_ = o.r; PINS_ = o.p; return ROSTER_; }
  ROSTER_ = {};
  const sh = ss_().getSheetByName('名單');
  if (!sh || sh.getLastRow() < 2) return ROSTER_;
  sh.getRange(2, 1, sh.getLastRow() - 1, Math.min(3, Math.max(2, sh.getLastColumn()))).getValues().forEach(function (r) {
    const seat = parseInt(r[0], 10), nm = String(r[1] || '').trim(), pin = String(r[2] == null ? '' : r[2]).trim();
    if (seat && nm) ROSTER_[seat] = nm;
    if (seat && pin) PINS_[seat] = pin;
  });
  cache.put('roster-v1', JSON.stringify({ r: ROSTER_, p: PINS_ }), 180);
  return ROSTER_;
}

// 個人密碼檢查（不分大小寫）；同一個座號 5 分鐘內錯 20 次就暫時鎖住（防止亂猜）
function checkPin_(seat, pin) {
  roster_();
  const want = PINS_[seat];
  if (!want) return { ok: true };
  const cache = CacheService.getScriptCache(), k = 'pinfail2-' + seat, fails = parseInt(cache.get(k) || '0', 10);
  if (fails >= 20) return { ok: false, error: '密碼錯太多次，請 5 分鐘後再試，或找老師幫忙。' };
  const tried = String(pin == null ? '' : pin).trim().toLowerCase();
  if (tried === want.toLowerCase()) return { ok: true };
  // 同一個錯的密碼重複送不重算
  const lk = 'pinlast-' + seat;
  if (tried && cache.get(lk) !== tried) { cache.put(k, String(fails + 1), 300); cache.put(lk, tried, 300); }
  return { ok: false, error: pin ? '個人密碼不正確，請再確認一次。' : '請輸入個人密碼。' };
}

// 「設定」分頁：A 欄名稱、B 欄值
// 「設定」分頁一次讀完、同一支執行裡共用。本來每呼叫一次 setting_() 就重開一次試算表，
// 光 taskFor_ 一個請求就開兩次。這裡只放在記憶體（同一次請求內有效），不寫進 CacheService，
// 因為設定裡有家長和小考密碼，不適合留在快取裡；改設定後下一個請求就生效。
let SETTINGS_ = null;
function settings_() {
  if (SETTINGS_) return SETTINGS_;
  const o = {}, sh = ss_().getSheetByName('設定');
  if (sh && sh.getLastRow() >= 1) {
    sh.getRange(1, 1, sh.getLastRow(), 2).getValues().forEach(function (r) {
      const k = String(r[0]).trim();
      // 老師打 2027-03-12，試算表會自己變成日期格式；直接轉文字會變成「Fri Mar 12 2027」，停課日就認不得
      if (k) o[k] = typeof r[1] === 'string' ? r[1] : (r[1] == null ? '' : r[1] instanceof Date && r[1].getFullYear() > 1950 ? fmt_(r[1], 'yyyy-MM-dd') : String(r[1]));
    });
  }
  return (SETTINGS_ = o);
}
function setting_(name) { const v = settings_()[name]; return v == null ? '' : v; }
// 每次開頁都要看的設定放快取一分鐘，不然每個人登入都為了這兩格去開一次試算表。密碼那些不放進快取
const SETC = ['停課日', '夜賊', '段考日'];
function settingC_(name) {
  const c = CacheService.getScriptCache(), h = c.get('setc2'); if (h) return JSON.parse(h)[name] || '';
  const o = {}; SETC.forEach(function (k) { o[k] = String(setting_(k)); }); c.put('setc2', JSON.stringify(o), 60); return o[name] || '';
}
// 7:50、07:50、時間格式的儲存格 → "07:50"；看不懂就回空字串
function hhmm_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Taipei', 'HH:mm');
  const m = String(v || '').trim().match(/^(\d{1,2})\s*[:：]\s*(\d{2})$/);
  return m && +m[1] < 24 && +m[2] < 60 ? ('0' + m[1]).slice(-2) + ':' + m[2] : '';
}

// ===================== 家長查詢頁（docs/parent.html） =====================
// 密碼放在試算表「設定」分頁：A 欄「家長密碼」、B 欄密碼（不放在 GitHub 上）
// 錯題本：某位學生在期間內答錯過的題目（每題一列：錯幾次、最後選了什麼、之後有沒有答對）
// 題目文字和正確答案由網頁從 qtext.json 補上（伺服器只有答案代號）
function wrongQ_(seat, from, to) {
  const s = parseInt(seat, 10);
  if (!s) return { ok: false, error: '請選擇學生' };
  const tz = 'Asia/Taipei', today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  to = to || today; from = from || shift_(to, -29);
  const by = {};
  detailValues_().forEach(function (r) {
    if (parseInt(r[1], 10) !== s) return;
    const d = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, 'yyyy-MM-dd') : String(r[0]).slice(0, 10);
    if (d < from || d > to) return;
    const id = parseInt(r[4], 10), ok = Number(r[7]) === 1;
    if (!(id >= 0)) return;
    const st = r[10] instanceof Date ? Utilities.formatDate(r[10], tz, 'yyyy-MM-dd HH:mm:ss') : String(r[10]);
    const x = by[id] || (by[id] = { id: id, w: String(r[5]), kind: String(r[6]), unit: String(r[3]), n: 0, wrong: 0, pick: '', last: '', lastWrong: '', fixed: false });
    x.n++;
    if (!ok) { x.wrong++; if (st >= x.lastWrong) { x.lastWrong = st; x.pick = String(r[8]); } }
    if (st >= x.last) { x.last = st; x.fixed = ok; }
  });
  const list = Object.keys(by).map(function (k) { return by[k]; }).filter(function (x) { return x.wrong > 0; })
    .sort(function (a, b) { return (a.fixed === b.fixed ? 0 : a.fixed ? 1 : -1) || b.wrong - a.wrong || (a.lastWrong < b.lastWrong ? 1 : -1); })
    .slice(0, 150).map(function (x) { return { id: x.id, w: x.w, kind: x.kind, unit: x.unit, n: x.n, wrong: x.wrong, pick: x.pick, d: x.lastWrong.slice(0, 10), fixed: x.fixed }; });
  return { ok: true, seat: s, from: from, to: to, items: list };
}

function parentKey_() {
  const sh = ss_().getSheetByName('設定');
  if (sh && sh.getLastRow() >= 1) {
    const v = sh.getRange(1, 1, sh.getLastRow(), 2).getValues();
    for (let i = 0; i < v.length; i++) if (String(v[i][0]).trim() === '家長密碼') return String(v[i][1]).trim();
  }
  return PropertiesService.getScriptProperties().getProperty('PARENT_KEY') || '';
}

function parent_(key, seat) {
  // 904 用「家長密碼」、916 用「916家長密碼」（都在「設定」分頁）；家長只看得到自己班
  const want = parentKey_(), want916 = String(setting_('916家長密碼') || '').trim(), want915 = String(setting_('915家長密碼') || '').trim();
  if (!want && !want916 && !want915) return { ok: false, error: '家長密碼尚未設定，請洽導師。' };
  const k = String(key || '').trim();
  const cls = want && k === want ? '904' : want916 && k === want916 ? '916' : want915 && k === want915 ? '915' : '';
  if (!cls) return { ok: false, error: key ? '密碼不正確' : '請輸入密碼' };
  const ro = roster_();
  const roster = Object.keys(ro).map(Number).filter(function (x) { return classOf_(x) === cls && !isStaff_(x); })
    .sort(function (a, b) { return a - b; }).map(function (x) { return { seat: x, name: ro[x], label: x >= 90000 ? String(x % 100) : String(x) }; });
  const s = parseInt(seat, 10);
  if (!s) return { ok: true, roster: roster, cls: cls };
  if (!ro[s] || classOf_(s) !== cls) return { ok: false, error: '找不到這個座號' };
  const tz = 'Asia/Taipei', today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const isStu = function (x) { return x && classOf_(x) === cls && !isStaff_(x); };   // 班級比較只跟同班學生比

  // ---- 練習量：每次交卷（成績分頁）
  const rows = readRows_().filter(function (r) { return isStu(r.seat); });
  const mine = rows.filter(function (r) { return r.seat === s; });
  const weeks = {}, classWeeks = {}, days = {};
  const wk = function (o, r) { const w = weekStart_(r.d); const x = o[w] || (o[w] = { w: w, tests: 0, answered: 0, right: 0, seats: {} }); x.tests++; x.answered += r.answered; x.right += r.right; x.seats[r.seat] = 1; };
  mine.forEach(function (r) { wk(weeks, r); days[r.d] = 1; });
  rows.forEach(function (r) { wk(classWeeks, r); });
  const nStu = roster.length || 1;
  const weekList = [];
  const ws = [weekStart_(today)];
  while (ws.length < 8) ws.unshift(prevWeek_(ws[0]));
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], m = weeks[w] || { tests: 0, answered: 0, right: 0 }, c = classWeeks[w] || { answered: 0, right: 0 };
    weekList.push({ w: w, tests: m.tests, answered: m.answered, rate: m.answered ? Math.round(m.right / m.answered * 100) : null,
      classAnswered: Math.round(c.answered / nStu), classRate: c.answered ? Math.round(c.right / c.answered * 100) : null });
  }
  let streak = 0;
  for (let d = days[today] ? today : shift_(today, -1); days[d]; d = shift_(d, -1)) streak++;
  const tot = mine.reduce(function (a, r) { a.answered += r.answered; a.right += r.right; return a; }, { answered: 0, right: 0 });
  const ctot = rows.reduce(function (a, r) { a.answered += r.answered; a.right += r.right; return a; }, { answered: 0, right: 0 });

  // ---- 各題型答對率、常錯的單字（作答明細分頁）
  const types = {}, ctypes = {}, words = {};
  const dsh = ss_().getSheetByName(DETAIL_NAME);
  if (dsh && dsh.getLastRow() > 1) {
    dsh.getRange(2, 1, dsh.getLastRow() - 1, 11).getValues().forEach(function (r) {
      const st = parseInt(r[1], 10);
      if (!isStu(st)) return;
      const kind = String(r[6]), ok = Number(r[7]) === 1;
      const c = ctypes[kind] || (ctypes[kind] = { answered: 0, right: 0 }); c.answered++; if (ok) c.right++;
      if (st !== s) return;
      const t = types[kind] || (types[kind] = { answered: 0, right: 0 }); t.answered++; if (ok) t.right++;
      if (kind === '會考文法') return;
      const w = String(r[5]).trim();
      if (!w) return;
      const d = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, 'yyyy-MM-dd') : String(r[0]).slice(0, 10);
      const x = words[w] || (words[w] = { w: w, total: 0, wrong: 0, last: '', lastOk: false, kind: kind });
      x.total++; if (!ok) x.wrong++;
      const stamp = String(r[10]);
      if (stamp >= x.last) { x.last = stamp; x.lastOk = ok; x.lastDate = d; }
    });
  }
  const ORDER = ['單字', '動詞變化', '介系詞', '克漏字', '一字多義', '片語', '會考文法'];
  const typeList = ORDER.filter(function (k) { return types[k] || ctypes[k]; }).map(function (k) {
    const t = types[k] || { answered: 0, right: 0 }, c = ctypes[k] || { answered: 0, right: 0 };
    return { kind: k, answered: t.answered, rate: t.answered ? Math.round(t.right / t.answered * 100) : null,
      classRate: c.answered ? Math.round(c.right / c.answered * 100) : null };
  });
  const wrong = Object.keys(words).map(function (k) { return words[k]; }).filter(function (x) { return x.wrong > 0; })
    .sort(function (a, b) { return b.wrong - a.wrong || (a.lastOk === b.lastOk ? 0 : a.lastOk ? 1 : -1) || (b.last < a.last ? -1 : 1); })
    .slice(0, 30).map(function (x) { return { w: x.w, wrong: x.wrong, total: x.total, lastOk: x.lastOk, lastDate: x.lastDate }; });

  // ---- 每日小考
  const tk = tasks_(PropertiesService.getScriptProperties().getProperty('TEACHER_KEY') || '');
  const quiz = [];
  if (tk.ok) {
    tk.tasks.filter(function (t) { return t.date <= today; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (t) {
      const r = (tk.results[t.date] || {})[s] || null;
      const all = tk.results[t.date] || {};
      const passN = roster.filter(function (x) { return all[x.seat] && all[x.seat].passAt; }).length;
      quiz.push({ classPass: Math.round(passN / (roster.length || 1) * 100), classPassN: passN, classN: roster.length, date: t.date, label: t.days ? t.label : (t.refLabel || '老師公布的範圍'), n: t.n, pass: t.pass,
        passAt: r && r.passAt || '', best: r ? r.best : null, attempts: r ? r.attempts : 0,
        wrongRange: r && r.wrong ? r.wrong.range : '', short: r && r.short ? r.short.n : 0 });
    });
  }

  // ---- 跟全班比：每位同學的數值（匿名，只標出自己的那一個）
  const per = {};
  roster.forEach(function (x) { per[x.seat] = { answered: 0, right: 0, week: 0, days: {}, quiz: 0 }; });
  const wk7 = shift_(today, -6);
  rows.forEach(function (r) {
    const p = per[r.seat]; if (!p) return;
    p.answered += r.answered; p.right += r.right; p.days[r.d] = 1;
    if (r.d >= wk7) p.week += r.answered;
  });
  if (tk.ok) tk.tasks.forEach(function (t) {
    const all = tk.results[t.date] || {};
    Object.keys(all).forEach(function (k) { if (per[k] && all[k].passAt) per[k].quiz++; });
  });
  const metric = function (fn, minAns) {
    const vals = [];
    let me = null;
    roster.forEach(function (x) {
      const p = per[x.seat];
      if (minAns && p.answered < minAns) return;
      const v = fn(p);
      vals.push(v);
      if (x.seat === s) me = v;
    });
    if (me == null) return { values: vals.sort(function (a, b) { return a - b; }), me: null };
    const rank = 1 + vals.filter(function (v) { return v > me; }).length;
    return { values: vals.sort(function (a, b) { return a - b; }), me: me, rank: rank, n: vals.length };
  };
  const compare = {
    answered: metric(function (p) { return p.answered; }),
    week: metric(function (p) { return p.week; }),
    rate: metric(function (p) { return Math.round(p.right / p.answered * 100); }, 50),
    days: metric(function (p) { return Object.keys(p.days).length; }),
    quiz: metric(function (p) { return p.quiz; })
  };

  const wq = wrongQ_(s, shift_(today, -29), today).items;
  return { ok: true, today: today, seat: s, name: ro[s], roster: roster, compare: compare, wrongQ: wq,
    summary: { answered: tot.answered, rate: tot.answered ? Math.round(tot.right / tot.answered * 100) : null,
      classRate: ctot.answered ? Math.round(ctot.right / ctot.answered * 100) : null,
      classAnswered: Math.round(ctot.answered / nStu), days: Object.keys(days).length, streak: streak, tests: mine.length,
      firstDay: Object.keys(days).sort()[0] || '' },
    weeks: weekList, types: typeList, wrong: wrong, quiz: quiz };
}

// ===================== 等級與人物造型 =====================
// 經驗值 = 答對題數 × 1 ＋ 每日小考過關 × 30 ＋ 練習天數 × 10（數字在 docs/avatar-items.json 的 levels）
// 造型存在試算表「造型」分頁：座號 | 造型（JSON）| 更新時間
const AV_ITEMS_URL = 'https://nian-zu.github.io/904ENGVOC/avatar-items.json';
// GitHub 上的檔案網址加上時間參數，避免抓到舊的快取版本（之前造型清單一直是舊的，新部件存不進去、商品不能買）
function fresh_(url) { return url + (url.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(); }
function avItems_() {
  const cache = CacheService.getScriptCache();
  let t = cache.get('av_items2');
  if (!t) { t = UrlFetchApp.fetch(fresh_(AV_ITEMS_URL)).getContentText(); cache.put('av_items2', t, 600); }
  return JSON.parse(t);
}
function avSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName('造型');
  if (!sh) { sh = ss.insertSheet('造型'); sh.getRange(1, 1, 1, 5).setValues([['座號', '造型', '更新時間', '已購買', '已花代幣']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  else if (sh.getLastColumn() < 5) sh.getRange(1, 4, 1, 2).setValues([['已購買', '已花代幣']]).setFontWeight('bold');
  return sh;
}
function avNeed_(n, base) { return base * n * (n - 1); }
function avLevel_(xp, base) { let n = 1; while (n < 50 && xp >= avNeed_(n + 1, base)) n++; return n; }
function avTitle_(lv, titles) { let t = ''; titles.forEach(function (x) { if (lv >= x[0]) t = x[1]; }); return t; }

// 所有學生的經驗值、等級、造型（快取 60 秒）
function profiles_() {
  const cache = CacheService.getScriptCache(), pk = 'prof|' + ver_(), hit = cache.get(pk);
  if (hit) return JSON.parse(hit);
  const L = avItems_().levels, out = {};
  const rows = readRows_();
  rows.forEach(function (r) {
    const o = out[r.seat] || (out[r.seat] = { right: 0, quiz: 0, days: {}, fix: 0 });
    o.right += r.right; o.days[r.d] = 1;
    o.expl = (o.expl || 0) + r.expl;   // 未踏地探險：第一次遇到就答對，每題多 1 枚代幣
    if (r.redo) o.fix += r.right;   // 錯題重做答對（訂正成功）：每題多 1 枚代幣
  });
  const tk = tasks_(PropertiesService.getScriptProperties().getProperty('TEACHER_KEY') || '');
  const perfect = {};
  if (tk.ok) tk.tasks.forEach(function (t) {
    const res = tk.results[t.date] || {};
    Object.keys(res).forEach(function (k) {
      if (res[k].passAt) { const o = out[k] || (out[k] = { right: 0, quiz: 0, days: {} }); o.quiz++; }
      if (t.quiz && res[k].best >= 100 && res[k].attempts) perfect[k] = 1;
    });
  });
  // 稱號（12/26）：清單在 avatar-items.json 的 ttl，need＝要哪幾個徽章。加新的稱號不用重新部署
  const TT = ((avItems_().cats.filter(function (c) { return c.key === 'ttl'; })[0] || {}).items || []).filter(function (i) { return i.need; });
  // 寶物：徽章＋小考次數＋等級＋講義題答對數
  let bd = {}, det = {};
  try { bd = badgesC_().badges || {}; } catch (e) {}
  try { det = detailStats_(); } catch (e) {}
  let dper = {};
  try { dper = dailyC_().per || {}; } catch (e) {}
  const sh = avSheet_(), av = {}, own = {}, spent = {}, show = {};
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues().forEach(function (r) {
    const k = parseInt(r[0], 10); if (!k) return;
    try { av[k] = JSON.parse(String(r[1] || '{}')); } catch (e) {}
    try { own[k] = JSON.parse(String(r[3] || '[]')); } catch (e) { own[k] = []; }
    spent[k] = Number(r[4]) || 0;
    try { show[k] = JSON.parse(String(r[5] || '[]')); } catch (e) { show[k] = []; }
  });
  const CR = L.coin || { right: 1, quiz: 20, badge: 20 };
  const G = giftTotals_();
  let DT = {}, PA = {}, last = {}, BT = {}, LT = {}, PL = {}, BS = {}, TG = {}, GN = {}, CS = {};
  const TKEY = {}; (avItems_().treasures || []).forEach(function (t) { TKEY[t.t] = t.cat + ':' + t.id; });
  try { LT = ledgerTotals_(); PL = pledges_(); BS = beasts_(); } catch (e) {}
  try { DT = duelTotals_(); } catch (e) {}
  try { TG = togTotals_(); } catch (e) {}
  try { CS = caseTotals_(); } catch (e) {}
  try { GN = thfGone_(); } catch (e) {}   // 被夜賊拿走、還沒追回來的
  try { BT = bossTotals_(); } catch (e) {}
  try { PA = petAll_(); } catch (e) {}
  readRows_().forEach(function (r) { if (!last[r.seat] || r.d > last[r.seat]) last[r.seat] = r.d; });
  const today0 = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd'), W0 = weekStart_(today0);
  const res = {};
  Object.keys(roster_()).concat(Object.keys(out)).forEach(function (k) {
    k = parseInt(k, 10); if (!k || k === TEST_SEAT || res[k]) return;
    const o = out[k] || { right: 0, quiz: 0, days: {} }, days = Object.keys(o.days).length;
    const xp = o.right * L.xp.right + o.quiz * L.xp.quiz + days * L.xp.day;
    const lv = avLevel_(xp, L.base), tr = (bd[k] || []).slice(), dk = det[k] || {};
    [[1, 'quiz1'], [5, 'quiz5'], [10, 'quiz10'], [30, 'quiz30']].forEach(function (x) { if (o.quiz >= x[0]) tr.push(x[1]); });
    if (perfect[k]) tr.push('quizPerfect');
    if (lv >= 10) tr.push('lv10');
    if (lv >= 20) tr.push('lv20');
    const nb = (bd[k] || []).length;   // 徽章收集數量的寶物
    if (nb >= 10) tr.push('b10');
    if (nb >= 20) tr.push('b20');
    if (nb >= 30) tr.push('b30');
    if (nb >= 100) tr.push('b40');   // 代號是舊的，實際要 100 個。不要寫成「全部」：有隱藏徽章，而且以後還會加
    TT.forEach(function (t) { if (t.need.every(function (b) { return (bd[k] || []).indexOf(b) >= 0; })) tr.push(t.t); });   // 稱號：徽章湊齊就有
    [['一字多義', 50, 'sense50'], ['片語', 50, 'phrase50'], ['會考文法', 30, 'cap30']].forEach(function (x) { if (dk[x[0]] && dk[x[0]].right >= x[1]) tr.push(x[2]); });
    const dp = dper[k] || {};
    const earn = o.right * CR.right + (o.fix || 0) * (CR.fix == null ? 1 : CR.fix) + (o.expl || 0) + o.quiz * CR.quiz + (bd[k] || []).length * CR.badge + (dp.qcoin || 0) + (dp.scoin || 0) + (dp.gcoin || 0) + (dp.bcoin || 0);
    const g = G[k] || { recv: 0, cost: 0, items: [] };
    const bt = BT[k] || { coin: 0, drops: [] };
    const lost = GN[k] || {};
    const owned = (own[k] || []).concat(g.items.concat(bt.drops.filter(function (x) { return !lost[x]; })).filter(function (x, i, a) { return (own[k] || []).indexOf(x) < 0 && a.indexOf(x) === i; }));
    res[k] = { xp: xp, lv: lv, right: o.right, quiz: o.quiz, days: days, a: av[k] || null, tr: tr.filter(function (t) { return !lost[TKEY[t]]; }),
      own: owned, earn: earn, spent: spent[k] || 0, giftIn: g.recv, giftOut: g.cost,
      coin: Math.max(0, earn + g.recv - g.cost - (spent[k] || 0) + ((DT[k] || {}).coin || 0) + bt.coin + (LT[k] || 0) + ((TG[k] || {}).coin || 0) + ((CS[k] || {}).coin || 0)),   // LT：代幣帳，花掉的是負的
      fl: flameOf_(PL[k], W0), bst: (BS[classOf_(k)] || {}).max || 0,
      duel: DT[k] || { coin: 0, win: 0, n: 0 },
      pets: PA[k] || {}, petXp: ((PA[k] || {})[(av[k] || {}).pet] || 0), petLv: petLv_((PA[k] || {})[(av[k] || {}).pet] || 0),
      away: last[k] ? Math.round((new Date(today0 + 'T12:00:00+08:00') - new Date(last[k] + 'T12:00:00+08:00')) / 864e5) : 99,
      show: (show[k] || []).filter(function (id) { return (bd[k] || []).indexOf(id) >= 0; }) };
    res[k].st = stats_(dk, PA[k] || {}, days);
  });
  try { cache.put(pk, JSON.stringify(res), 600); } catch (e) {}
  return res;
}
// 角色的六種能力，全部從練習紀錄算出來，不能花代幣買：練什麼就長什麼，所以每個人的形狀不一樣。
// 開根號：剛開始練的題型長得最快，練很多的慢慢變平 —— 讓只練同一種的人，去碰別的題型最划算。
// 順序：力量（單字、片語）、敏捷（動詞、介系詞）、智慧（克漏字、一字多義、會考文法）、魔力（寂天、課本）、羈絆（寵物等級加總）、毅力（練習天數）
// 網頁 index.html 的 HST 是同樣的順序。職業階級看主能力（HERO_NEED），也在網頁算。
function stats_(dk, pets, days) {
  const n = function (ks) { return ks.reduce(function (t, k) { return t + ((dk[k] || {}).right || 0); }, 0); }, v = function (x) { return Math.min(99, Math.floor(1.6 * Math.sqrt(x))); };
  return [v(n(['單字', '片語'])), v(n(['動詞變化', '介系詞'])), v(n(['克漏字', '一字多義', '會考文法', '閱讀', '聽力'])), v(n(['寂天', '課本'])),
    Math.min(99, 3 * Object.keys(pets).reduce(function (t, k) { return t + petLv_(pets[k] || 0); }, 0)), Math.min(99, Math.floor(1.5 * days))];
}
function avMap_() {
  try {
    const p = profilesSoft_(), m = {};
    Object.keys(p).forEach(function (k) { m[k] = { lv: p[k].lv, a: p[k].a, show: p[k].show || [], petLv: p[k].petLv || 1, petXp: p[k].petXp || 0, fl: p[k].fl || null, st: p[k].st || null }; });
    return m;
  } catch (e) { return {}; }
}
// 大家共用的等級資料：有人交卷後最多沿用 45 秒（剛交卷的本人會帶 fresh=1 拿最新的）
function profilesSoft_() { return cachedSoft_('profS', 21600, 45, profiles_); }
function profile_(seat, fresh) {
  const s = parseInt(seat, 10);
  let p = (fresh ? profiles_() : profilesSoft_())[s];
  if (!p && roster_()[s] && s !== TEST_SEAT) { bump_(); p = profiles_()[s]; }   // 名單剛新增的人：等級資料還沒算到，重算一次
  if (!p) return { ok: false, error: '找不到這個座號' };
  const L = avItems_().levels;
  return { ok: true, seat: s, xp: p.xp, lv: p.lv, title: avTitle_(p.lv, L.titles), cur: avNeed_(p.lv, L.base), next: p.lv >= 50 ? null : avNeed_(p.lv + 1, L.base),
    right: p.right, quiz: p.quiz, days: p.days, a: p.a, xpRule: L.xp, tr: p.tr || [],
    coin: p.coin || 0, earn: p.earn || 0, own: p.own || [], show: p.show || [], st: p.st || null, fl: p.fl || null, bst: [classOf_(s), p.bst || 0],
    lost: Object.keys((function () { try { return thfGone_()[s] || {}; } catch (e) { return {}; } })()),   // 被夜賊拿走的，寶物頁要說
    pets: p.pets || {}, petXp: p.petXp || 0, petLv: p.petLv || 1, petNeed: PET_NEED, petBig: PET_BIG, away: p.away == null ? 99 : p.away, duel: p.duel || { coin: 0, win: 0, n: 0 }, coinRule: L.coin || { right: 1, quiz: 20, badge: 20 } };
}
// 存造型：每個部件都要存在、而且等級夠才能用，否則換回預設
function saveAvatar_(seat, a) {
  const items = avItems_(), p = profiles_()[seat] || { lv: 1 }, clean = {};
  items.cats.forEach(function (c) {
    const want = a && a[c.key], it = c.items.filter(function (x) { return x.id === want; })[0];
    // 寵物配件（pl）：要看「這次選的寵物」養到幾級
    const ok = it && (it.pl != null ? clean.pet && clean.pet !== 'none' && petLv_((p.pets || {})[clean.pet] || 0) >= it.pl
      : it.bst ? classOf_(seat) === it.bst[0] && (p.bst || 0) >= it.bst[1]   // 班級聖獸養到成獸，全班都能帶牠的小分身
      : it.t ? (p.tr || []).indexOf(it.t) >= 0
      : (it.lv != null && it.lv <= p.lv) || ((it.s != null || it.b) && (p.own || []).indexOf(c.key + ':' + it.id) >= 0));
    clean[c.key] = ok ? it.id : items.default[c.key];
  });
  const sh = avSheet_(), n = sh.getLastRow() - 1;
  const stamp = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm');
  let row = 0;
  if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach(function (r, i) { if (parseInt(r[0], 10) === seat) row = i + 2; });
  if (row) sh.getRange(row, 2, 1, 2).setValues([[JSON.stringify(clean), stamp]]);
  else sh.appendRow([seat, JSON.stringify(clean), stamp, '[]', 0]);
  bump_();
  return { ok: true, a: clean };
}
// 排行榜上要展示的徽章（自己選，最多 3 個，只能選已經拿到的）
function saveShow_(seat, ids) {
  const mine = (badgesC_().badges || {})[seat] || [];
  const clean = (Array.isArray(ids) ? ids : []).map(String).filter(function (id, i, a) { return mine.indexOf(id) >= 0 && a.indexOf(id) === i; }).slice(0, 3);
  const sh = avSheet_(), n = sh.getLastRow() - 1;
  if (sh.getRange(1, 6).getValue() !== '展示徽章') sh.getRange(1, 6).setValue('展示徽章').setFontWeight('bold');
  let row = 0;
  if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach(function (r, i) { if (parseInt(r[0], 10) === seat) row = i + 2; });
  if (row) sh.getRange(row, 6).setValue(JSON.stringify(clean));
  else sh.appendRow([seat, '', '', '[]', 0, JSON.stringify(clean)]);
  bump_();
  return { ok: true, show: clean };
}
// ===================== 送禮物 =====================
// 「禮物」分頁：時間 | 送禮座號 | 收禮座號 | 類型（coin／item） | 內容（代幣數或 分類:商品） | 祝福語 | 花費 | 開啟時間 | 狀態（收下／退回） | 退回已通知
// 收禮的人可以「退回」：退回的禮物不算數，代幣自動還給送禮的人。也可以「暫停收禮」（造型分頁 G 欄）。
// 祝福語可以自己寫（最多 30 字，有不雅字詞就擋下），所有內容老師都看得到。
// 規則：不能送自己；學生每天最多送 3 份、代幣一次 10–50 枚；商品＝幫對方買商店的東西（自己付錢）。
//       老師帳號（31 號以後）送代幣不扣自己的錢，一次最多 200 枚，可以當作獎勵。
const GIFT_NAME = '禮物';
const GIFT_MSGS = ['加油！一起背單字 💪', '謝謝你幫我 🙏', '恭喜過關 🎉', '你超強 👍', '一起拚段考 📚', '生日快樂 🎂', '早安！今天也要努力 ☀️', '老師給你的獎勵 🏅'];
function giftSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(GIFT_NAME);
  if (!sh) { sh = ss.insertSheet(GIFT_NAME); sh.setFrozenRows(1); }
  if (sh.getRange(1, 10).getValue() !== '退回已通知') sh.getRange(1, 1, 1, 10).setValues([['時間', '送禮座號', '收禮座號', '類型', '內容', '祝福語', '花費', '開啟時間', '狀態', '退回已通知']]).setFontWeight('bold');
  return sh;
}
function giftRows_() {
  const sh = giftSheet_(), n = sh.getLastRow() - 1;
  if (n <= 0) return [];
  return sh.getRange(2, 1, n, 10).getValues().map(function (r, i) {
    return { row: i + 2, at: r[0] instanceof Date ? Utilities.formatDate(r[0], 'Asia/Taipei', 'yyyy-MM-dd HH:mm') : String(r[0]),
      from: parseInt(r[1], 10), to: parseInt(r[2], 10), kind: String(r[3]), what: String(r[4]), msg: String(r[5]), cost: Number(r[6]) || 0, opened: !!r[7],
      rejected: String(r[8]) === '退回', told: !!r[9] };
  });
}
// 每個人：收到的代幣、送禮花掉的代幣、收到的商品
function giftTotals_() {
  const t = {}, T = function (k) { return t[k] = t[k] || { recv: 0, cost: 0, items: [], sent: 0, from: {} }; };
  giftRows_().forEach(function (g) {
    if (g.rejected) return;   // 被退回的禮物不算：收禮的人沒拿到，送禮的人也不用付
    // 送出就先扣送禮的人；收禮的人要按「收下」才拿到（避免先花掉再退回）
    if (g.opened && g.kind === 'coin') T(g.to).recv += Number(g.what) || 0;
    if (g.opened && g.kind === 'item') T(g.to).items.push(g.what);
    T(g.from).cost += g.cost; T(g.from).sent++;
    T(g.to).from[g.from] = 1;
  });
  return t;
}
const isStaff_ = function (seat) { return seat >= 31 && seat < 100; };
function names_() {
  const ro = roster_(), out = [];
  // 全部回傳（含測試帳號 —— 登入選單需要看得到它），送禮那邊自己認 test:1 濾掉
  Object.keys(ro).forEach(function (k) {
    const o = { seat: +k, given: givenName(ro[k]), cls: isStaff_(+k) ? '老師' : classOf_(+k) };
    if (+k === TEST_SEAT) o.test = 1;
    out.push(o);
  });
  return { ok: true, names: out.sort(function (a, b) { return a.seat - b.seat; }), msgs: GIFT_MSGS };
}
function gift_(seat, b) {
  const to = parseInt(b.to, 10), staff = isStaff_(seat);
  const ro = roster_();
  if (!to || !ro[to] || to === TEST_SEAT) return { ok: false, error: '找不到收禮的同學' };
  if (to === seat) return { ok: false, error: '不能送給自己喔' };
  let msg;
  if (b.text != null && String(b.text).trim()) {
    msg = String(b.text).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim();
    if (msg.length > 30) return { ok: false, error: '自己寫的話最多 30 個字' };
    if (badWord_(msg)) return { ok: false, error: '這句話好像不太友善，換個說法吧！' };
  } else {
    msg = GIFT_MSGS[parseInt(b.msg, 10)] || GIFT_MSGS[0];
    if (!staff && msg === '老師給你的獎勵 🏅') return { ok: false, error: '這句只有老師能用' };
  }
  if (noGift_()[to]) return { ok: false, error: '對方目前暫停收禮物' };
  return gate_(seat, function (P) {
  const lock = lk_();
  lock.waitLock(40000);
  try {
    const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
    const sentToday = giftRows_().filter(function (g) { return g.from === seat && g.at.slice(0, 10) === today; }).length;
    if (!staff && sentToday >= 3) return { ok: false, error: '今天已經送了 3 份禮物，明天再送吧！' };
    const me = P[seat] || { coin: 0, own: [] }, you = P[to] || { own: [] };
    let kind, what, cost;
    if (b.kind === 'item') {
      const items = avItems_(), c = items.cats.filter(function (x) { return x.key === b.cat; })[0];
      const it = c && c.items.filter(function (x) { return x.id === b.id; })[0];
      if (!it || it.s == null) return { ok: false, error: '這個商品不能送' };
      what = c.key + ':' + it.id;
      if ((you.own || []).indexOf(what) >= 0) return { ok: false, error: '對方已經有這個了，換一個吧！' };
      if (giftRows_().some(function (g) { return g.to === to && g.what === what && g.kind === 'item' && !g.opened && !g.rejected; })) return { ok: false, error: '已經有人送對方這個了，換一個吧！' };
      kind = 'item'; cost = it.s;
    } else {
      const n = parseInt(b.amount, 10);
      const max = staff ? 200 : 50, min = staff ? 1 : 10;
      if (!(n >= min && n <= max)) return { ok: false, error: '代幣一次可以送 ' + min + '–' + max + ' 枚' };
      kind = 'coin'; what = String(n); cost = staff ? 0 : n;
    }
    if (cost > (me.coin || 0)) return { ok: false, error: '代幣不夠，還差 ' + (cost - (me.coin || 0)) + ' 枚' };
    giftSheet_().appendRow([new Date(), seat, to, kind, what, msg, cost, '', '', '']);
    bump_();
    return { ok: true, coin: (me.coin || 0) - cost, left: staff ? null : 2 - sentToday };
  } finally { lock.releaseLock(); }
  });
}
// 不雅字詞（擋下自己寫的祝福語）
const BAD_WORDS = ['幹', '靠北', '靠杯', '白痴', '白癡', '智障', '低能', '腦殘', '去死', '垃圾', '廢物', '賤', '婊', '操你', '雞掰', '機掰', '滾', '醜八怪', '肥豬', '死胖子', '笨蛋', '蠢', '神經病', '王八', '他媽', '你媽', '妳媽', 'fuck', 'shit', 'bitch', 'damn', 'stupid', 'idiot', 'loser', 'ugly', 'http', 'www', '.com'];
function badWord_(t) { t = String(t).toLowerCase().replace(/\s/g, ''); return BAD_WORDS.some(function (w) { return t.indexOf(w) >= 0; }); }
// 暫停收禮的人（造型分頁 G 欄填 1）
function noGift_() {
  const sh = avSheet_(), out = {};
  if (sh.getLastRow() > 1 && sh.getLastColumn() >= 7) sh.getRange(2, 1, sh.getLastRow() - 1, 7).getValues().forEach(function (r) { if (String(r[6]) === '1') out[parseInt(r[0], 10)] = true; });
  return out;
}
function giftPref_(seat, block) {
  const sh = avSheet_(), n = sh.getLastRow() - 1;
  if (sh.getRange(1, 7).getValue() !== '暫停收禮') sh.getRange(1, 7).setValue('暫停收禮').setFontWeight('bold');
  let row = 0;
  if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach(function (r, i) { if (parseInt(r[0], 10) === seat) row = i + 2; });
  if (row) sh.getRange(row, 7).setValue(block ? '1' : '');
  else sh.appendRow([seat, '', '', '[]', 0, '[]', block ? '1' : '']);
  return { ok: true, block: !!block };
}
// 收下或退回一份禮物
function giftAct_(seat, row, act) {
  const g = giftRows_().filter(function (x) { return x.row === parseInt(row, 10); })[0];
  if (!g || g.to !== seat) return { ok: false, error: '找不到這份禮物' };
  if (g.opened) return { ok: true, already: true };
  const sh = giftSheet_();
  sh.getRange(g.row, 8, 1, 2).setValues([[new Date(), act === 'reject' ? '退回' : '收下']]);
  bump_();
  return { ok: true, act: act === 'reject' ? 'reject' : 'accept' };
}
// 收禮匣：還沒處理的禮物、自己送出被退回（還沒通知過）的禮物、最近紀錄
function inbox_(seat) {
  const rows = giftRows_(), ro = roster_(), sh = giftSheet_(), now = new Date();
  const nm = function (k) { return ro[k] ? givenName(ro[k]) : k + ' 號'; };
  const items = avItems_(), label = function (w) { const p = w.split(':'), c = items.cats.filter(function (x) { return x.key === p[0]; })[0], it = c && c.items.filter(function (x) { return x.id === p[1]; })[0]; return it ? it.name : w; };
  const fresh = rows.filter(function (g) { return g.to === seat && !g.opened; });
  const back = rows.filter(function (g) { return g.from === seat && g.rejected && !g.told; });
  back.forEach(function (g) { sh.getRange(g.row, 10).setValue(now); });
  const fmt = function (g) { return { id: g.row, at: g.at, from: g.from, fromName: nm(g.from), to: g.to, toName: nm(g.to), kind: g.kind, what: g.what, name: g.kind === 'item' ? label(g.what) : '', msg: g.msg, cost: g.cost, rejected: g.rejected }; };
  return { ok: true, fresh: fresh.map(fmt), back: back.map(fmt), block: !!noGift_()[seat],
    recv: rows.filter(function (g) { return g.to === seat; }).slice(-10).reverse().map(fmt),
    sent: rows.filter(function (g) { return g.from === seat; }).slice(-10).reverse().map(fmt) };
}

// ===================== 寵物養成 =====================
// 「寵物」分頁：座號 | 寵物 | 經驗 | 最後餵食日 | 當天餵食次數 | 最後大餐日
// 帶著的寵物（造型裡的 pet）會跟著你答對的題數長經驗；也可以花 10 代幣餵食（+15 經驗，每天 3 次）。
// 寵物心情看你最近有沒有交卷：今天或昨天有交卷 😊，兩三天沒來 😐，四天以上 😢
const PET_NAME = '寵物';
// 2026-12-23 從 10 等加到 30 等：那時候已經有 15 個學生、26 隻寵物滿等（最高的 4,153 經驗），老師說十等就到頂很無趣。
// 10 等以前一個字都沒動，養好的不會掉級。12 等以後每兩等一個新配件（avatar-items.json 的 pacc，pl＝幾等）、15／20／25／30 等換光環（avatar.js 的 petAura）、
// 滿等之後網頁每 1,000 經驗多畫一顆星。要再加等級，這裡加數字就好，網頁會照這個陣列的長度走
const PET_NEED = [0, 20, 60, 120, 200, 300, 450, 650, 900, 1200, 1500, 1850, 2250, 2700, 3200, 3700, 4250, 4800, 5400, 6000, 6600, 7200, 7800, 8400, 9000, 9600, 10200, 10800, 11400, 12000];   // Lv1–Lv30 需要的累積經驗
const PET_BIG = { lv: 10, cost: 50, xp: 80 };   // 大餐：養到 10 等才吃得下，每隻每天一次
function petLv_(xp) { let lv = 1; for (let i = 1; i < PET_NEED.length; i++) if (xp >= PET_NEED[i]) lv = i + 1; return lv; }
function petSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(PET_NAME);
  if (!sh) { sh = ss.insertSheet(PET_NAME); sh.getRange(1, 1, 1, 5).setValues([['座號', '寵物', '經驗', '最後餵食日', '當天餵食次數']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  if (sh.getMaxColumns() < 6) sh.insertColumnsAfter(sh.getMaxColumns(), 6 - sh.getMaxColumns());
  return sh;
}
function petRows_() {
  const sh = petSheet_(), n = sh.getLastRow() - 1;
  if (n <= 0) return [];
  return sh.getRange(2, 1, n, 6).getValues().map(function (r, i) {
    return { row: i + 2, seat: parseInt(r[0], 10), pet: String(r[1]), xp: Number(r[2]) || 0,
      fedDay: dstr_(r[3]).slice(0, 10), fedN: Number(r[4]) || 0, bigDay: dstr_(r[5]).slice(0, 10) };
  });
}
function petAll_() {   // {座號: {寵物: 經驗}}
  const o = {};
  petRows_().forEach(function (r) { (o[r.seat] = o[r.seat] || {})[r.pet] = r.xp; });
  return o;
}
function myPet_(seat) {
  const sh = avSheet_(), n = sh.getLastRow() - 1;
  let pet = 'none';
  if (n > 0) sh.getRange(2, 1, n, 2).getValues().forEach(function (r) {
    if (parseInt(r[0], 10) === seat) { try { pet = (JSON.parse(String(r[1] || '{}')).pet) || 'none'; } catch (e) {} }
  });
  return pet;
}
function petAdd_(seat, pet, xp, feed) {
  const sh = petSheet_(), today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  const r = petRows_().filter(function (x) { return x.seat === seat && x.pet === pet; })[0];
  if (r) {
    const n = feed ? (r.fedDay === today ? r.fedN + 1 : 1) : r.fedN;
    sh.getRange(r.row, 3, 1, 3).setValues([[r.xp + xp, feed ? "'" + today : (r.fedDay ? "'" + r.fedDay : ''), n]]);
    return r.xp + xp;
  }
  sh.appendRow([seat, pet, xp, feed ? "'" + today : '', feed ? 1 : 0]);
  return xp;
}
function petGain_(seat, right) {
  if (!right) return;
  const pet = myPet_(seat);
  if (pet && pet !== 'none') petAdd_(seat, pet, right, false);
}
function feedPet_(seat, big) { return gate_(seat, function (P) {   // big：大餐
  const lock = lk_();
  lock.waitLock(40000);
  try {
    const pet = myPet_(seat);
    if (!pet || pet === 'none') return { ok: false, error: '你還沒有帶寵物，先到「換造型」選一隻寵物吧！' };
    const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
    const r = petRows_().filter(function (x) { return x.seat === seat && x.pet === pet; })[0];
    const cost = big ? PET_BIG.cost : 10, gain = big ? PET_BIG.xp : 15;
    if (big && petLv_(r ? r.xp : 0) < PET_BIG.lv) return { ok: false, error: '養到 Lv.' + PET_BIG.lv + ' 才吃得下大餐' };
    if (big && r.bigDay === today) return { ok: false, error: '今天吃過大餐了，明天再來！' };
    if (!big && r && r.fedDay === today && r.fedN >= 3) return { ok: false, error: '今天已經餵了 3 次，寵物吃飽了，明天再來！' };
    const p = P[seat] || { coin: 0 };
    if ((p.coin || 0) < cost) return { ok: false, error: big ? '代幣不夠（大餐要 ' + cost + ' 枚）' : '代幣不夠（餵一次要 10 枚）' };
    // 花掉的代幣記在「造型」分頁的已花代幣
    const sh = avSheet_(), n = sh.getLastRow() - 1;
    let row = 0;
    if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach(function (x, i) { if (parseInt(x[0], 10) === seat) row = i + 2; });
    if (row) sh.getRange(row, 5).setValue((p.spent || 0) + cost);
    const xp = petAdd_(seat, pet, gain, !big);
    if (big) {
      const ps = petSheet_();
      if (ps.getRange(1, 6).getValue() !== '最後大餐日') ps.getRange(1, 6).setValue('最後大餐日').setFontWeight('bold');
      ps.getRange(r.row, 6).setValue("'" + today);
    }
    bump_();
    return { ok: true, pet: pet, xp: xp, gain: gain, lv: petLv_(xp), coin: (p.coin || 0) - cost, fedLeft: Math.max(0, (big ? 3 : 2) - (r && r.fedDay === today ? r.fedN : 0)) };
  } finally { lock.releaseLock(); }
}); }

// ===================== 單字對戰（友誼賽） =====================
// 「對戰」分頁：時間 | 挑戰者 | 對手 | 題號 | 挑戰者答對 | 挑戰者秒數 | 對手答對 | 對手秒數 | 狀態 | 已看結果
// 規則：兩人寫同一份 10 題，答對多的贏，一樣多比快。贏的 +15 代幣、輸的 +5、平手各 +10，都是系統給的，沒有人會失去東西。
//       每人每天最多發起 3 場；同一對每天 1 場；對手可以拒絕；2 天內沒應戰就結束（挑戰者拿 5 代幣參加獎）。
const DUEL_NAME = '對戰';
function duelSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(DUEL_NAME);
  if (!sh) { sh = ss.insertSheet(DUEL_NAME); sh.getRange(1, 1, 1, 10).setValues([['時間', '挑戰者', '對手', '題號', '挑戰者答對', '挑戰者秒數', '對手答對', '對手秒數', '狀態', '已看結果']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function duelRows_() {
  const sh = duelSheet_(), n = sh.getLastRow() - 1, now = Date.now();
  if (n <= 0) return [];
  return sh.getRange(2, 1, n, 10).getValues().map(function (r, i) {
    const t = r[0] instanceof Date ? r[0].getTime() : Date.parse(String(r[0])) || now;
    const d = { id: i + 2, t: t, at: Utilities.formatDate(new Date(t), 'Asia/Taipei', 'yyyy-MM-dd HH:mm'), a: parseInt(r[1], 10), b: parseInt(r[2], 10),
      qs: (function () { try { return JSON.parse(String(r[3] || '[]')); } catch (e) { return []; } })(),
      aR: r[4] === '' ? null : Number(r[4]), aS: Number(r[5]) || 0, bR: r[6] === '' ? null : Number(r[6]), bS: Number(r[7]) || 0,
      st: String(r[8] || ''), seen: String(r[9] || '') };
    if (d.st === '' && now - t > 2 * 864e5) d.st = 'expired';
    if (d.aR != null && d.bR != null) {
      d.st = 'done';
      d.win = d.aR !== d.bR ? (d.aR > d.bR ? d.a : d.b) : d.aS !== d.bS ? (d.aS < d.bS ? d.a : d.b) : 0;
    }
    return d;
  });
}
// 每個人從對戰拿到的代幣、勝場、場數
function duelTotals_() {
  const t = {}, T = function (k) { return t[k] = t[k] || { coin: 0, win: 0, n: 0 }; };
  duelRows_().forEach(function (d) {
    if (d.st === 'done') {
      [d.a, d.b].forEach(function (k) { const x = T(k); x.n++; if (d.win === 0) x.coin += 10; else if (d.win === k) { x.coin += 15; x.win++; } else x.coin += 5; });
    } else if ((d.st === 'expired' || d.st === 'declined') && d.aR != null) T(d.a).coin += 5;
  });
  return t;
}
function duelNew_(seat, b) {
  const to = parseInt(b.to, 10), ro = roster_();
  if (!to || !ro[to] || to === TEST_SEAT) return { ok: false, error: '找不到這位同學' };
  if (to === seat) return { ok: false, error: '不能跟自己對戰喔' };
  const qs = (Array.isArray(b.qs) ? b.qs : []).map(function (x) { return parseInt(x, 10); }).filter(function (x, i, a) { return x >= 0 && a.indexOf(x) === i; }).slice(0, 10);
  if (qs.length !== 10) return { ok: false, error: '題目不完整' };
  const key = loadKey_();
  if (qs.some(function (x) { return !key[x]; })) return { ok: false, error: '題目不正確' };
  const lock = lk_();
  lock.waitLock(20000);
  try {
    const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd'), rows = duelRows_();
    const mine = rows.filter(function (d) { return d.a === seat && d.at.slice(0, 10) === today; });
    if (mine.length >= 3) return { ok: false, error: '今天已經發起 3 場對戰了，明天再來！' };
    if (rows.some(function (d) { return d.at.slice(0, 10) === today && ((d.a === seat && d.b === to) || (d.a === to && d.b === seat)); })) return { ok: false, error: '你們今天已經對戰過了' };
    if (rows.filter(function (d) { return d.b === to && d.st === '' && d.aR != null; }).length >= 3) return { ok: false, error: '對方還有 3 場對戰沒打，換個人挑戰吧！' };
    const sh = duelSheet_();
    sh.appendRow([new Date(), seat, to, JSON.stringify(qs), '', '', '', '', '', '']);
    return { ok: true, id: sh.getLastRow() };
  } finally { lock.releaseLock(); }
}
function duelPlay_(seat, b) {
  const lock = lk_();
  lock.waitLock(20000);
  try {
    const d = duelRows_().filter(function (x) { return x.id === parseInt(b.id, 10); })[0];
    if (!d || (d.a !== seat && d.b !== seat)) return { ok: false, error: '找不到這場對戰' };
    if (d.st === 'declined' || d.st === 'expired') return { ok: false, error: '這場對戰已經結束了' };
    const me = d.a === seat ? 'a' : 'b';
    if ((me === 'a' ? d.aR : d.bR) != null) return { ok: false, error: '你已經打過這場了' };
    if (me === 'b' && d.aR == null) return { ok: false, error: '對方還沒打完' };
    const key = loadKey_(), ans = Array.isArray(b.answers) ? b.answers : [];
    let right = 0;
    d.qs.forEach(function (q) {
      const a = ans.filter(function (x) { return parseInt(x[0], 10) === q; })[0];
      if (a && key[q] && key[q][0] === parseInt(a[1], 10)) right++;
    });
    const secs = Math.max(1, Math.min(3600, parseInt(b.secs, 10) || 0));
    const sh = duelSheet_();
    sh.getRange(d.id, me === 'a' ? 5 : 7, 1, 2).setValues([[right, secs]]);
    bump_();
    const res = { ok: true, right: right, secs: secs };
    if (me === 'b') {
      res.done = true; res.other = { right: d.aR, secs: d.aS };
      res.win = right !== d.aR ? (right > d.aR ? seat : d.a) : secs !== d.aS ? (secs < d.aS ? seat : d.a) : 0;
      sh.getRange(d.id, 10).setValue(String(seat));   // 對手當場就看到結果
    }
    return res;
  } finally { lock.releaseLock(); }
}
function duelDecline_(seat, id) {
  const d = duelRows_().filter(function (x) { return x.id === parseInt(id, 10); })[0];
  if (!d || d.b !== seat || d.st !== '') return { ok: false, error: '找不到這場對戰' };
  duelSheet_().getRange(d.id, 9).setValue('declined');
  bump_();
  return { ok: true };
}
// 我的對戰：等我應戰的、我發起還在等的、剛出爐的結果（看過就不再跳）、最近戰績
function duels_(seat) {
  const rows = duelRows_(), ro = roster_(), sh = duelSheet_();
  const nm = function (k) { return ro[k] ? givenName(ro[k]) : k + ' 號'; };
  const fmt = function (d) {
    const meA = d.a === seat;
    return { id: d.id, at: d.at, other: meA ? d.b : d.a, otherName: nm(meA ? d.b : d.a), mine: meA ? d.aR : d.bR, mySecs: meA ? d.aS : d.bS,
      theirs: meA ? d.bR : d.aR, theirSecs: meA ? d.bS : d.aS, st: d.st, win: d.win, iStarted: meA, qs: d.qs };
  };
  const incoming = rows.filter(function (d) { return d.b === seat && d.st === '' && d.aR != null && d.bR == null; });
  const waiting = rows.filter(function (d) { return d.a === seat && d.st === '' && d.aR != null; });
  const unplayed = rows.filter(function (d) { return d.a === seat && d.st === '' && d.aR == null; });
  const fresh = rows.filter(function (d) { return d.st === 'done' && (d.a === seat || d.b === seat) && d.seen.split(',').indexOf(String(seat)) < 0; });
  fresh.forEach(function (d) { sh.getRange(d.id, 10).setValue(d.seen ? d.seen + ',' + seat : String(seat)); });
  const T = duelTotals_()[seat] || { coin: 0, win: 0, n: 0 };
  return { ok: true, incoming: incoming.map(fmt), waiting: waiting.map(fmt), unplayed: unplayed.map(fmt), fresh: fresh.map(fmt),
    recent: rows.filter(function (d) { return (d.a === seat || d.b === seat) && d.st === 'done'; }).slice(-10).reverse().map(fmt),
    stats: T, petNeed: PET_NEED,
    mr: (function () { try { return mroomHall_(seat); } catch (e) { return null; } })(),   // 劇本殺：誰在等人、約了幾點
    team: (function () { try { return teamInfo_(seat); } catch (e) { return null; } })() };   // 三人團的邀請和戰況搭這班車，不用多打一次請求
}

// 商店：用代幣買造型（代幣＝答對題數＋小考過關＋徽章，扣掉已經花掉的）
function buy_(seat, cat, id) {
  const items = avItems_(), c = items.cats.filter(function (x) { return x.key === cat; })[0];
  const it = c && c.items.filter(function (x) { return x.id === id; })[0];
  if (!it || it.s == null) return { ok: false, error: '這個商品不能買' };
  return gate_(seat, function (P) {
  const lock = lk_();
  lock.waitLock(40000);
  try {
    const p = P[seat];
    if (!p) return { ok: false, error: '找不到這個座號' };
    const key = cat + ':' + id, own = (p.own || []).slice();
    if (own.indexOf(key) >= 0) return { ok: true, coin: p.coin, own: own, already: true };
    if (p.coin < it.s) return { ok: false, error: '代幣不夠，還差 ' + (it.s - p.coin) + ' 枚', coin: p.coin };
    own.push(key);
    const sh = avSheet_(), n = sh.getLastRow() - 1;
    let row = 0;
    if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach(function (r, i) { if (parseInt(r[0], 10) === seat) row = i + 2; });
    const spent = (p.spent || 0) + it.s;
    if (row) sh.getRange(row, 4, 1, 2).setValues([[JSON.stringify(own), spent]]);
    else sh.appendRow([seat, JSON.stringify(p.a || items.default), '', JSON.stringify(own), spent]);
    bump_();
    return { ok: true, coin: p.coin - it.s, own: own };
  } finally { lock.releaseLock(); }
  });
}


// ===================== BOSS 戰 =====================
// 每天都能打。每隻的規則都不同（見下面 BOSS-RULES），題目來源寫在 src：
//   jt 寂天（u 單元範圍、j 題型）、day 單字書到今天為止（k 題型）、cloze 寂天克漏字、mine 自己還沒會的字
// 獎勵：每隻每天第一次打贏有代幣和掉寶機會，一天最多 BOSS_PER_DAY 隻；沒有獎勵也能一直打，答對的題照樣算成績。
// 今日懸賞：每天輪一隻（週末兩隻），代幣和掉寶機率加倍，還沒解鎖的人也打得到。
// 解鎖：打倒過幾隻「不同的」BOSS 就開下一區。以前照順序解鎖過的不會被收回（old＝以前要先打倒誰）。老師帳號全開，方便試玩。
// 2026/12/23 以前只有前後 5 隻、規則都一樣、只開週末：五週只有 12 個學生打過，有 8 個人沒看過第三隻以後的 BOSS。
const BOSS_NAME = 'BOSS戰';
const BOSS_PER_DAY = 3;   // 一天最多幾隻有獎勵
const BOSS_PITY = 8;      // 保底：同一隻有獎勵的勝利累積 8 次都沒掉寶，第 8 次一定掉。12/29 以前是 4，掉寶率也是現在的兩倍：101 次掉了 39 件，學生說太容易拿
const BOSS_ZONES = [{ need: 0, name: '草原' }, { need: 2, name: '古堡' }, { need: 5, name: '深淵' }, { need: 8, name: '混沌' }, { need: 11, name: '星界' }, { need: 0, name: '消失的字（故事）' }];
// 難度：用 2026/12 的真實答對率模擬（第一次遇到的題：英翻中 79%、例句 80%、單字書 83%、動詞 81%、克漏字 72%）。
// 答對率前 1/4／中間／後 1/4 的學生各自的勝率：
//   史萊姆王 98／87／54　寶箱怪開滿 62／37／10　不倒翁 99／97／89　遺忘幽靈 80／55／22
//   石像巨人 83／53／22　回音蝙蝠 86／68／36　蛀書怪 85／64／30　暗影巫師 87／66／28
//   三頭蛇 74／43／8　冰霜巨龍 77／19／0　混沌魔王 6／0／0（最強的那幾個約六成）
//   12/25 加的三隻，用 boss_sim.js 現在的答對率（做過和沒做過的題混合，會比上面高一點）：分身菇菇 98／93／63　讀心狐狸 95／86／64　熔岩犀牛 94／79／38
// 改數字以前先跑 tools/boss_sim.js，不要憑感覺調：很多條規則是「連對」，差一題勝率就差很多。
const BOSSES = [
  { id: 'slime', name: '史萊姆王', icon: '🟢', zone: 1, diff: '簡單', rule: 'combo', hp: 20, life: 5, sec: 15, src: 'jt', u: [1, 30], j: ['e'], coin: 10, drop: 10, items: ['pet:crownslime', 'hold:slimewand'] },
  { id: 'mimic', name: '貪吃寶箱怪', icon: '🧰', zone: 1, diff: '簡單', rule: 'greed', hp: 5, need: 3, life: 2, sec: 15, src: 'jt', u: [1, 30], j: ['e', 'c'], prize: [[5, 0], [10, 0], [16, 12], [26, 25], [45, 100]], coin: 16, drop: 12, items: ['pet:minimimic', 'hold:coinbag'] },
  { id: 'tumbler', name: '不倒翁將軍', icon: '🪆', zone: 1, diff: '簡單', rule: 'bounce', hp: 16, life: 2, sec: 25, src: 'day', k: ['word', 'prep'], coin: 12, drop: 10, items: ['pet:tumbler', 'acc:warhelm'] },
  { id: 'memghost', name: '遺忘幽靈', icon: '👻', zone: 1, diff: '普通', rule: 'mine', hp: 16, life: 5, sec: 30, src: 'mine', coin: 15, drop: 11, items: ['pet:memghost', 'hold:lantern'] },
  { id: 'puffcap', name: '分身菇菇', icon: '🍄', zone: 1, diff: '普通', rule: 'swarm', hp: 10, cap: 16, split: 3, sec: 12, src: 'jt', u: [1, 30], j: ['e', 'c'], coin: 15, drop: 11, items: ['pet:puffcap', 'acc:mushcap'] },
  { id: 'golem', name: '石像巨人', icon: '🗿', zone: 2, old: 'slime', diff: '普通', rule: 'armor', hp: 5, need: 3, life: 5, sec: 0, src: 'day', k: ['verb'], u: [1, 30], j: ['g'], coin: 18, drop: 11, items: ['pet:golem', 'acc:runeband'] },
  { id: 'echobat', name: '回音蝙蝠', icon: '🦇', zone: 2, diff: '普通', rule: 'ear', hp: 20, life: 4, sec: 20, src: 'jt', u: [1, 30], j: ['e'], coin: 18, drop: 11, items: ['pet:echobat', 'acc:batphones'] },
  { id: 'bookworm', name: '蛀書怪', icon: '🐛', zone: 2, diff: '普通', rule: 'page', hp: 13, pages: 3, bonus: 3, sec: 0, src: 'cloze', u: [1, 30], coin: 20, drop: 12, items: ['pet:bookworm', 'hold:quill'] },
  { id: 'mindfox', name: '讀心狐狸', icon: '🦊', zone: 2, diff: '普通', rule: 'bet', hp: 20, life: 6, n: 12, think: 15, sec: 10, src: 'jt', u: [1, 30], j: ['e', 'c'], coin: 20, drop: 12, items: ['pet:mindfox', 'hold:crystalball'] },
  { id: 'shadow', name: '自己的影子', icon: '👤', zone: 2, diff: '普通', rule: 'race', hp: 17, goal: 18, lag: 3, quick: 4, sec: 12, src: 'jt', u: [1, 30], j: ['e', 'c'], coin: 20, drop: 12, items: ['scene:shadow', 'pose:shadow'] },
  { id: 'puffer', name: '炸彈河豚', icon: '🐡', zone: 2, diff: '普通', rule: 'bomb', hp: 20, life: 3, sec: 10, src: 'jt', u: [1, 30], j: ['e', 'c'], coin: 20, drop: 12, items: ['pet:puffer', 'pose:boom'] },
  { id: 'wizard', name: '暗影巫師', icon: '🧙', zone: 2, old: 'golem', diff: '困難', rule: 'mist', hp: 15, life: 3, think: 20, sec: 5, src: 'jt', u: [1, 30], j: ['c', 's'], coin: 22, drop: 12, items: ['pet:shadowcat', 'hold:shadowstaff'] },
  { id: 'hydra', name: '三頭蛇', icon: '🐍', zone: 3, diff: '困難', rule: 'heads', hp: 18, heads: [6, 6, 6], life: 3, secs: [15, 12, 9], src: 'jt', u: [1, 30], j: ['e', 'c', 's'], coin: 30, drop: 14, items: ['pet:hydra', 'bg:swamp'] },
  { id: 'rhino', name: '熔岩犀牛', icon: '🦏', zone: 3, diff: '困難', rule: 'guard', hp: 28, life: 4, every: 3, slam: 2, back: 2, sec: 15, src: 'jt', u: [1, 30], j: ['c', 's'], coin: 30, drop: 14, items: ['pet:rhino', 'hold:lavashield'] },
  { id: 'spider', name: '織字蛛后', icon: '🕷️', zone: 3, diff: '困難', rule: 'spell', hp: 18, life: 4, slips: 3, sec: 30, src: 'jt', u: [1, 30], j: ['c'], coin: 30, drop: 14, items: ['pet:spider', 'lay:web'] },
  { id: 'icedragon', name: '冰霜巨龍', icon: '🐉', zone: 3, old: 'wizard', diff: '極難', rule: 'clock', hp: 30, clock: 40, gain: 4, loss: 8, src: 'jt', u: [1, 30], j: ['e', 'c'], coin: 40, drop: 15, items: ['pet:icedragon', 'bg:glacier'] },
  { id: 'chaos', name: '混沌魔王', icon: '😈', zone: 4, old: 'icedragon', diff: '地獄', rule: 'shift', hp: 30, life: 3, src: 'jt', u: [21, 30], j: ['c', 's'],
    ph: [{ rule: 'armor', hp: 4, need: 3 }, { rule: 'mist', hp: 8, think: 20, sec: 5 }, { rule: 'clock', hp: 8, clock: 20, gain: 3, loss: 6, j: ['c'] }, { rule: 'rush', hp: 10, sec: 4, j: ['c'] }], coin: 60, drop: 18, items: ['pet:imp', 'acc:demonhorns'] },
  // 2026-12-28 加的六隻高難度。gen：網頁要夠新才看得到、打得到。dk：每一副牌混哪些題型（e/c/s/g 是寂天，其他是單字書）。fresh：沒做過的題優先。sk：牠壓制技能，一場最多用幾次
  { id: 'siren', name: '深海歌姬', icon: '🧜', zone: 3, gen: 3, diff: '極難', rule: 'dictate', hp: 27, life: 3, slips: 2, more: 3, sec: 30, src: 'jt', u: [1, 30], j: ['c'], coin: 45, drop: 15, items: ['pet:siren', 'acc:pearlcrown'] },
  { id: 'blade', name: '疾風劍聖', icon: '🗡️', zone: 3, gen: 3, diff: '極難', rule: 'haste', hp: 36, life: 3, sec: 10, step: 0.4, min: 3.5, src: 'jt', u: [1, 30], j: ['e', 'c'], fresh: 1, coin: 45, drop: 15, items: ['pet:blade', 'hold:windblade'] },
  { id: 'twins', name: '日月雙子', icon: '🌗', zone: 4, gen: 3, diff: '地獄', rule: 'twin', hp: 36, heads: [18, 18], life: 2, gap: 3, back: 8, sec: 18, src: 'day', u: [1, 30], dk: [['c', 's', 'word', 'phrase'], ['verb', 'cap', 'g', 'prep']], fresh: 1, sk: 2, coin: 60, drop: 18, items: ['pet:twins', 'acc:eclipse'] },
  { id: 'sphinx', name: '獅身人面獸', icon: '🦁', zone: 4, gen: 3, diff: '地獄', rule: 'gates', hp: 8, heads: [1, 1, 1, 1, 1, 1, 1, 1], need: 3, life: 2, sec: 20, src: 'day', u: [1, 30], dk: [['word'], ['phrase'], ['prep'], ['verb'], ['sense'], ['cap'], ['s'], ['c']], fresh: 1, sk: 2, coin: 60, drop: 18, items: ['pet:sphinx', 'bg:pyramid'] },
  { id: 'meteor', name: '隕星巨龍', icon: '☄️', zone: 5, gen: 3, diff: '神話', rule: 'doom', hp: 115, goal: 30, lag: 2, peak: 5, sec: 12, src: 'day', u: [1, 30], dk: [['c', 's', 'word', 'verb']], fresh: 1, sk: 1, coin: 90, drop: 20, items: ['pet:meteor', 'scene:starfall'] },
  { id: 'chronos', name: '時空之王', icon: '⏳', zone: 5, gen: 3, diff: '神話', rule: 'trial', hp: 30, life: 1, pass: 3, sec: 20, src: 'day', u: [1, 30], dk: [['c', 's', 'g', 'word', 'phrase', 'prep', 'verb', 'sense', 'cap']], fresh: 1, sk: 1, coin: 100, drop: 20, items: ['pet:chronos', 'hold:hourglass'] },
  // 2026-12-30 故事「消失的字」裡的六隻（第 6 區）。ch：在第幾章遇到。難度放在中間：劇情要走得下去，所以中段的學生六成以上打得贏。難度用 node tools/boss_sim.js 看
  { id: 'snip', name: '剪刀蟹', icon: '🦀', zone: 6, gen: 4, ch: 1, diff: '簡單', rule: 'snip', hp: 18, life: 5, sec: 30, src: 'jt', u: [1, 30], j: ['e', 'c'], coin: 15, drop: 12, items: ['pet:snip'] },
  { id: 'blink', name: '眨眼貓頭鷹', icon: '🦉', zone: 6, gen: 4, ch: 2, diff: '普通', rule: 'flash', hp: 18, life: 4, read: 0.7, sec: 15, src: 'jt', u: [1, 30], j: ['s'], coin: 18, drop: 12, items: ['pet:blink'] },
  { id: 'muddle', name: '亂序指揮家', icon: '🎼', zone: 6, gen: 4, ch: 3, diff: '普通', rule: 'order', hp: 18, life: 4, slips: 3, sec: 60, src: 'jt', u: [1, 30], j: ['s'], coin: 20, drop: 12, items: ['pet:muddle'] },
  { id: 'mirra', name: '鏡子魔女', icon: '🪞', zone: 6, gen: 4, ch: 4, diff: '普通', rule: 'mirror', hp: 20, life: 4, sec: 25, src: 'jt', u: [1, 30], j: ['e', 's'], coin: 22, drop: 12, items: ['pet:mirra'] },
  { id: 'smudge', name: '墨漬糊糊', icon: '🫧', zone: 6, gen: 4, ch: 5, diff: '普通', rule: 'smear', hp: 18, life: 5, cap: 4, every: 3, sec: 20, src: 'jt', u: [1, 30], j: ['e', 'c'], coin: 22, drop: 12, items: ['pet:smudge'] },
  { id: 'blank', name: '無字王', icon: '👑', zone: 6, gen: 4, ch: 5, diff: '困難', rule: 'shift', hp: 28, life: 5, src: 'jt', u: [1, 30], j: ['e', 's'],
    ph: [{ rule: 'smear', hp: 7, cap: 4, every: 3, sec: 20, j: ['e', 'c'] }, { rule: 'flash', hp: 6, read: 0.7, sec: 15, j: ['s'] }, { rule: 'order', hp: 6, slips: 3, sec: 60, j: ['s'] }, { rule: 'mirror', hp: 9, sec: 25, j: ['e', 's'] }], coin: 45, drop: 15, items: ['pet:blank'] }
];
// BOSS-RULES-START
// 每隻 BOSS 的規則。docs/index.html 和 apps-script/Code.gs 各有一份，一個字都不能不同（check_bank.py 會比對）：
// 網頁打到一半就要知道輸贏，伺服器收到作答再從頭算一次；兩邊算法不同就會變成「網頁說贏、伺服器說輸」。
// 平日但不上課的日子（國定假日、寒假），起訖都算，週六日不用列。OFFX 是老師在「設定」分頁另外填的「停課日」
const OFFDAYS = ['2026-12-25', '2027-01-01', '2027-01-21~2027-02-10', '2027-03-01', '2027-04-05~2027-04-06', '2027-04-30', '2027-06-09'], OFFX = [];
function offDay(d) {
  const w = new Date(d + 'T00:00:00Z').getUTCDay();
  return w === 0 || w === 6 || OFFDAYS.concat(OFFX).some(function (x) { const a = x.split('~'); return d >= a[0] && d <= (a[1] || a[0]); });
}
// bossNew 開局；bossStep 每答一題叫一次，h＝{ok 答對, ms 花了幾毫秒, q 題號, w 單字, x 各隻自己的用途}。S.over 變成 win／lose 就結束。
function bossNew(B) {
  const S = { hp: B.hp, max: B.hp, life: B.life || 0, right: 0, wrong: 0, slip: 0, n: 0, run: 0, part: 0, lv: 0, t: B.clock || 0, m: {}, heads: (B.heads || []).slice(), k: 0, sub: null, over: '', ev: {} };
  if (B.ph) S.sub = bossNew(Object.assign({ life: B.life }, B.ph[0]));
  return S;
}
function bossStep(B, S, h) {
  if (S.over) return S;
  const ev = S.ev = {}, r = B.rule;
  const hit = function (d) { ev.dmg = (ev.dmg || 0) + d; S.hp = Math.max(0, S.hp - d); }, hurt = function () { ev.hurt = 1; S.life--; };
  S.n++;
  if (h.ok) { S.right++; S.run++; } else { S.wrong++; S.slip++; S.run = 0; }
  if (r === 'combo') {            // 連對 3 題起每下 2 滴，6 題起每下 3 滴
    if (h.ok) hit(S.run >= 6 ? 3 : S.run >= 3 ? 2 : 1); else hurt();
  } else if (r === 'greed') {     // 每答對 need 題升一級；心用完，前面的全部吐回去
    if (!h.ok) { hurt(); if (S.life <= 0) S.lv = 0; } else if (++S.part >= B.need) { S.part = 0; S.lv++; ev.up = 1; hit(1); }
  } else if (r === 'bounce') {    // 第一次答錯只會彈回來，同一題再錯才扣心
    if (h.ok) hit(1); else if (S.m[h.q]) hurt(); else { S.m[h.q] = 1; ev.back = 1; }
  } else if (r === 'mine') {      // 每個字要答對 2 次；答錯，那個字從頭來
    if (h.ok) { S.m[h.w] = (S.m[h.w] || 0) + 1; ev.half = S.m[h.w] < 2; hit(1); } else { S.hp += S.m[h.w] || 0; S.m[h.w] = 0; hurt(); }
  } else if (r === 'armor') {     // 連對 need 題才敲碎一層；答錯，裂痕就補回去
    if (!h.ok) { S.part = 0; hurt(); } else if (++S.part >= B.need) { S.part = 0; ev.crash = 1; hit(1); }
  } else if (r === 'ear') {       // 用聽的 2 滴；看了字（x＝1）只有 1 滴
    if (h.ok) { if (h.x) S.slip++; hit(h.x ? 1 : 2); } else hurt();
  } else if (r === 'page') {      // 一頁 5 格，每格 1 滴，整頁全對再加 bonus 滴；沒有心，頁數用完就結束
    if (h.ok) { S.part++; hit(1); }
    if (S.n % 5 === 0) { if (S.part === 5) { ev.page = 1; hit(B.bonus); } S.part = 0; if (S.hp > 0 && S.n >= B.pages * 5) S.over = 'lose'; }
  } else if (r === 'heads') {     // x＝打第幾顆頭
    if (h.ok) { S.heads[h.x]--; ev.cut = S.heads[h.x] <= 0 ? 1 : 0; hit(1); } else hurt();
  } else if (r === 'clock') {     // 時間就是血：答對加 gain 秒，答錯扣 loss 秒
    S.t -= h.ms / 1000;
    if (S.t > 0) { if (h.ok) { S.t = Math.min(B.clock, S.t + B.gain); hit(1); } else { S.t -= B.loss; ev.cold = 1; } }
    if (S.hp > 0 && S.t <= 0) { S.t = 0; S.over = 'lose'; }
  } else if (r === 'shift') {     // 變身：每個階段有自己的規則，心共用
    const P = B.ph[S.k], Q = S.sub;
    const q0 = Q.hp; Q.life = S.life; bossStep(P, Q, h); Object.assign(ev, Q.ev); S.life = Q.life; S.hp = Math.max(0, S.hp - Math.max(0, q0 - Q.hp));   // 一下打 2、3 滴的規則，這一段只剩 1 滴的時候，多的不算到下一段
    if (Q.over === 'lose') S.over = 'lose';
    else if (Q.over === 'win' && S.k < B.ph.length - 1) { S.k++; S.sub = bossNew(Object.assign({ life: S.life }, B.ph[S.k])); ev.shift = 1; }
  } else if (r === 'raid') {      // 三人團的一次出戰：打滿 n 題就換人。x＝1 是隊友留下的破綻
    if (!h.ok) hurt();
    else if (h.x) { ev.weak = 1; hit(B.weak); }
    else if (B.job === 'front') hit(S.run >= 3 ? 2 : 1);                                       // 前鋒：連對 3 題起每下 2 滴
    else if (B.job === 'bow') { ev.quick = h.ms <= B.quick * 1000 ? 1 : 0; hit(ev.quick ? 2 : 1); }   // 射手：quick 秒內答對打 2 滴
    else if (++S.part >= 3) { S.part = 0; ev.crash = 1; hit(B.big); } else hit(1);             // 軍師：每答對 3 題（不用連續）放一次大招
    if (S.n >= B.n) S.over = 'end';
  } else if (r === 'duel') {      // 聖獸出擊：x＝用第幾招，每招的傷害不一樣；連對 3 題起每一下多 1 點。打滿 n 題就收兵
    S.m[h.x] = (S.m[h.x] || 0) + 1;
    if (h.ok) { ev.hot = S.run >= 3 ? 1 : 0; hit(B.mv[h.x].d + ev.hot); } else hurt();
    if (S.n >= B.n) S.over = 'end';
  } else if (r === 'swarm') {     // 分身：場上有幾隻就是幾滴血；連對 4 題那一下清掉 2 隻，答錯多長 split 隻，滿 cap 隻就輸。沒有心
    if (h.ok) hit(S.run % 4 === 0 ? 2 : 1); else { ev.split = B.split; S.hp += B.split; if (S.hp >= B.cap) S.over = 'lose'; }
  } else if (r === 'bet') {       // x＝有多確定（1–3）：答對打 x 滴，答錯少 x 顆心；n 題內沒打倒就讓牠溜走
    const d = Math.max(1, Math.min(3, h.x || 1));
    if (h.ok) hit(d); else { ev.hurt = d; S.life -= d; }
    if (S.hp > 0 && S.n >= B.n) S.over = 'lose';
  } else if (r === 'guard') {     // x＝1 舉盾、不然就是攻擊；每 every 題牠衝撞一次，有盾擋下來還能反擊，沒盾少 slam 顆心。答錯那一招沒用，還少 1 顆心
    if (!h.ok) hurt(); else if (h.x === 1) { S.part = 1; ev.shield = 1; } else hit(2);
    if (S.hp > 0 && S.n % B.every === 0) { if (S.part) { S.part = 0; ev.block = 1; hit(B.back); } else { ev.slam = B.slam; ev.hurt = 1; S.life -= B.slam; } }
  } else if (r === 'race') {      // 跟影子賽跑：血＝離終點幾步，part＝影子走了幾步。quick 秒內答對走 2 步；影子每題走 1 步，答錯就讓牠衝 lag 步
    if (h.ok) { ev.fast = h.ms <= B.quick * 1000 ? 1 : 0; hit(ev.fast ? 2 : 1); }
    S.part += h.ok ? 1 : B.lag;
    if (S.hp > 0 && S.part >= B.goal) { S.part = B.goal; S.over = 'lose'; }
  } else if (r === 'bomb') {      // 引信剩越少才答對，打越痛：剩 2 秒內 4 滴、5 秒內 2 滴，不然 1 滴。答錯或炸到自己少 1 顆心
    const left = B.sec - h.ms / 1000;
    if (h.ok) { ev.boom = left <= 2 ? 4 : left <= 5 ? 2 : 1; hit(ev.boom); } else hurt();
  } else if (r === 'spell') {     // 拼字：一次拼對 2 滴；中間點錯過（x＝1）只有 1 滴
    if (h.ok) hit(h.x ? 1 : 2); else hurt();
  } else if (r === 'dictate') {   // 聽寫：只有聲音，自己拼。x 是用了哪些幫忙加起來：1 看過中文、2 點錯過。都沒有 3 滴、有一樣 2 滴、兩樣都有 1 滴
    if (h.ok) { if (h.x % 2) S.slip++; hit(h.x === 3 ? 1 : h.x ? 2 : 3); } else hurt();
  } else if (r === 'haste') {     // 越打越快：每連對一題，下一題的時間少 step 秒，最少 min 秒（網頁計時）；連對 5 題起一下 2 滴、10 題起 3 滴
    if (h.ok) hit(S.run >= 10 ? 3 : S.run >= 5 ? 2 : 1); else hurt();
  } else if (r === 'twin') {      // 日月雙子：x＝打哪一個。這題和上一題打不同的那個、而且都答對，就打 2 滴。先倒一個之後，gap 題內沒把另一個也打倒，牠會帶著 back 滴血站起來
    if (h.ok) {
      const d = Math.min(S.heads[h.x], S.run > 1 && S.m.last !== h.x ? 2 : 1);
      S.heads[h.x] -= d; hit(d); if (d > 1) ev.duo = 1;
      if (!S.heads[h.x] && S.hp > 0) { ev.cut = 1; S.part = B.gap + 1; }
    } else hurt();
    S.m.last = h.x;
    if (S.part && S.hp > 0 && !--S.part) { const i = S.heads[0] > 0 ? 1 : 0; S.heads[i] = B.back; S.hp += B.back; ev.rise = B.back; }
  } else if (r === 'gates') {     // 八道門：x＝哪一道，每道門一種題型，連對 need 題才會開；答錯少 1 顆心，那道門要從頭來
    if (!h.ok) { S.m[h.x] = 0; hurt(); } else if ((S.m[h.x] = (S.m[h.x] || 0) + 1) >= B.need) { S.heads[h.x] = 0; ev.cut = 1; hit(1); }
  } else if (r === 'doom') {      // 隕石：每題近 1 格，答錯多近 lag 格，滿 goal 格就撞上來。連對幾題，這一下就打幾滴（最多 peak 滴）。沒有心
    if (h.ok) hit(Math.min(B.peak, S.run));
    S.part += h.ok ? 1 : 1 + B.lag;
    if (S.hp > 0 && S.part >= B.goal) { S.part = B.goal; S.over = 'lose'; }
  } else if (r === 'trial') {     // 時空之王：只有一顆心。x＝1 是時光倒流，跳過這一題，不算答錯，一共 pass 次
    if (h.ok) hit(1); else if (h.x === 1 && S.part < B.pass) { S.part++; S.wrong--; ev.skip = 1; } else hurt();
  } else if (r === 'smear') {     // 墨漬：part＝有幾格墨漬蓋在字上。乾淨的時候答對打 2 滴，有墨漬只有 1 滴，但是擦掉一格；答錯多 2 格、少 1 顆心。每 every 題牠自己再噴一口，最多 cap 格
    if (h.ok) { hit(S.part ? 1 : 2); if (S.part) S.part--; } else { S.part = Math.min(B.cap, S.part + 2); hurt(); }
    if (S.n % B.every === 0 && S.part < B.cap) { S.part++; ev.ink = 1; }
  } else if (r === 'snip') {      // 刪去法：x＝剪掉幾個錯的選項才收手。剪 1 個打 1 滴、2 個打 2 滴，3 個全剪掉打 4 滴；剪到正確答案，這一題全部白剪，還少 1 顆心
    if (h.ok) hit(h.x >= 3 ? 4 : h.x === 2 ? 2 : 1); else hurt();
  } else if (r === 'flash') {     // 題目只亮幾秒：記在腦子裡答對打 2 滴，再看一眼（x＝1）只有 1 滴
    if (h.ok) hit(h.x ? 1 : 2); else hurt();
  } else if (r === 'order') {     // 把句子排回去：一次排對打 3 滴，中間點錯過（x＝1）只有 1 滴
    if (h.ok) hit(h.x ? 1 : 3); else hurt();
  } else if (r === 'mirror') {    // 真假：鏡子裡是真的，看得出來打 1 滴；是假的，看出來又說得出正確的（x＝1）打 3 滴
    if (h.ok) hit(h.x ? 3 : 1); else hurt();
  } else if (r === 'tower') {     // 試煉之塔：每層 per 題，lv＝過了幾層。每層第一題的 x 是剛選的祝福：1 補心、2 護盾（這兩個每 3 層才選得到，m.big）、5 捷徑（只要 2 題）、6 挑戰（全對多爬一層）、8 羽毛（守門層答錯只少 1 顆心，用一次）、10 繃帶（接下來兩層，每層全對就補一顆心），其他只影響網頁
    const sky = S.lv >= B.top, gate = sky || (S.lv + 1) % (B.gate || 5) === 0, big = !sky && (S.m.big || (B.more && S.n === 1));   // 守門層，錯一題少 2 顆心；塔頂以上（雲外）每一層都是，而且補不了心。big＝補心、護盾選得到：每 3 層一次，還有出發前那一次
    if (!S.part) {
      S.m.cut = S.m.bet = S.m.bad = 0;
      if (h.x === 1 && big) S.life = Math.min(B.cap, S.life + 1); else if (h.x === 2 && big) S.m.sh = 1; else if (h.x === 5) S.m.cut = 1; else if (h.x === 6) S.m.bet = 1; else if (h.x === 8) S.m.fe = 1; else if (h.x === 10 && !sky) S.m.ban = 2;
    }
    if (!h.ok) { S.m.bad = 1; if (S.m.sh) { S.m.sh--; ev.block = 1; } else { hurt(); if (gate) { if (S.m.fe) { S.m.fe = 0; ev.fe = 1; } else S.life--; } } }
    else if (B.regen && !sky && S.run % B.regen === 0 && S.life < B.cap) { S.life++; ev.heal = 1; }   // 連擊週：連對 regen 題長回一顆心
    if (++S.part >= (S.m.cut ? 2 : B.per) && S.life > 0) { S.part = 0; S.lv++; ev.up = 1; S.m.fl = (S.m.fl || 0) + 1; S.m.big = S.m.fl % 3 ? 0 : 1; if (S.m.ban) { S.m.ban--; if (!S.m.bad && !sky && S.life < B.cap) { S.life++; ev.heal = 1; } } if (S.m.bet && !S.m.bad) { S.lv++; ev.jump = 1; } if (B.sky && S.lv >= B.top && !S.m.crown) S.m.crown = ev.crown = 1; if (S.lv >= (B.sky || B.top)) { S.lv = B.sky || B.top; S.over = 'win'; } }   // 有 sky：登頂以後可以選擇繼續爬到 sky 層
  } else if (h.ok) hit(1); else hurt();   // 一般：答對 1 滴，答錯 1 顆心
  if (!S.over) { if (S.hp <= 0) S.over = 'win'; else if (B.life && S.life <= 0) S.over = 'lose'; }
  return S;
}
function bossStar(S) { return S.slip === 0 ? 3 : S.slip <= 2 ? 2 : 1; }
function duelHit(B, S, stage, mul) { const d = B.hp - S.hp; return d ? Math.round(d * mul) + stage : 0; }   // 一次出擊算多少攻勢：打到的 × 還手加成，聖獸每高一階再多 1 點
// ---------- 挑戰條件（12/29） ----------
// 打倒過的 BOSS，下次開打前可以自己加條件，一次加幾個都可以；打贏，每個條件第一次拿一枚挑戰獎章。
// bossMods：這一隻可以加哪些（沒有心的不能加「一顆心」，本來就越來越快的不能加「快手」…）。bossMod：把數字改成加了條件的樣子。
const MODS = [['one', '一顆心', '💔', '只有一顆心，錯一題就結束'], ['fast', '快手', '⏩', '時間只剩六成'], ['tank', '厚血', '🛡️', '牠的血變多，差不多一倍半'], ['dark', '蒙眼', '🙈', '先想好答案才看得到選項，打開後 5 秒內選'], ['bare', '空手', '✊', '不能用角色的技能']];
function bossMods(B) {
  const any = function (s) { return s.split(' ').indexOf(B.rule) >= 0; };
  return MODS.map(function (m) { return m[0]; }).filter(function (k) {
    return k === 'one' ? B.life > 1 && !any('bet')
      : k === 'fast' ? any('combo greed bounce mine ear swarm mist bet heads guard race clock spell dictate twin gates trial smear snip order mirror')
      : k === 'tank' ? any('combo bounce armor ear page swarm mist bet heads guard race bomb clock spell dictate haste twin trial smear snip flash order mirror')
      : k === 'dark' ? any('combo greed bounce mine armor swarm heads guard twin gates doom trial')
      : !any('page');
  });
}
function bossMod(B, M) {
  if (!M || !M.length) return B;
  const on = function (k) { return M.indexOf(k) >= 0; }, r = B.rule, b = Object.assign({}, B, { mod: M.slice() }), up = function (n) { return Math.ceil(n * 1.5); }, sum = function (L) { return L.reduce(function (a, x) { return a + x; }, 0); };
  const cut = function (n) { return n ? Math.max(4, Math.round(n * 0.6)) : n; };
  if (on('dark')) { b.dark = 5; b.think = Math.max(12, B.sec || 20); }
  if (on('one')) b.life = 1;
  if (on('fast')) { b.think = cut(b.think); if (r === 'clock') b.clock = cut(B.clock); else if (r !== 'mist') b.sec = cut(B.sec); if (B.secs) b.secs = B.secs.map(cut); }
  if (on('tank')) {
    if (r === 'race') { b.hp += 8; b.goal += 8; } else if (r === 'swarm' || r === 'page') b.hp += 4;   // 分身菇菇：一開始就長了很多朵。蛀書怪：一共只有 15 格，不能加太多
    else if (B.heads) { b.heads = B.heads.map(up); b.hp = sum(b.heads); } else { b.hp = up(B.hp); if (r === 'bet') b.n = up(B.n); }
  }
  if (on('bare')) b.bare = 1;
  return b;
}
// ---------- 備戰（2027/1/2） ----------
// 打輸之後，把這一場答錯的都弄懂（成績頁那張「弄懂」），下一場同一隻會輕鬆一點。有心的多一顆心，沒有心的放寬別的數字。打一場就用掉，不能跟挑戰條件一起用。
function bossPrep(B) {
  const r = B.rule, b = Object.assign({}, B, { prep: 1 });
  if (r === 'swarm') b.cap += 4; else if (r === 'race') b.goal += 3; else if (r === 'clock') b.clock += 10; else if (r === 'doom') b.goal += 5; else if (r === 'page') b.hp -= 2; else if (r === 'trial') b.pass += 2; else b.life = (B.life || 0) + 1;
  return b;
}
const PREP_T = { swarm: '牠要多長 4 朵才算輸', race: '影子要多走 3 步', clock: '一開始多 10 秒', doom: '隕石遠了 5 格', page: '牠少 2 滴血', trial: '時光倒流多 2 次' };
// ---------- 三人團 ----------
// 一次出戰走 bossStep 的 raid，傷害＝B.hp－S.hp。整隻還剩多少血每次都從頭算：log＝[{s 座號, j 位置, d 傷害, day 日期}]，照先後順序。
function raidDays(a, b) {   // a 的隔天到 b，有幾個上課日
  let n = 0;
  for (let t = Date.parse(a + 'T00:00:00Z') + 864e5; t <= Date.parse(b + 'T00:00:00Z'); t += 864e5) if (!offDay(new Date(t).toISOString().slice(0, 10))) n++;
  return n;
}
// 回傳 {left 剩幾滴, part 巨人的三個零件, who 出過手的座號, hit 每次出戰實際扣幾滴, extra 其中多少是合體技, grow 樹精一共長回幾滴, over 倒了沒}
function raidState(B, log, today) {
  const J = ['front', 'bow', 'sage'], R = { max: B.hp, left: B.hp, part: null, who: [], hit: [], extra: [], grow: 0, over: 0 }, seen = {}, did = {};
  let last = '';
  if (B.trait === 'part') R.part = { front: B.hp / 3, bow: B.hp / 3, sage: B.hp / 3 };
  const night = function (d) {   // 樹精：每過一個上課日長回 grow 滴，不會超過原本的血量
    if (B.trait === 'grow' && last && d > last) { const h = Math.min(R.max - R.left, raidDays(last, d) * B.grow); R.left += h; R.grow += h; }
    if (d > last) last = d;
  };
  log.forEach(function (x) {
    if (R.over) { R.hit.push(0); R.extra.push(0); return; }
    night(x.day);
    const was = R.left;
    let extra = 0;
    if (R.who.indexOf(x.s) < 0) R.who.push(x.s);
    did[x.j] = 1;
    if (B.trait === 'sync') {   // 章魚：同一天三個人都出過手，第三個人那一次多打 sync 滴（一天一次）
      const t = seen[x.day] = seen[x.day] || {}, n = Object.keys(t).length;
      t[x.s] = 1;
      if (n === 2 && Object.keys(t).length === 3) extra = B.sync;
    }
    if (R.part) {   // 巨人：先拆自己負責的零件；多出來的傷害一半拿去幫隊友，打剩最多的那個
      const own = Math.min(R.part[x.j], x.d);
      let help = Math.ceil((x.d - own) / 2);
      R.part[x.j] -= own;
      while (help > 0) {
        const k = J.slice().sort(function (a, b) { return R.part[b] - R.part[a]; })[0], h = Math.min(R.part[k], help);
        if (!h) break;
        R.part[k] -= h; help -= h;
      }
      R.left = R.part.front + R.part.bow + R.part.sage;
    } else R.left = Math.max(0, R.left - x.d - extra);
    if (!R.left && R.who.length < 3) {   // 三個人都出過手才倒得下：留 1 滴給還沒出手的人
      R.left = 1;
      if (R.part) R.part[J.filter(function (k) { return !did[k]; })[0] || x.j] = 1;
    }
    R.hit.push(was - R.left); R.extra.push(extra);
    if (!R.left) R.over = 1;
  });
  if (!R.over && today) night(today);
  return R;
}
// BOSS-RULES-END
function bossSheet_() {
  const ss = ss_(), H = ['時間', '座號', 'BOSS', '結果', '答對', '答錯', '秒數', '掉落', '代幣', '星星', '備註'];
  let sh = ss.getSheetByName(BOSS_NAME);
  if (!sh) { sh = ss.insertSheet(BOSS_NAME); sh.setFrozenRows(1); }
  if (sh.getLastColumn() < H.length) sh.getRange(1, 1, 1, H.length).setValues([H]).setFontWeight('bold');
  return sh;
}
function bossRows_() {
  const sh = bossSheet_(), n = sh.getLastRow() - 1;
  if (n <= 0) return [];
  return sh.getRange(2, 1, n, 11).getValues().map(function (r) {
    const t = r[0] instanceof Date ? r[0] : new Date(String(r[0])), win = String(r[3]) === 'win', miss = Number(r[5]) || 0;
    return { day: isNaN(t) ? '' : fmt_(t, 'yyyy-MM-dd'), seat: parseInt(r[1], 10), boss: String(r[2]), win: win, drop: String(r[7] || ''), coin: Number(r[8]) || 0,
      star: Number(r[9]) || (win ? miss === 0 ? 3 : miss <= 2 ? 2 : 1 : 0),   // 以前沒有記星星，用答錯幾題換算
      md: String(r[2]).indexOf('mod:') === 0 ? MODS.filter(function (m) { return String(r[10]).indexOf(m[1]) >= 0; }).map(function (m) { return m[0]; }) : null,   // 挑戰獎章：一列記這次新拿到哪幾枚
      help: String(r[10] || '').indexOf('來幫忙') >= 0 };                        // 三人團：這週領過獎勵還來幫忙的
  });
}
function bossTotals_() {
  const t = {};
  bossRows_().forEach(function (r) {
    const x = t[r.seat] = t[r.seat] || { coin: 0, drops: [] };
    x.coin += r.coin;
    if (r.drop && r.drop.indexOf(':') > 0 && x.drops.indexOf(r.drop) < 0) x.drops.push(r.drop);
  });
  return t;
}
function bossOf_(id) { return BOSSES.filter(function (b) { return b.id === id; })[0]; }
// 今日懸賞：照日期輪流，全校同一隻。遺忘幽靈要有錯過的字才打得到、混沌和星界（第 4、5 區）太難，都不排
function bossStars_(d) {
  const o = BOSSES.filter(function (b) { return b.rule !== 'mine' && b.zone < 4; }).map(function (b) { return b.id; });
  const n = Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5), k = (n * 4 + 3) % o.length;   // 一次跳 4 隻，連續幾天不會都是同一區的。4 和隻數（17）不能有公因數，不然有些會永遠輪不到
  return weekday_(d) >= 6 ? [o[k], o[(k + 2) % o.length]] : [o[k]];
}
function bossState_(seat, rows) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), S = { beat: {}, star: {}, drops: [], dry: {}, spent: {}, md: {}, used: 0, won: 0 };
  rows.forEach(function (r) {
    if (r.seat !== seat) return;
    if (r.md) { const k = r.boss.slice(4); S.md[k] = (S.md[k] || []).concat(r.md); return; }
    if (r.win) { S.beat[r.boss] = (S.beat[r.boss] || 0) + 1; S.star[r.boss] = Math.max(S.star[r.boss] || 0, r.star); }
    if (r.win && r.coin) S.dry[r.boss] = (S.dry[r.boss] || 0) + (r.day < '2026-12-30' ? 2 : 1);   // 上次掉寶之後，又有幾次「有獎勵的勝利」。保底從 4 改成 8 那天以前的，一次算兩次，才不會白打
    if (r.drop && r.drop.indexOf(':') > 0) { S.drops.push(r.drop); S.dry[r.boss] = 0; }
    if (r.day !== today) return;
    if (r.coin && bossOf_(r.boss)) S.used++;   // 三人團的獎勵另外算，不佔一天 3 隻的名額
    // 寶箱怪不管拿走還是被咬，今天的機會都用掉了：不然被咬了重來就好，「見好就收」就沒意義
    if (r.coin || (bossOf_(r.boss) || {}).rule === 'greed') S.spent[r.boss] = 1;
  });
  S.won = BOSSES.filter(function (b) { return S.beat[b.id]; }).length;
  S.left = Math.max(0, BOSS_PER_DAY - S.used);
  return S;
}
function bossUnlocked_(seat, B, S, stars) {
  return S.won >= BOSS_ZONES[B.zone - 1].need || !!S.beat[B.id] || (B.old && !!S.beat[B.old]) || stars.indexOf(B.id) >= 0 || seat === TEST_SEAT || isStaff_(seat);
}
function modCoin_(B) { return 5 + 5 * (B.zone > 5 ? 2 : B.zone); }   // 一枚挑戰獎章多少代幣：每個條件一輩子一次，不佔一天 3 隻的名額
const BOSS_OLD = { ok: false, error: 'BOSS 戰改版了，請重新整理網頁再打！' };   // 還開著舊網頁的人：舊網頁不懂新規則，打了會算錯
function bossInfo_(seat, b) {
  if (!b || b.v !== 2) return BOSS_OLD;
  const rows = bossRows_(), S = bossState_(seat, rows), today = fmt_(new Date(), 'yyyy-MM-dd'), stars = bossStars_(today);
  const top = {};   // 每隻被打倒幾次（全校）
  rows.forEach(function (r) { if (r.win) top[r.boss] = (top[r.boss] || 0) + 1; });
  return { ok: true, v: 2, prep: 1, day: today, star: stars, perDay: BOSS_PER_DAY, left: S.left, pityN: BOSS_PITY, zones: BOSS_ZONES.slice(0, b.g >= 4 ? 6 : b.g >= 3 ? 5 : 4), won: S.won,
    bosses: BOSSES.filter(function (x) { return !x.gen || b.g >= x.gen; }).map(function (x) {   // 還開著舊網頁的人看不到新的：舊網頁沒有牠的規則
      return Object.assign({}, x, { items: x.items.map(function (k) { return { key: k, got: S.drops.indexOf(k) >= 0 }; }),
        beat: S.beat[x.id] || 0, best: S.star[x.id] || 0, spent: !!S.spent[x.id], md: S.md[x.id] || [], mc: modCoin_(x), kills: top[x.id] || 0, unlocked: bossUnlocked_(seat, x, S, stars), pity: BOSS_PITY - (S.dry[x.id] || 0) });
    }) };
}
// 首頁的「今日懸賞」卡片用，不用另外讀試算表
function bossToday_() { return { v: 2, gen: 4, star: bossStars_(fmt_(new Date(), 'yyyy-MM-dd')).map(bossOf_), raid: RAIDS.map(function (b) { return { id: b.id, name: b.name }; }) }; }
// 遺忘幽靈的字：最後一次作答是錯的，最近錯的排前面
function bossMine_(seat) { return { ok: true, words: badFor_(seat).slice(-80).reverse() }; }
// 題目有沒有在這隻的範圍裡
function bossSrcOk_(B, q, e, today) {
  const jt = q >= 50000 && q < 60000, u = parseInt(String(e[2] || '').replace(/^U/, ''), 10), day = q < 6061 || (q >= 40000 && q < 50000) || q >= 70000;
  if (B.src === 'mine') return jt || day;
  if (B.src === 'cloze') return q >= 6061 && q < 40000;
  if (jt) return !!B.u && u >= B.u[0] && u <= B.u[1];
  return B.src === 'day' && day && Number(e[2]) <= today + 1;   // 多給一天：學生的裝置時間可能快一點
}
function bossFight_(seat, b) {
  if (b.v !== 2) return BOSS_OLD;
  const B0 = bossOf_(String(b.boss || ''));
  if (!B0) return { ok: false, error: '找不到這隻 BOSS' };
  const can = bossMods(B0), M = (Array.isArray(b.mod) ? b.mod : []).map(String).filter(function (k, i, L) { return can.indexOf(k) >= 0 && L.indexOf(k) === i; }), B = M.length ? bossMod(B0, M) : b.prep ? bossPrep(B0) : B0;   // 加了條件或備戰：數字跟著變，下面照變過的重打一次
  if (B.gen && !(b.g >= B.gen)) return BOSS_OLD;
  const log = (Array.isArray(b.log) ? b.log : []).slice(0, 300), id = function (a) { return parseInt(a[0], 10); };
  if (!log.length) return { ok: false, error: '沒有作答資料' };
  let key = loadKey_();
  if (log.some(function (a) { return !key[id(a)]; })) key = loadKey_(true);   // 題庫剛加新題：重新抓答案檔
  const today = fmt_(new Date(), 'yyyy-MM-dd'), dayIdx = Math.round((Date.parse(today + 'T00:00:00Z') - Date.UTC(2026, 10, 13)) / 864e5);
  // 照順序重打一次，規則和網頁是同一份
  const S = bossNew(B), done = {}; let ms = 0;
  for (let k = 0; k < log.length && !S.over; k++) {
    const q = id(log[k]), e = key[q], t = Math.max(0, Math.min(600000, parseInt(log[k][2], 10) || 0)), ch = parseInt(log[k][1], 10); let x = parseInt(log[k][3], 10) || 0;
    if (B.rule === 'trial' && ch >= 0) x = 0;   // 有選答案就不算時光倒流
    if (!e || !bossSrcOk_(B, q, e, dayIdx)) return { ok: false, error: '題目不在範圍內' };
    if (done[q] && B.rule !== 'mine') return { ok: false, error: '題目重複' };   // 不倒翁：答錯的會再來，答對過的不會
    if (S.heads.length && !(S.heads[x] > 0)) return { ok: false, error: '這個已經打倒了，換一個打' };
    const ok = e[0] === parseInt(log[k][1], 10);
    if (ok || B.rule !== 'bounce') done[q] = 1;
    ms += t;
    bossStep(B, S, { ok: ok, ms: t, q: q, w: String(e[1]), x: x });
  }
  const raw = parseInt(b.secs, 10) || 0, secs = Math.max(1, Math.min(3600, raw));
  const took = B.rule !== 'greed' ? 0 : S.over === 'win' ? S.lv : b.take && !S.over && S.part === 0 ? S.lv : 0;   // 寶箱怪：帶走第幾級
  const win = B.rule === 'greed' ? took >= 3 : S.over === 'win';
  if ((win || took) && (secs < S.right * 1.5 || ms > raw * 1000 + 5000)) return { ok: false, error: '作答時間不合理' };
  const lock = lk_();
  lock.waitLock(20000);
  try {
    const st = bossState_(seat, bossRows_()), stars = bossStars_(today), hot = stars.indexOf(B.id) >= 0;
    if (!bossUnlocked_(seat, B, st, stars)) return { ok: false, error: '這隻還沒解鎖，先去打別隻吧！' };
    const why = st.spent[B.id] ? 'today' : !st.left ? 'max' : '';   // 為什麼這次沒有獎勵
    let drop = '', coin = 0, bonus = 0, star = win ? (B.rule === 'greed' ? took - 2 : bossStar(S)) : 0;
    if ((win || took) && !why) {
      const P = took ? B.prize[took - 1] : [B.coin, B.drop], mul = hot ? 2 : 1;
      coin = P[0] * mul;
      const left = B.items.filter(function (x) { return st.drops.indexOf(x) < 0; });   // 這些東西只有 BOSS 會掉，看掉落紀錄就夠，不用重算整張等級表
      if (win && left.length && (Math.random() * 100 < P[1] * mul || (st.dry[B.id] || 0) + 1 >= BOSS_PITY)) drop = left[Math.floor(Math.random() * left.length)];
      else if (win && !left.length) { bonus = Math.round(coin / 2); coin += bonus; }   // 寶物都拿到了：多給一點代幣
    }
    const mn = function (L) { return L.map(function (k) { return MODS.filter(function (m) { return m[0] === k; })[0][1]; }).join('、'); };
    const note = (took ? '帶走第 ' + took + ' 級' : win ? '' : B.rule === 'greed' ? '被咬' : '剩 ' + S.hp + ' 滴血') + (M.length ? '（條件：' + mn(M) + '）' : b.prep ? '（備戰）' : '');
    bossSheet_().appendRow([new Date(), seat, B.id, win ? 'win' : 'lose', S.right, S.wrong, secs, drop, coin, star || '', note]);
    const had = st.md[B.id] || [], md = win && st.beat[B.id] ? M.filter(function (k) { return had.indexOf(k) < 0; }) : [], mc = md.length * modCoin_(B);   // 挑戰獎章：打倒過一次以後才開始算
    if (md.length) bossSheet_().appendRow([new Date(), seat, 'mod:' + B.id, '獎章', '', '', '', '', mc, '', mn(md)]);
    const first = win && !st.beat[B.id], won = st.won + (first ? 1 : 0);
    // 全校動態：掉寶、第一次打倒第三區以後的 BOSS、第三區以後第一次三星
    try {
      if (drop) newsAdd_(seat, 'drop', drop + '@' + Date.now(), '打倒' + B.icon + B.name + '，掉落稀有' + (drop.indexOf('pet:') === 0 ? '寵物' : '寶物') + '「' + (avItemName_(drop) || drop) + '」！', drop);
      else if (first && B.zone >= 3 && (B.zone < 6 || B.id === 'blank')) newsAdd_(seat, 'boss', B.id, '第一次打倒' + B.icon + B.name + '！', '');
      else if (md.length && had.length + md.length >= can.length) newsAdd_(seat, 'boss', B.id + '*md', '拿到' + B.icon + B.name + '的全部挑戰獎章！', '');
      else if (star === 3 && B.zone >= 3 && B.zone < 6 && (st.star[B.id] || 0) < 3) newsAdd_(seat, 'boss', B.id + '*3', '一題都沒錯，三星打倒' + B.icon + B.name + '！', '');
    } catch (e) {}
    bump_();
    const spent = coin || B.rule === 'greed' ? 1 : 0;
    return { ok: true, win: win, took: took, right: S.right, wrong: S.wrong, hp: S.hp, coin: coin, bonus: bonus, drop: drop, hot: hot, star: star, best: Math.max(star, st.star[B.id] || 0), record: star > (st.star[B.id] || 0),
      first: first, md: md, mc: mc, why: why, left: Math.max(0, st.left - (coin ? 1 : 0)), spent: !!(st.spent[B.id] || spent),
      open: BOSS_ZONES.filter(function (z) { return z.need > st.won && z.need <= won; }).map(function (z) { return z.name; }) };
  } finally { lock.releaseLock(); }
}


// ===================== 廣場：看到彼此的角色，打招呼 =====================
// 只放最近 14 天有練習的人，所以不會有人被看到「都沒來」；也不寫誰幾天沒來。
// 打招呼只有固定的幾個圖案，不能打字，也不能選會被拿來笑人的圖案。同一個人一天一次、一天最多 HI_MAX 個人。
// 收到幾個只有本人看得到，不要拿來排名（那會變成比人緣）。
const FIVE = '🙌', PALM = '🌴', HI = ['👋', '👏', '🔥', '⭐'], HI_MAX = 10, HI_NAME = '打招呼', PLAZA_DAYS = 14;
function hiSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(HI_NAME);
  if (!sh) { sh = ss.insertSheet(HI_NAME); sh.getRange(1, 1, 1, 4).setValues([['時間', '座號', '給誰', '圖案']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function hiRows_() {   // 最近 7 天。只讀最後 1,500 列就夠
  const sh = ss_().getSheetByName(HI_NAME), n = sh ? sh.getLastRow() - 1 : 0; if (n < 1) return [];
  const k = Math.min(n, 1500), from = shift_(fmt_(new Date(), 'yyyy-MM-dd'), -6);
  return sh.getRange(n - k + 2, 1, k, 4).getValues().map(function (r) { return { d: r[0] instanceof Date ? fmt_(r[0], 'yyyy-MM-dd') : String(r[0]).slice(0, 10), from: Number(r[1]), to: Number(r[2]), e: String(r[3]) }; }).filter(function (r) { return r.d >= from; });
}
function plazaAll_() {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), from = shift_(today, -PLAZA_DAYS + 1), last = {}, ro = roster_(), av = avMap_();
  readRows_().forEach(function (r) { if (r.d >= from && !(last[r.seat] > r.d)) last[r.seat] = r.d; });
  return { who: Object.keys(last).filter(function (k) { return ro[k] && av[k] && +k !== TEST_SEAT; }).map(function (k) { return Object.assign({ s: +k, n: givenName(ro[k]), c: classOf_(+k), on: last[k] === today ? 1 : 0 }, av[k]); }), hi: hiRows_() };
}
function plazaFor_(seat, D) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), ro = roster_();
  return { ok: true, e: HI, max: HI_MAX, who: D.who, sent: D.hi.filter(function (r) { return r.from === seat && r.d === today && r.e !== PALM; }).map(function (r) { return [r.to, r.e]; }),
    got: D.hi.filter(function (r) { return r.to === seat && ro[r.from]; }).slice(-20).reverse().map(function (r) { return { s: r.from, n: givenName(ro[r.from]), e: r.e, d: r.d }; }) };
}
function plaza_(seat, fresh) { return plazaFor_(parseInt(seat, 10), cachedSoft_('plaza1', 21600, fresh ? 0 : 90, plazaAll_)); }
function hi_(seat, b) {
  const to = parseInt(b.to, 10), e = String(b.e || ''), today = fmt_(new Date(), 'yyyy-MM-dd');
  if (HI.indexOf(e) < 0) return { ok: false, error: '沒有這個圖案' };
  if (!roster_()[to] || to === seat) return { ok: false, error: '找不到這位同學' };
  const lock = lk_();
  lock.waitLock(15000);
  try {
    const mine = hiRows_().filter(function (r) { return r.from === seat && r.d === today && r.e !== FIVE && r.e !== PALM; });   // 小隊擊掌、參觀小島不佔打招呼的名額
    if (mine.some(function (r) { return r.to === to; })) return { ok: false, error: '今天跟他打過招呼了' };
    if (mine.length >= HI_MAX) return { ok: false, error: '今天已經跟 ' + HI_MAX + ' 個人打過招呼了，明天再來' };
    hiSheet_().appendRow([new Date(), seat, to, e]);
    CacheService.getScriptCache().remove('plaza1');
    return { ok: true, sent: mine.map(function (r) { return [r.to, r.e]; }).concat([[to, e]]) };
  } finally { lock.releaseLock(); }
}


// ===================== 小隊聯賽（12/28） =====================
// 每星期一系統自動分隊（跨班、實力平均、每週換隊友），不用邀人。交卷就自動幫小隊加分，不用另外進來玩。
// 為什麼這樣做：上線一個月的紀錄，要邀請、要等對方的玩法幾乎沒人用（單字對戰 5 週 47 場、三人團一半湊不滿），
// 不用約人、做一下就有貢獻的（餵聖獸）一天最多 20 人。
//   個人每天：交卷 3 分＋每答對 10 題 1 分（最多 4）＋探險新題每 5 題 1 分（最多 3），所以一個人扛不動整隊；週末和放假日加倍
//   同一天 3 個隊友出動 +5、4 個以上 +10。人比較少的隊，總分照人數補平；星期一以後才來的人直接加進人最少的隊，只會加分不會扣分
//   救援：做隊友卡住的字，答對一個 1 分（一天最多 5 分）；之後那位隊友自己也答對了，再 +2 分
// 只顯示「今天誰出動了」，不要顯示誰沒來、也不要排隊內的名次。
const SQ_NAME = '小隊', SQ_HEAD = ['星期一', '隊', '隊員', '後來加入', '名次', '分數', '座號（系統用）', '後來加入的座號（系統用）'];
const RSC_NAME = '救援', RSC = '小隊救援', RSC_N = 10;
const SQ = { size: 6, min: 8, come: 3, right: 4, expl: 3, save: 5, saved: 2, team: [[4, 10], [3, 5]], pay: [60, 40, 30, 20] };
const SQUADS = [['fox', '紅狐隊', 'Red Foxes', '🦊', '#d9573f'], ['whale', '藍鯨隊', 'Blue Whales', '🐳', '#3b7fc4'], ['frog', '綠蛙隊', 'Green Frogs', '🐸', '#3f9a5a'], ['bee', '蜜蜂隊', 'Busy Bees', '🐝', '#c9931a'],
  ['owl', '夜鴞隊', 'Night Owls', '🦉', '#7a5ac8'], ['panda', '熊貓隊', 'Cool Pandas', '🐼', '#4a4f5c'], ['tiger', '猛虎隊', 'Brave Tigers', '🐯', '#e07a1f'], ['crab', '螃蟹隊', 'Crazy Crabs', '🦀', '#c43c62'],
  ['duck', '鴨子隊', 'Lucky Ducks', '🦆', '#2f8a8a'], ['koala', '無尾熊隊', 'Sleepy Koalas', '🐨', '#6f7f95']];
function sqRows_() {
  const sh = ss_().getSheetByName(SQ_NAME), n = sh ? sh.getLastRow() - 1 : 0, J = function (x) { try { return JSON.parse(String(x) || '[]'); } catch (e) { return []; } };
  return n < 1 ? [] : sh.getRange(2, 1, n, 8).getValues().map(function (r, i) { return { row: i + 2, w: dstr_(r[0]).slice(0, 10), id: String(r[1]).split(' ')[0], rank: Number(r[4]) || 0, pts: Number(r[5]) || 0, core: J(r[6]), late: J(r[7]) }; });
}
function rscRows_() {
  const sh = ss_().getSheetByName(RSC_NAME), n = sh ? sh.getLastRow() - 1 : 0;
  return n < 1 ? [] : sh.getRange(2, 1, n, 4).getValues().map(function (r) { return { d: dstr_(r[0]).slice(0, 10), by: Number(r[1]), w: String(r[2]), to: Number(r[3]) }; });
}
function badAll_() {   // 每個人現在還沒會的字：{座號: [字]}（字越後面＝越最近錯的）
  const sh = ss_().getSheetByName(BAD_NAME), o = {};
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().forEach(function (r) {
    const t = r.slice(1).map(function (x) { return String(x).slice(1); }).join(''); if (r[0]) o[r[0]] = t ? t.split('|') : [];
  });
  return o;
}
// 一段日子裡每個人每天幾分：{座號: {日期: 分}}
function sqDays_(from, to) {
  const x = {}, o = {}; offLoad_();
  readRows_().forEach(function (r) {
    if (r.d < from || r.d > to || r.seat === TEST_SEAT) return;
    const a = x[r.seat] = x[r.seat] || {}, p = a[r.d] = a[r.d] || { n: 0, r: 0, e: 0 };
    p.n = Math.max(p.n, r.answered); p.r += r.right; p.e += r.expl;
  });
  Object.keys(x).forEach(function (s) { o[s] = {}; Object.keys(x[s]).forEach(function (d) { const p = x[s][d]; if (p.n >= 10) o[s][d] = (SQ.come + Math.min(SQ.right, Math.floor(p.r / 10)) + Math.min(SQ.expl, Math.floor(p.e / 5))) * (offDay(d) ? 2 : 1); }); });
  return o;
}
// 分隊：照前兩週的分數排好，每一輪每隊拿一個人（同一輪裡面打散），所以每隊都有強有弱
function sqDeal_(w) {
  const D = sqDays_(shift_(w, -14), shift_(w, -1)), ro = roster_(), L = Object.keys(D).filter(function (s) { return ro[s] && Object.keys(D[s]).length >= 2; })
    .map(function (s) { return { s: +s, p: Object.keys(D[s]).reduce(function (a, d) { return a + D[s][d]; }, 0) }; }).sort(function (a, b) { return b.p - a.p || a.s - b.s; });
  if (L.length < SQ.min) return null;
  const T = Math.max(2, Math.min(SQUADS.length, Math.round(L.length / SQ.size))), out = [];
  for (let i = 0; i < T; i++) out.push({ seats: [], p: 0 });
  for (let i = 0; i < L.length; i += T) {   // 這一輪最強的給目前最弱的隊
    const g = L.slice(i, i + T), ord = out.slice().sort(function (a, b) { return a.p - b.p; });
    if (!i) for (let k = g.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)), t = g[k]; g[k] = g[j]; g[j] = t; }
    g.forEach(function (x, k) { ord[k].seats.push(x.s); ord[k].p += x.p; });
  }
  const at = Math.round(Date.parse(w + 'T00:00:00Z') / 6048e5) * 3;   // 隊名每週輪
  return out.map(function (t, i) { return { id: SQUADS[(at + i) % SQUADS.length][0], seats: t.seats }; });
}
// 某一週的比分（分隊和救援紀錄都給進來，歷史週也能重算）
function sqScore_(w, teams, rsc, bad) {
  const D = sqDays_(w, shift_(w, 6)), nMax = Math.max.apply(null, teams.map(function (t) { return t.core.length; }).concat([1])), R = {}, done = {};
  rsc.filter(function (x) { return x.d >= w && x.d <= shift_(w, 6); }).forEach(function (x) {
    const k = x.by + '|' + x.d; (R[k] = R[k] || {})[x.w] = 1;
    if ((bad[x.to] || []).indexOf(x.w) < 0) done[x.by + '|' + x.d + '|' + x.to + '|' + x.w] = 1;
  });
  return teams.map(function (t) {
    const all = t.core.concat(t.late), per = {}, day = {};
    for (let i = 0; i < 7; i++) {
      const d = shift_(w, i); let sum = 0, n = 0;
      all.forEach(function (s) {
        const own = (D[s] || {})[d] || 0, res = Math.min(SQ.save, Object.keys(R[s + '|' + d] || {}).length), ok = Object.keys(done).filter(function (k) { return k.indexOf(s + '|' + d + '|') === 0; }).length * SQ.saved;
        if (own) n++;
        const p = per[s] = per[s] || { d: {}, w: 0 }; if (own + res + ok) p.d[d] = own + res + ok; p.w += own + res + ok; sum += own + res + ok;
      });
      const b = (SQ.team.filter(function (x) { return n >= x[0]; })[0] || [0, 0])[1];
      if (sum) day[d] = { n: n, b: b, p: sum + b };
    }
    const raw = Object.keys(day).reduce(function (a, d) { return a + day[d].p; }, 0);
    return { id: t.id, core: t.core, late: t.late, per: per, day: day, k: nMax / Math.max(1, t.core.length), pts: Math.round(raw * nMax / Math.max(1, t.core.length)) };
  });
}
const sqRank_ = function (S) { S.forEach(function (t) { t.rank = 1 + S.filter(function (x) { return x.pts > t.pts; }).length; }); return S; };
// 換週：先結算上一週（名次、代幣、光榮榜），再分新的隊。每次載入都會來看一下，一週只有第一個人會真的寫
function sqSettle_(w) {
  let rows = sqRows_();
  if (rows.some(function (r) { return r.w === w; })) return rows;
  if (!rows.length && (new Date(Date.now() + 288e5).getUTCDay() + 6) % 7 >= 4) return rows;   // 第一次上線如果是星期五以後，下星期一再開始
  const lock = lk_();
  if (!lock.tryLock(8000)) return rows;
  try {
    rows = sqRows_(); if (rows.some(function (r) { return r.w === w; })) return rows;
    const ro = roster_(), nm = function (s) { return s + ' ' + (ro[s] ? givenName(ro[s]) : ''); };
    let sh = ss_().getSheetByName(SQ_NAME);
    if (!sh) { sh = ss_().insertSheet(SQ_NAME); sh.getRange(1, 1, 1, SQ_HEAD.length).setValues([SQ_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
    const open = rows.filter(function (r) { return !r.rank; }), old = open.length ? open[open.length - 1].w : '';
    if (old) {
      const T = open.filter(function (r) { return r.w === old; }), S = sqRank_(sqScore_(old, T, rscRows_(), badAll_()));
      S.forEach(function (t, i) {
        sh.getRange(T[i].row, 5, 1, 2).setValues([[t.rank, t.pts]]);
        const win = t.rank === 1 && t.pts > 0, inn = Object.keys(t.per).filter(function (s) { return t.per[s].w > 0; });
        inn.forEach(function (s) { ledgerAdd_(+s, '小隊聯賽', -SQ.pay[Math.min(t.rank, SQ.pay.length) - 1], old + '|' + t.id + '|' + t.rank); });
        if (win && inn.length) { try { newsAdd_(+inn[0], 'squad', old, '和' + inn.slice(1).map(function (s) { return ro[s] ? givenName(ro[s]) : ''; }).filter(Boolean).join('、') + '拿下小隊聯賽冠軍 🏆', '', false); } catch (e) {} }
      });
    }
    const N = sqDeal_(w);
    if (N) append_(sh, N.map(function (t) { const q = SQUADS.filter(function (x) { return x[0] === t.id; })[0]; return ["'" + w, t.id + ' ' + q[1], t.seats.map(nm).join('、'), '', '', '', JSON.stringify(t.seats), '[]']; }));
    if (old || N) bump_();
    return sqRows_();
  } finally { lock.releaseLock(); }
}
function sqAll_() {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), w = mondayOf_(today), ro = roster_();
  let rows = sqSettle_(w), T = rows.filter(function (r) { return r.w === w; });
  if (!T.length) return null;
  // 這星期有交卷、但還沒有隊的人：加進人最少的隊
  const inn = {}; T.forEach(function (t) { t.core.concat(t.late).forEach(function (s) { inn[s] = 1; }); });
  const D = sqDays_(w, today), add = Object.keys(D).filter(function (s) { return !inn[s] && ro[s] && Object.keys(D[s]).length; });
  if (add.length) {
    const lock = lk_();
    if (lock.tryLock(5000)) try {
      T = sqRows_().filter(function (r) { return r.w === w; }); const sh = ss_().getSheetByName(SQ_NAME), has = {}; T.forEach(function (t) { t.core.concat(t.late).forEach(function (s) { has[s] = 1; }); });
      add.filter(function (s) { return !has[s]; }).forEach(function (s) { const t = T.slice().sort(function (a, b) { return a.core.length + a.late.length - b.core.length - b.late.length; })[0]; t.late.push(+s); t.dirty = 1; });
      T.filter(function (t) { return t.dirty; }).forEach(function (t) { sh.getRange(t.row, 4).setValue(t.late.map(function (s) { return s + ' ' + (ro[s] ? givenName(ro[s]) : ''); }).join('、')); sh.getRange(t.row, 8).setValue(JSON.stringify(t.late)); });
    } finally { lock.releaseLock(); }
  }
  const S = sqRank_(sqScore_(w, T, rscRows_(), badAll_())), per = {}, info = function (id) { const q = SQUADS.filter(function (x) { return x[0] === id; })[0]; return { id: id, n: q[1], en: q[2], i: q[3], c: q[4] }; };
  const teams = S.map(function (t) {
    const all = t.core.concat(t.late); all.forEach(function (s) { const p = t.per[s]; per[s] = { t: t.id, d: p.d[today] || 0, w: Math.round(p.w), days: Object.keys(p.d).length }; });
    return Object.assign(info(t.id), { p: t.pts, r: t.rank, k: Math.round(t.k * 100) / 100, today: t.day[today] || { n: 0, b: 0, p: 0 }, m: all.map(function (s) { return { s: s, n: ro[s] ? givenName(ro[s]) : '', c: classOf_(s), on: D[s] && D[s][today] ? 1 : 0 }; }) });
  }).sort(function (a, b) { return a.r - b.r; });
  const lw = rows.filter(function (r) { return r.rank && r.w < w; }).map(function (r) { return r.w; }).sort().pop();
  return { w: w, to: shift_(w, 6), off: offDay(today) ? 1 : 0, teams: teams, per: per, last: lw ? { w: lw, t: rows.filter(function (r) { return r.w === lw; }).map(function (r) { return Object.assign(info(r.id), { p: r.pts, r: r.rank, s: r.core.concat(r.late), m: r.core.concat(r.late).map(function (s) { return ro[s] ? givenName(ro[s]) : ''; }) }); }).sort(function (a, b) { return a.r - b.r; }) } : null };
}
function sqC_(fresh) { return cachedSoft_('squad1', 21600, fresh ? 0 : 90, sqAll_); }   // fresh 也要存起來，不然每個剛交卷的人都重算一次
function sqFor_(seat, fresh) {
  const A = sqC_(fresh); if (!A) return null;
  return { w: A.w, to: A.to, off: A.off, me: A.per[seat] || null, last: A.last ? { w: A.last.w, t: A.last.t.map(function (t) { return { id: t.id, n: t.n, en: t.en, i: t.i, c: t.c, p: t.p, r: t.r, m: t.m, mine: t.s.indexOf(seat) >= 0 ? 1 : 0 }; }) } : null, rule: SQ, teams: A.teams };
}
// 要密碼的部分：救援的字、隊友幫我救了哪些、擊掌
function squad_(seat, b) {
  const act = String(b.act || ''), today = fmt_(new Date(), 'yyyy-MM-dd'), A = sqC_(false), me = A && A.per[seat], T = me && A.teams.filter(function (t) { return t.id === me.t; })[0];
  if (!T) return { ok: false, error: '你這星期還沒有小隊，交一次卷（10 題以上）就會加入' };
  const mates = T.m.map(function (x) { return x.s; }).filter(function (s) { return s !== seat; });
  if (act === 'five') {   // 一次跟今天出動的隊友擊掌；寫在「打招呼」分頁，對方在園地看得到
    const lock = lk_(); lock.waitLock(15000);
    try {
      const did = {}; hiRows_().forEach(function (r) { if (r.from === seat && r.d === today && r.e === FIVE) did[r.to] = 1; });
      const to = T.m.filter(function (x) { return x.s !== seat && x.on && !did[x.s]; });
      if (!to.length) return { ok: false, error: Object.keys(did).length ? '今天出動的隊友都擊過掌了' : '今天還沒有別的隊友出動，晚點再來' };
      append_(hiSheet_(), to.map(function (x) { return [new Date(), seat, x.s, FIVE]; }));
      CacheService.getScriptCache().remove('plaza1');
      return { ok: true, to: to.map(function (x) { return x.n; }) };
    } finally { lock.releaseLock(); }
  }
  const mine = badFor_(seat), bad = badAll_(), rsc = rscRows_().filter(function (x) { return x.d >= A.w; }), ro = roster_(), cnt = {}, got = {}, my = {};
  mine.forEach(function (w) { my[w] = 1; });
  rsc.forEach(function (x) { got[x.to + '|' + x.w] = 1; });
  mates.forEach(function (s) { (bad[s] || []).slice(-60).forEach(function (w) { if (!got[s + '|' + w]) cnt[w] = (cnt[w] || 0) + 1; }); });
  const forMe = {}; rsc.forEach(function (x) { if (x.to === seat) (forMe[x.w] = forMe[x.w] || []).push(ro[x.by] ? givenName(ro[x.by]) : ''); });
  return { ok: true, sos: Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a] || Math.random() - .5; }).slice(0, 60),   // 不說是誰的，只說「隊友卡住的字」
    saved: rsc.some(function (x) { return x.by === seat && x.d === today; }) ? 1 : 0, five: hiRows_().filter(function (r) { return r.from === seat && r.d === today && r.e === FIVE; }).map(function (r) { return r.to; }),
    gift: Object.keys(forMe).filter(function (w) { return my[w]; }).map(function (w) { return { w: w, by: forMe[w] }; }), back: Object.keys(forMe).filter(function (w) { return !my[w]; }).length,
    done: rsc.filter(function (x) { return x.by === seat && (bad[x.to] || []).indexOf(x.w) < 0; }).length };
}
// 交完「小隊救援」的卷：答對的字，記成幫哪些隊友救的。一天只算第一份
function sqRescue_(seat, words) {
  const A = sqC_(false), me = A && A.per[seat]; if (!me) return 0;
  const today = fmt_(new Date(), 'yyyy-MM-dd'), T = A.teams.filter(function (t) { return t.id === me.t; })[0], bad = badAll_(), old = rscRows_().filter(function (x) { return x.d >= A.w; }), has = {}, out = [], hit = {};
  if (old.some(function (x) { return x.by === seat && x.d === today; })) return 0;
  old.forEach(function (x) { has[x.to + '|' + x.w] = 1; });
  T.m.forEach(function (x) { if (x.s !== seat) words.forEach(function (w) { if ((bad[x.s] || []).indexOf(w) >= 0 && !has[x.s + '|' + w]) { out.push(["'" + today, seat, "'" + w, x.s]); hit[w] = 1; } }); });
  if (!out.length) return 0;
  const lock = lk_(); lock.waitLock(15000);
  try {
    let sh = ss_().getSheetByName(RSC_NAME);
    if (!sh) { sh = ss_().insertSheet(RSC_NAME); sh.getRange(1, 1, 1, 4).setValues([['日期', '誰去救', '字', '幫誰']]).setFontWeight('bold'); sh.setFrozenRows(1); }
    append_(sh, out); bump_();
  } finally { lock.releaseLock(); }
  return Object.keys(hit).length;
}

// ===================== 守夜和夜賊（12/29） =====================
// 老師要的：班上練習的人不夠，就隨機有人的寶物被偷，讓大家在意「今天夠不夠人」。
//   · 一個上課日，班上要有 need 個人練習（交卷 10 題以上）。need＝平常一天來幾個人（前 10 個上課日的中位數）的八成。
//     不能用「最近有來過的人」去算：915 有人偶爾才來一次，回放起來 19 天有 18 天不夠。平常一天不到 2 個人的班沒有夜賊（那是在罰一個人，不是團體的事）。
//     週末、放假日、停課日夜賊休息（跟聖獸同一份 offDay）
//   · 不夠：隨機挑一個人、隨機拿走一件寶物；人數不到需要的一半就拿兩件。當天有練習的人比較不容易被挑到（1：3），同一個人一星期最多一次
//   · 只拿「免費得到的寶物」（成就寶物、BOSS 掉的）。穿戴在身上的、寵物、花代幣買的、同學送的都不拿：那些是學生自己選的、養的
//   · 之後兩個上課日，只要有一天人數夠了，當場抓到夜賊，全部還回來。兩天都沒湊滿就流到黑市，要花代幣贖回，同學也可以幫忙贖
// 只說「幾個人」和「誰來守夜了」，不要列誰沒來。不寫進全校光榮榜誰被偷，只寫抓到夜賊。
// 「設定」分頁填「夜賊」＝「關」就整個停掉（已經被偷的會全部還回去）。「失竊」分頁一天一班至少一列，把狀態改成「追回」就會還給他。
const THF_NAME = '失竊', THF_HEAD = ['哪一晚', '班級', '練習人數', '需要', '座號', '姓名', '寶物', '狀態', '結案日期', '誰贖的', '代號', '寶物代號'];
const THF = { rate: 0.8, days: 10, act: 14, half: 0.5, w: [3, 1], rest: 7, chase: 2, price: 150, lock: 40, ldays: 7, lmax: 3, more: 80 };   // 門檻是平常人數的幾成、平常＝前幾個上課日、最近幾天有來的人才會被挑、不到門檻幾成拿兩件、沒練習和有練習的人被挑到的比重、同一個人幾天內不再被偷、追幾個上課日、贖金、上鎖一件多少錢、鎖幾天、同時最多鎖幾件、多追一天多少錢
const THF_NO = ['pet', 'pacc', 'ttl'];
let THF_R = null, THF_D = null;
const thfOff_ = function () { return /關|停|off|否/i.test(settingC_('夜賊')); };
function thfRows_() {
  if (THF_R) return THF_R;
  const sh = ss_().getSheetByName(THF_NAME), n = sh ? sh.getLastRow() - 1 : 0;
  return THF_R = n < 1 ? [] : sh.getRange(2, 1, n, THF_HEAD.length).getValues().map(function (r, i) {
    return { row: i + 2, d: dstr_(r[0]).slice(0, 10), c: String(r[1]), n: Number(r[2]) || 0, need: Number(r[3]) || 0, s: Number(r[4]) || 0, nm: String(r[6]), st: String(r[7]).trim(), end: dstr_(r[8]).slice(0, 10), by: Number(r[9]) || 0, id: String(r[10]), key: String(r[11]) };
  });
}
function thfSet_(r, st, d, by) {
  ss_().getSheetByName(THF_NAME).getRange(r.row, 8, 1, 3).setValues([[st, "'" + d, by || '']]); r.st = st; r.end = d; r.by = by || 0;
}
// 上鎖和加派人手（12/29）：記在代幣帳。**不要做「花錢讓夜賊不來」或「花錢抵人數」的道具**：學生代幣很多，會變成每天花錢了事，就沒有人在意今天夠不夠人了
function thfLock_() {   // {座號: {寶物代號: 鎖到哪一天}}
  const o = {}; ledger_().forEach(function (x) { if (x.item !== '寶物上鎖') return; const a = x.ref.split('|'); if (a[1]) { const m = o[x.seat] = o[x.seat] || {}; if (!m[a[0]] || m[a[0]] < a[1]) m[a[0]] = a[1]; } });
  return o;
}
const thfMore_ = function (id) { return ledger_().some(function (x) { return x.item === '加派人手' && x.ref.split('|')[0] === id; }) ? 1 : 0; };
const thfOpen_ = function (r) { return r.key && (r.st === '追捕中' || r.st === '黑市'); };
function thfGone_() {   // {座號: {寶物代號: 1}}：現在不在他手上的
  const o = {}; if (thfOff_()) return o;
  thfRows_().forEach(function (r) { if (thfOpen_(r)) (o[r.s] = o[r.s] || {})[r.key] = 1; });
  return o;
}
function thfDays_() {   // {座號: {日期: 1}}：有練習（10 題以上）的日子
  if (THF_D) return THF_D;
  const o = {}; readRows_().forEach(function (r) { if (r.answered >= 10 && r.seat !== TEST_SEAT) (o[r.seat] = o[r.seat] || {})[r.d] = 1; });
  return THF_D = o;
}
function thfAct_(c, d, X) {   // d 那天以前 14 天有來過的人（老師不算）
  const a = shift_(d, -THF.act);
  return Object.keys(X).map(Number).filter(function (s) { return !isStaff_(s) && classOf_(s) === c && Object.keys(X[s]).some(function (y) { return y >= a && y < d; }); });
}
const thfN_ = function (c, d, X) { return Object.keys(X).filter(function (s) { return X[s][d] && !isStaff_(+s) && classOf_(+s) === c; }).length; };
function thfNeed_(c, d, X) {
  const L = []; for (let y = shift_(d, -1), k = 0; L.length < THF.days && k < 60 && y >= '2026-11-16'; y = shift_(y, -1), k++) if (!offDay(y)) L.push(thfN_(c, y, X));
  L.sort(function (a, b) { return a - b; }); const m = L.length ? (L[(L.length - 1) >> 1] + L[L.length >> 1]) / 2 : 0;
  return m < 2 ? 0 : Math.max(2, Math.round(m * THF.rate));
}
function thfCount_(fresh) {   // 今天每一班幾個人練習了（照先後）、要幾個人
  const today = fmt_(new Date(), 'yyyy-MM-dd');
  return cachedSoft_('thf1|' + today, 21600, fresh ? 0 : 45, function () {
    offLoad_();
    const X = thfDays_(), o = { need: {}, who: {} }, got = {};
    Object.keys(BEASTS).forEach(function (c) { o.need[c] = thfNeed_(c, today, X); o.who[c] = []; });
    readRows_().forEach(function (r) { const c = classOf_(r.seat); if (r.d !== today || r.answered < 10 || got[r.seat] || isStaff_(r.seat) || r.seat === TEST_SEAT || !o.who[c]) return; got[r.seat] = 1; o.who[c].push(r.seat); });
    return o;
  });
}
function thfLoot_() {   // {座號: [可以被拿走的寶物代號]}
  const P = profiles_(), T = avItems_().treasures || [], B = bossTotals_(), G = giftTotals_(), buy = {}, o = {}, sh = avSheet_();
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) { try { buy[parseInt(r[0], 10)] = JSON.parse(String(r[3] || '[]')); } catch (e) {} });
  Object.keys(P).forEach(function (s) {
    const a = P[s].a || {}, own = P[s].own || [], tr = P[s].tr || [];
    o[s] = T.filter(function (t) { return tr.indexOf(t.t) >= 0; }).map(function (t) { return t.cat + ':' + t.id; })
      .concat(((B[s] || {}).drops || []).filter(function (k) { return own.indexOf(k) >= 0 && (buy[s] || []).indexOf(k) < 0 && ((G[s] || {}).items || []).indexOf(k) < 0; }))
      .filter(function (k) { const c = k.split(':')[0]; return THF_NO.indexOf(c) < 0 && a[c] !== k.split(':')[1] && avItemName_(k); });
  });
  return o;
}
function thfNight_(c, d, loot) {   // 結算 c 班 d 那一晚
  const X = thfDays_(), need = thfNeed_(c, d, X), n = thfN_(c, d, X), open = thfRows_().filter(function (r) { return r.c === c && r.st === '追捕中'; }), add = [];
  const row = function (s, k, st, i) { add.push(["'" + d, "'" + c, n, need, s || '', s ? givenName(roster_()[s] || '') : '', k ? avItemName_(k) : '', st, '', '', s ? d.replace(/-/g, '') + '-' + c + '-' + i : '', k || '']); };
  if (!need || n >= need) { open.forEach(function (r) { thfSet_(r, '追回', d); }); if (need) row(0, '', '平安'); return add; }
  const LK = thfLock_(), can = function (s) { const m = LK[s] || {}; return (loot[s] || []).filter(function (k) { return !(m[k] >= d); }); };
  const recent = {}; thfRows_().forEach(function (r) { if (r.s && r.key && r.d > shift_(d, -THF.rest)) recent[r.s] = 1; });
  const who = thfAct_(c, shift_(d, 1), X).filter(function (s) { return !recent[s] && can(s).length; });
  for (let i = 1, m = n < need * THF.half ? 2 : 1; i <= m && who.length; i++) {
    const w = who.map(function (s) { return X[s][d] ? THF.w[1] : THF.w[0]; }); let x = Math.random() * w.reduce(function (a, b) { return a + b; }, 0), j = 0;
    while (j < who.length - 1 && (x -= w[j]) >= 0) j++;
    const s = who.splice(j, 1)[0], L = can(s); row(s, L[Math.floor(Math.random() * L.length)], '追捕中', i);
  }
  if (!add.length) row(0, '', '撲空');
  open.forEach(function (r) { let k = 0; for (let y = shift_(r.d, 1); y <= d; y = shift_(y, 1)) if (!offDay(y)) k++; if (k >= THF.chase + thfMore_(r.id)) thfSet_(r, '黑市', d); });
  return add;
}
function thfSettle_() {   // 登入時順便結算昨天以前的，一天只有第一個人會真的做
  const cache = CacheService.getScriptCache(), today = fmt_(new Date(), 'yyyy-MM-dd'), done = 'thfDone|' + today, P = PropertiesService.getScriptProperties(), yest = shift_(today, -1);
  if (cache.get(done)) return;
  if (!P.getProperty('THIEF_LAST') || thfOff_()) P.setProperty('THIEF_LAST', today);   // 部署（或停掉再打開）的那天不算，隔天才開始
  if (P.getProperty('THIEF_LAST') >= yest) { cache.put(done, '1', 21600); return; }
  const lock = lk_(); if (!lock.tryLock(8000)) return;
  try {
    let d = shift_(P.getProperty('THIEF_LAST'), 1), add = [], loot = null; offLoad_(); THF_R = null;
    if (d < shift_(today, -7)) d = shift_(today, -7);
    for (; d < today; d = shift_(d, 1)) if (!offDay(d)) Object.keys(BEASTS).forEach(function (c) {
      const A = thfNight_(c, d, loot = loot || thfLoot_()); if (!A.length) return;
      let sh = ss_().getSheetByName(THF_NAME); if (!sh) { sh = ss_().insertSheet(THF_NAME); sh.getRange(1, 1, 1, THF_HEAD.length).setValues([THF_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
      append_(sh, A); THF_R = null; A.forEach(function (r) { if (r[4]) loot[r[4]] = loot[r[4]].filter(function (k) { return k !== r[11]; }); });
    });
    P.setProperty('THIEF_LAST', yest); SpreadsheetApp.flush(); cache.put(done, '1', 21600); bump_();
  } finally { lock.releaseLock(); }
}
function thfCatch_(c, today, by, n) {   // 今天的人數夠了：當場抓到，全部還回來
  const lock = lk_(); if (!lock.tryLock(8000)) return;
  try {
    THF_R = null; const L = thfRows_().filter(function (r) { return r.c === c && r.st === '追捕中'; }); if (!L.length) return;
    L.forEach(function (r) { thfSet_(r, '追回', today); }); bump_();
    try { newsAdd_(by, 'thief', c + '|' + today, '是今天第 ' + n + ' 個守夜的人！' + c + ' 抓到夜賊，追回' + L.map(function (r) { return '「' + r.nm + '」'; }).join(''), '', false); } catch (e) {}
  } finally { lock.releaseLock(); }
}
function thiefFor_(seat, fresh) {
  thfSettle_(); if (thfOff_()) return null;
  offLoad_();
  const c = classOf_(seat) || '904', T = thfCount_(fresh), need = T.need[c], who = T.who[c] || [], today = fmt_(new Date(), 'yyyy-MM-dd'), off = offDay(today), ro = roster_(), nm = function (s) { return ro[s] ? givenName(ro[s]) : '同學'; };
  if (need && !off && who.length >= need && thfRows_().some(function (r) { return r.c === c && r.st === '追捕中'; })) thfCatch_(c, today, who[need - 1], need);
  const R = thfRows_().filter(function (r) { return r.c === c; }), left = function (r) { let k = 0; for (let y = shift_(r.d, 1); y < today; y = shift_(y, 1)) if (!offDay(y)) k++; return THF.chase + thfMore_(r.id) - k; }, last = R.filter(function (r) { return r.d < today; }).sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; }).pop();
  const o = function (r) { return { id: r.id, s: r.s, n: nm(r.s), k: r.key, x: r.nm, d: r.d }; };
  if (!need && !R.some(thfOpen_)) return null;
  return { c: c, need: need, n: who.length, who: who.map(nm), me: who.indexOf(seat) + 1, off: off ? 1 : 0, rule: THF,
    open: R.filter(function (r) { return r.st === '追捕中'; }).map(function (r) { return Object.assign(o(r), { left: left(r), more: thfMore_(r.id) }); }),
    mk: R.filter(function (r) { return r.st === '黑市'; }).slice(-20).map(o),
    last: last ? { d: last.d, n: last.n, need: last.need, k: last.st === '平安' || last.st === '撲空' ? last.st : '偷' } : null,
    back: R.filter(function (r) { return r.s === seat && r.key && (r.st === '追回' || r.st === '贖回') && r.end >= shift_(today, -7); }).map(function (r) { return Object.assign(o(r), { by: r.st === '贖回' && r.by !== seat ? nm(r.by) : '', st: r.st }); }) };
}
function thief_(seat, b) {
  const id = String(b.id || ''); let hit = null;
  if (b.act === 'safe' || b.act === 'lock') {   // 看自己有哪些會被偷的寶物／鎖起來
    const today = fmt_(new Date(), 'yyyy-MM-dd'), list = function () { const L = thfLoot_()[seat] || [], m = thfLock_()[seat] || {}; return L.map(function (k) { return { k: k, n: avItemName_(k), u: m[k] >= today ? m[k] : '' }; }); };
    if (b.act === 'safe') return { ok: true, safe: list() };
    const key = String(b.k || ''), r = spend_(seat, '寶物上鎖', function () {
      const L = list(), x = L.filter(function (y) { return y.k === key; })[0];
      if (!x) return { error: '這件夜賊本來就不會拿' };
      if (x.u) return { error: '這件已經上鎖了' };
      if (L.filter(function (y) { return y.u; }).length >= THF.lmax) return { error: '同時最多鎖 ' + THF.lmax + ' 件' };
      return { cost: THF.lock, ref: key + '|' + shift_(today, THF.ldays - 1) };
    });
    return Object.assign(r, { safe: list() });
  }
  if (b.act === 'more') {   // 加派人手：這件多追一個上課日，一件一次
    const r = spend_(seat, '加派人手', function () {
      THF_R = null; hit = thfRows_().filter(function (x) { return x.id === id && x.key; })[0];
      if (!hit || hit.st !== '追捕中' || thfOff_()) return { error: '這件現在不用追了' };
      if (hit.c !== (classOf_(seat) || '904')) return { error: '這是別班的案子' };
      if (thfMore_(id)) return { error: '已經有人加派過了' };
      return { cost: THF.more, ref: id + '|' + hit.nm };
    });
    if (r.ok && hit.s !== seat) try { newsAdd_(seat, 'thief', 'more|' + id, '加派人手，幫同學多追夜賊一天', '', false); } catch (e) {}
    return Object.assign(r, { thief: thiefFor_(seat, false) });
  }
  if (b.act !== 'buy') return { ok: true, thief: thiefFor_(seat, true) };
  const r = spend_(seat, '贖回寶物', function () {
    THF_R = null; hit = thfRows_().filter(function (x) { return x.id === id && x.key; })[0];
    if (!hit || hit.st !== '黑市' || thfOff_()) return { error: '這件已經不在黑市了' };
    return { cost: THF.price, ref: id + '|' + hit.s + '|' + hit.key, done: function () { thfSet_(hit, '贖回', fmt_(new Date(), 'yyyy-MM-dd'), seat); } };
  });
  if (r.ok && hit.s !== seat) try { newsAdd_(seat, 'thief', 'buy|' + id, '幫' + givenName(roster_()[hit.s] || '同學') + '從黑市贖回了「' + hit.nm + '」', '', false); } catch (e) {}
  return Object.assign(r, { item: hit ? hit.nm : '', thief: thiefFor_(seat, false) });
}

// ===================== 年度回顧（12/29） =====================
// 跨年那幾天，每個人看自己這一年（11/14 開始）做了多少。只給本人看、只說做到的事：
//   · 名次只有在前 30% 才說；沒打過 BOSS、沒收過禮物就不提那一頁。**不要做全班的比較表**
//   · 整張明細只掃一次，結果存在「年度回顧」分頁（一人一列）。過了 12/31 會再算最後一次，之後就不變。要重算：把那個分頁刪掉
//   · 老師帳號現在就可以預覽（沒有資料的話給一份範例）
const YEAR = { y: 2026, a: '2026-12-31', b: '2027-01-10', min: 50 }, YEAR_NAME = '年度回顧';
function yearOn_(seat) { const t = fmt_(new Date(), 'yyyy-MM-dd'); return t <= YEAR.b && (t >= YEAR.a || isStaff_(seat)); }
function yearCalc_() {
  const end = YEAR.y + '-12-31', o = {}, ro = roster_(), TK = tickets_(), ok = function (s) { return s && s !== TEST_SEAT && ro[s]; };
  const T = function (s) { return o[s] = o[s] || { n: 0, r: 0, t: 0, pf: 0, D: {}, H: {}, W: Object.create(null), K: {}, b: {}, tw: 0, gs: 0, gr: 0, F: {}, team: 0 }; };
  readRows_().forEach(function (r) {
    if (r.d > end || !ok(r.seat)) return; const t = T(r.seat);
    t.n += r.answered; t.r += r.right; t.t++; t.D[r.d] = (t.D[r.d] || 0) + r.answered; t.H[r.h] = (t.H[r.h] || 0) + r.answered; if (r.answered >= 10 && r.raw === r.answered) t.pf++;
  });
  // 明細有十幾萬列、12 欄，整張讀要很久。這裡只要座號、單字、題型、答對四欄；過完年才需要看日期，有無效紀錄才需要看交卷時間
  const sh = ss_().getSheetByName(DETAIL_NAME), nd = sh ? sh.getLastRow() - 1 : 0, inv = invStamps_(), col = function (c, m) { return nd > 0 ? sh.getRange(2, c, nd, m).getValues() : []; };
  const cs = col(2, 1), cw = col(6, 3), cd = fmt_(new Date(), 'yyyy-MM-dd') > end ? col(1, 1) : null, ck = inv.n ? col(11, 1) : null;
  for (let i = 0; i < cs.length; i++) {
    const s = parseInt(cs[i][0], 10), t = o[s]; if (!t || (cd && dstr_(cd[i][0]).slice(0, 10) > end) || (ck && inv.s[s + '|' + String(ck[i][0])])) continue;
    const w = String(cw[i][0]).trim(), k = String(cw[i][1]); t.K[k] = (t.K[k] || 0) + 1; if (!w || k === '會考文法') continue;
    const x = t.W[w] = t.W[w] || [0, 0, 0]; x[0]++; x[2] = Number(cw[i][2]) === 1 ? 1 : 0; if (!x[2]) x[1]++;   // 遇到幾次、錯幾次、最後一次對不對
  }
  const real = {}; BOSSES.forEach(function (b) { real[b.id] = b.name; });
  try { bossRows_().forEach(function (r) { if (!o[r.seat] || r.day > end) return; const t = o[r.seat]; if (r.boss === 'tower') t.tw = Math.max(t.tw, r.star); else if (r.win && real[r.boss]) t.b[r.boss] = (t.b[r.boss] || 0) + 1; }); } catch (e) {}
  try { teamRows_().forEach(function (t) { if (t.st === TEAM_WON) teamSeats_(t).forEach(function (s) { if (o[s]) o[s].team++; }); }); } catch (e) {}
  try { giftRows_().forEach(function (g) { if (g.rejected) return; if (o[g.from]) o[g.from].gs++; if (o[g.to] && g.opened) { o[g.to].gr++; o[g.to].F[g.from] = (o[g.to].F[g.from] || 0) + 1; } }); } catch (e) {}
  const L = Object.keys(o).filter(function (s) { return o[s].n >= YEAR.min && !isStaff_(+s); }).sort(function (a, b) { return o[b].n - o[a].n; }), out = {};
  const top = function (m) { return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; })[0]; };
  Object.keys(o).forEach(function (s) {
    const t = o[s]; if (t.n < YEAR.min) return; const ds = Object.keys(t.D).sort(), bd = top(t.D), W = Object.keys(t.W), f = top(t.F), i = L.indexOf(s);
    out[s] = { n: t.n, r: t.r, t: t.t, pf: t.pf, d: ds.length, from: ds[0], best: [bd, t.D[bd]], hr: +top(t.H), run: streakOf_(t.D, end, TK[s]).best, w: W.length,
      hard: W.filter(function (w) { return t.W[w][1] >= 2 && t.W[w][2]; }).sort(function (a, b) { return t.W[b][1] - t.W[a][1]; }).slice(0, 3).map(function (w) { return [w, t.W[w][1]]; }),
      met: W.sort(function (a, b) { return t.W[b][0] - t.W[a][0]; }).slice(0, 1).map(function (w) { return [w, t.W[w][0]]; })[0] || null,
      kind: top(t.K) || '', bw: Object.keys(t.b).length, bn: Object.keys(t.b).reduce(function (a, k) { return a + t.b[k]; }, 0), bb: real[top(t.b)] || '', tw: t.tw, team: t.team, gs: t.gs, gr: t.gr, gf: f && ro[f] ? givenName(ro[f]) : '',
      pct: i >= 0 && (i + 1) / L.length <= .3 ? Math.max(1, Math.ceil((i + 1) / L.length * 100)) : 0 };
  });
  return out;
}
// 每天會重算一次（到 1/1 為止），但是**打開的人不用等**：先給上一次算好的，網頁再在背景叫一次 act: 'calc'，同一時間只有一個人真的在算。
// 12/29 第一版是「誰打開誰算」，老師等很久都沒出來；如果 12/31 早上全班一起打開，會變成每個人都在掃整張明細
function year_(seat, b) {
  if (!yearOn_(seat)) return { ok: false, error: '年度回顧還沒開放' };
  const P = PropertiesService.getScriptProperties(), c = CacheService.getScriptCache(), today = fmt_(new Date(), 'yyyy-MM-dd'), end = YEAR.y + '-12-31';
  const read = function () { const sh = ss_().getSheetByName(YEAR_NAME), n = sh ? sh.getLastRow() - 1 : 0, m = {}; if (n > 0) sh.getRange(2, 1, n, 3).getValues().forEach(function (r) { try { m[parseInt(r[0], 10)] = JSON.parse(String(r[2])); } catch (e) {} }); return n > 0 ? m : null; };
  const at = P.getProperty('YEAR_AT') || ''; let M = read(); const old = !M || (at <= end && at < today);   // 還沒算過，或是上次算的時候這一年還沒過完
  if (b.act === 'calc' || (!M && b.v !== 2)) {   // 沒帶 v 的是還開著舊網頁的人：舊網頁不會等，只好當場算
    if (!old) return { ok: true, done: 1 };
    if (b.act === 'calc' && c.get('yearBusy')) return { ok: true, busy: 1 };
    c.put('yearBusy', '1', 300);
    try { M = yearCalc_(); yearSave_(M); P.setProperty('YEAR_AT', today); } finally { c.remove('yearBusy'); }
    if (b.act === 'calc') return { ok: true, done: 1 };
  }
  if (!M) return { ok: true, y: YEAR.y, wait: 1 };
  const demo = { n: 2345, r: 2010, t: 96, pf: 14, d: 38, from: '2026-11-14', best: ['2026-12-05', 220], hr: 20, run: 12, w: 412, hard: [['because', 6], ['quite', 4], ['borrow', 3]], met: ['important', 17], kind: '單字', bw: 5, bn: 9, bb: '史萊姆王', tw: 12, team: 2, gs: 4, gr: 6, gf: '同學', pct: 12, demo: 1 };
  return { ok: true, y: YEAR.y, me: M[seat] || (isStaff_(seat) ? demo : null), old: old ? 1 : 0 };
}
function yearSave_(X) {   // 直接蓋過去，不先清空：正好有人在讀的時候才不會看到空的
  const rows = Object.keys(X).map(function (s) { return [+s, "'" + (roster_()[s] || ''), JSON.stringify(X[s])]; }), ss = ss_(); if (!rows.length) return;
  let sh = ss.getSheetByName(YEAR_NAME); if (!sh) sh = ss.insertSheet(YEAR_NAME);
  const had = sh.getLastRow(); if (rows.length + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), rows.length);
  sh.getRange(1, 1, rows.length + 1, 3).setValues([['座號', '姓名', '年度回顧（系統用，請勿修改）']].concat(rows)); sh.getRange(1, 1, 1, 3).setFontWeight('bold');
  if (had > rows.length + 1) sh.getRange(rows.length + 2, 1, had - rows.length - 1, 3).clearContent();
}

// ===================== 本週案件（12/29） =====================
// 每星期一個案子、12 個嫌疑犯、每班的犯人不一樣。線索是一句英文，每個人拿到的不同，所以要嘛自己多練幾天慢慢湊，要嘛去問同學、看班級線索牆。
//   · 一天練滿 10 題拿 1 條、滿 40 題拿第 2 條；班上那天守夜成功，隔天全班多一條目擊者的線索
//   · 線索都是「不是哪一種人」（每條剛好排除 4 個），12 條全部拿到一定剩一個人。加起來才有用，單獨一條沒有用，所以值得拿出來分享
//   · 指認一天一次，手上要有兩條自己的線索，還要先答對「這條線索排除了誰」：同學跟你說答案沒關係，但是線索要自己看得懂
//   · 全班抓對的人數到了 goal，被夜賊拿走的（追捕中、黑市）全部還回來
// 嫌疑犯的樣子（帽子、脖子、手上）固定，前一晚去哪、怎麼回家、吃什麼每星期換。英文句子都在網頁（docs/case.js），改句子不用重新部署。
// 犯人是伺服器亂數決定的，記在指令碼屬性 CASE|星期一：這份程式碼是公開的，不可以用算得出來的方法決定。
const CASE_NAME = '夜賊案件', CASE_HEAD = ['時間', '哪一週', '班級', '座號', '姓名', '做什麼', '內容', '對不對', '代幣'];
const CASE = { from: '2026-12-28', clue: [10, 40], need: 2, pay: [0, 60, 60, 50, 40, 30, 20, 20], tip: 3, goal: 0.4, plus: 20 };   // 練幾題拿第幾條、幾條才能指認、星期幾破案幾枚、貼一條線索幾枚、全班幾成（守夜人數的）抓對、達標多幾枚
const CASE_BODY = ['010', '221', '212', '111', '220', '110', '121', '000', '202', '001', '102', '022'];   // 12 個人固定的樣子：帽子、脖子、手上
let CASE_R = null;
function caseMix_(L, seed) { const a = L.slice(); let h = hash_(seed); for (let i = a.length - 1; i > 0; i--) { h = (h * 7621 + 1) % 1000003; const j = Math.floor(h / 1000003 * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function caseSus_(w) {   // 這星期 12 個人的六種特徵：任兩個人至少差三種
  let S = CASE_BODY;
  for (let t = 0; t < 400; t++) {
    const X = [0, 1, 2].map(function (k) { return caseMix_([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2], w + '|' + k + '|' + t); });
    S = CASE_BODY.map(function (b, i) { return b + X[0][i] + X[1][i] + X[2][i]; });
    if (S.every(function (a, i) { return S.every(function (b, j) { return j >= i || a.split('').filter(function (c, k) { return c !== b[k]; }).length >= 3; }); })) break;
  }
  return S;
}
const CASE_W = {};
function caseWho_(w, c) {   // 這班這星期的犯人（第幾個），第一次問的時候才決定
  if (CASE_W[w]) return CASE_W[w][c];
  const P = PropertiesService.getScriptProperties(), k = 'CASE|' + w; let v = null; try { v = JSON.parse(P.getProperty(k)); } catch (e) {}
  if (!v) { const a = caseMix_(CASE_BODY.map(function (x, i) { return i; }), String(Math.random())); v = {}; CLASSES.forEach(function (x, i) { v[x] = a[i]; }); P.setProperty(k, JSON.stringify(v)); Utilities.sleep(400); v = JSON.parse(P.getProperty(k)) || v; }   // 等一下再讀一次：兩個人同時是第一個的時候，才會拿到同一份
  return (CASE_W[w] = v)[c];
}
function caseClues_(w, c, seed) {   // 12 條線索，照這個人的順序。一條＝特徵、不是哪一種、第幾種說法
  const me = caseSus_(w)[caseWho_(w, c)], L = []; for (let a = 0; a < 6; a++) for (let v = 0; v < 3; v++) if (+me[a] !== v) L.push('' + a + v);
  return caseMix_(L, w + '|' + seed).map(function (x, i) { return x + (hash_(seed + '|' + x + '|' + w) % 3); });
}
function caseRows_() {
  if (CASE_R) return CASE_R;
  const sh = ss_().getSheetByName(CASE_NAME), n = sh ? sh.getLastRow() - 1 : 0;
  return CASE_R = n < 1 ? [] : sh.getRange(2, 1, n, CASE_HEAD.length).getValues().map(function (r) { return { t: dstr_(r[0]), d: dstr_(r[0]).slice(0, 10), w: dstr_(r[1]).slice(0, 10), c: String(r[2]), s: Number(r[3]) || 0, k: String(r[5]), x: String(r[6]).replace(/^'/, ''), ok: Number(r[7]) || 0, coin: Number(r[8]) || 0 }; });
}
function caseGoal_(c) { const n = thfCount_(false).need[c] || 0; return Math.max(n ? 2 : 1, Math.round(n * CASE.goal)); }
function caseMine_(seat, w, today, fresh) {   // 這星期拿到幾條：每天的題數加起來看
  // 全班一起算、放快取：以前每個人登入都把整張成績表讀一次（12/30 量到的，開頁多等一兩秒）
  const D = cachedSoft_('case1|' + today, 21600, fresh ? 0 : 120, function () { const o = {}; readRows_().forEach(function (r) { if (r.d >= w && r.d <= today && weekStart_(r.d) === w) { const x = o[r.seat] = o[r.seat] || {}; x[r.d] = (x[r.d] || 0) + r.answered; } }); return o; })[seat] || {};
  let n = 0; Object.keys(D).forEach(function (d) { CASE.clue.forEach(function (x) { if (D[d] >= x) n++; }); });
  return { n: seat === TEST_SEAT ? 4 : Math.min(12, n), today: D[today] || 0 };
}
function caseFor_(seat, fresh) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), w = weekStart_(today), c = classOf_(seat) || '904'; if (today < CASE.from || thfOff_()) return null;
  const ro = roster_(), nm = function (s) { return ro[s] ? givenName(ro[s]) : '同學'; }, M = caseMine_(seat, w, today, fresh), mine = caseClues_(w, c, seat).slice(0, M.n), R = caseRows_().filter(function (r) { return r.c === c && r.w === w; }), got = {};
  const eye = caseClues_(w, c, 'eye' + c).slice(0, thfRows_().filter(function (r) { return r.c === c && r.st === '平安' && r.d >= w && r.d < today; }).length), wall = [];
  R.forEach(function (r) { if (r.k === '線索' && !got[r.x]) { got[r.x] = 1; wall.push({ x: r.x, n: nm(r.s), s: r.s }); } });
  const win = R.filter(function (r) { return r.k === '指認' && r.ok && !isStaff_(r.s); }), my = R.filter(function (r) { return r.k === '指認' && r.s === seat; }), done = my.some(function (r) { return r.ok; }), pw = prevWeek_(w), last = caseRows_().filter(function (r) { return r.c === c && r.w === pw && r.k === '指認' && r.ok; });
  return { w: w, c: c, sus: caseSus_(w), rule: CASE, day: weekday_(today), pay: CASE.pay[weekday_(today)], mine: mine, n: M.today, eye: eye, wall: wall, win: win.map(function (r) { return nm(r.s); }), goal: caseGoal_(c),
    my: my.map(function (r) { return { x: +r.x, ok: r.ok, d: r.d }; }), now: my.some(function (r) { return r.d === today; }) ? 1 : 0, who: done ? caseWho_(w, c) : -1,
    last: pw >= CASE.from ? { who: caseWho_(pw, c), n: last.length } : null };
}
function case_(seat, b) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), w = weekStart_(today), c = classOf_(seat) || '904', test = seat === TEST_SEAT;
  if (b.act !== 'tip' && b.act !== 'who') return { ok: true, kase: caseFor_(seat, true) };
  const lock = lk_(); lock.waitLock(15000); let R = { ok: true };
  try {
    CASE_R = null; const K = caseFor_(seat, true); if (!K) return { ok: false, error: '現在沒有案子' };
    const put = function (k, x, ok, coin) {
      if (test) return; let sh = ss_().getSheetByName(CASE_NAME); if (!sh) { sh = ss_().insertSheet(CASE_NAME); sh.getRange(1, 1, 1, CASE_HEAD.length).setValues([CASE_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
      append_(sh, [["'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), "'" + w, "'" + c, seat, givenName(roster_()[seat] || ''), k, "'" + x, ok, coin]]); CASE_R = null; bump_();
    };
    if (b.act === 'tip') {
      const x = String(b.x || ''); if (K.mine.indexOf(x) < 0) return { ok: false, error: '這不是你的線索' };
      if (K.wall.some(function (y) { return y.x.slice(0, 2) === x.slice(0, 2); })) return { ok: false, error: '線索牆上已經有一樣意思的了' };
      put('線索', x, '', CASE.tip); R.coin = CASE.tip;
    } else {
      const x = parseInt(b.x, 10), q = String(b.q || ''), r = parseInt(b.r, 10);
      if (K.who >= 0) return { ok: false, error: '你已經破案了' };
      if (K.now) return { ok: false, error: '今天指認過了，明天再來' };
      if (K.mine.length < CASE.need) return { ok: false, error: '自己要先有 ' + CASE.need + ' 條線索' };
      if (!(x >= 0 && x < 12) || K.mine.indexOf(q) < 0) return { ok: false, error: '資料不完整，請再試一次' };
      if (!(r >= 0 && r < 12) || K.sus[r][+q[0]] !== q[1]) return { ok: false, error: '再看一次線索：這個人沒有被排除' };
      const hit = x === caseWho_(w, c) ? 1 : 0, coin = hit ? K.pay : 0; put('指認', x, hit, coin); R.hit = hit; R.coin = coin;
      if (hit && !test && !isStaff_(seat)) {
        const n = K.win.length + 1;
        try { if (n === 1) newsAdd_(seat, 'case', w + '|1', '第一個解開 ' + c + ' 本週案件！', '', false); } catch (e) {}
        if (n === K.goal) {
          R.goal = 1; THF_R = null; const L = thfRows_().filter(function (y) { return y.c === c && thfOpen_(y); }); L.forEach(function (y) { thfSet_(y, '追回', today); });
          R.back = L.map(function (y) { return y.nm; }); put('破案', n + ' 人', '', '');
          try { newsAdd_(seat, 'case', w + '|all', c + ' 有 ' + n + ' 個人抓對犯人，本週破案' + (L.length ? '！被拿走的寶物全部追回來了' : '！'), '', false); } catch (e) {}
        }
      }
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  R.kase = caseFor_(seat, true); if (test && R.hit) R.kase.who = parseInt(b.x, 10); if (R.back) R.thief = thiefFor_(seat, false);
  return R;
}
function caseTotals_() {   // {座號: {coin, n 破案幾次, tip 貼幾條}}；全班達標的，抓對的人都多拿 plus。需要的人數每天會變，所以達標的時候會寫一列「破案」，只看那一列
  const o = {}, T = function (s) { return o[s] = o[s] || { coin: 0, n: 0, tip: 0 }; }, W = {};
  caseRows_().forEach(function (r) { if (!r.s) return; const t = T(r.s); t.coin += r.coin; if (r.k === '線索') t.tip++; if (r.k === '指認' && r.ok) { t.n++; const w = W[r.w + r.c] = W[r.w + r.c] || { s: [], g: 0 }; w.s.push(r.s); } if (r.k === '破案') W[r.w + r.c] = Object.assign(W[r.w + r.c] || { s: [] }, { g: 1 }); });
  Object.keys(W).forEach(function (k) { if (W[k].g) W[k].s.forEach(function (s) { T(s).coin += CASE.plus; }); });
  return o;
}

// ===================== 看過了（12/29） =====================
// 哪些寶物、哪些新玩法的介紹已經跳過。以前只記在瀏覽器，學校電腦重開機就還原，學生每次登入都從頭再跳一遍（最多 31 個寶箱）。
const SAW_NAME = '看過了';
function sawRow_(seat) {
  const sh = ss_().getSheetByName(SAW_NAME), n = sh ? sh.getLastRow() - 1 : 0; if (n < 1) return { row: 0, v: null };
  const V = sh.getRange(2, 1, n, 3).getValues();
  for (let i = 0; i < n; i++) if (parseInt(V[i][0], 10) === seat) { try { return { row: i + 2, v: JSON.parse(String(V[i][2])) }; } catch (e) { return { row: i + 2, v: null }; } }
  return { row: 0, v: null };
}
function sawFor_(seat) {   // null＝還沒記過
  const c = CacheService.getScriptCache(), k = 'saw|' + seat, hit = c.get(k); if (hit) return JSON.parse(hit);
  const v = sawRow_(seat).v; try { c.put(k, JSON.stringify(v), 21600); } catch (e) {}
  return v;
}
function saw_(seat, b) {
  const ok = function (L, n) { return (Array.isArray(L) ? L : []).map(String).filter(function (x) { return /^[\w|:.-]{1,40}$/.test(x); }).slice(-n); }, uni = function (a, b, n) { return a.concat(b.filter(function (x) { return a.indexOf(x) < 0; })).slice(-n); };
  if (seat === TEST_SEAT) return { ok: true };
  const lock = lk_(); lock.waitLock(15000);
  try {
    const R = sawRow_(seat), v = R.v || {}, w = { k: uni(v.k || [], ok(b.k, 60), 80), tr: uni(v.tr || [], ok(b.tr, 80), 120) }, t = JSON.stringify(w);
    if (t !== JSON.stringify(R.v)) {
      let sh = ss_().getSheetByName(SAW_NAME); if (!sh) { sh = ss_().insertSheet(SAW_NAME); sh.getRange(1, 1, 1, 3).setValues([['座號', '更新時間', '看過的（系統用，不要改）']]).setFontWeight('bold'); sh.setFrozenRows(1); }
      const row = [[seat, "'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), t]];
      if (R.row) sh.getRange(R.row, 1, 1, 3).setValues(row); else append_(sh, row);
      CacheService.getScriptCache().put('saw|' + seat, t, 21600);
    }
    return { ok: true, seen: w };
  } finally { lock.releaseLock(); }
}

// ===================== 劇本殺・謎案館（12/30） =====================
// 老師要的：「增加一個劇本殺的專區，結合單字書，破案」。案子在 docs/mystery-cases.js、介面在 docs/mystery.js；搜證的題目走「未踏地探險」，成績和雙倍代幣不用另外算。
// 伺服器只做三件事：記住查到哪裡、第一次破案給獎勵、算班上幾個人破過（只說幾個人，不列是誰）。
//   · 查到哪裡、幾顆星都是網頁說了算，**不可以拿來排名**
//   · 獎勵寫在「BOSS戰」分頁（BOSS 欄是 myst:案子代號），代幣和寶物都走原本的路。加新案子：這裡加一行，再重新部署；沒加的話照樣能玩，只是沒有獎勵
const MYST_NAME = '劇本殺', MYST = [
  // c：角色，犯人排第一、說謊的排前面（人少的時候照這個順序分配，一定會有犯人）；e：要打開的五件證物。check_art.js 會跟 mystery-cases.js 比對
  { id: 'box', n: '空空的錢箱', coin: 50, item: 'hold:magnifier', c: ['oscar', 'nina', 'leo', 'mia', 'ho'], e: ['found', 'photo', 'window', 'desk', 'slip'] },
  { id: 'paint', n: '還沒乾的名畫', coin: 50, item: 'acc:deerhat', c: ['reed', 'theo', 'ivy', 'vance', 'ben'], e: ['guard', 'notebook', 'power', 'taxi', 'letter'] },
  { id: 'ghost', n: '老屋裡的燈光', coin: 60, item: 'hold:ghostlamp', c: ['plum', 'kai', 'gold', 'elena', 'dan'], e: ['work', 'offer', 'guests', 'machine', 'news'] },
  { id: 'test', n: '消失的考卷', coin: 60, item: 'hold:casefile', c: ['cole', 'max', 'stone', 'rita', 'hana'], e: ['poster', 'bag', 'rita', 'board', 'mail'] },
  { id: 'cello', n: '夜車上的大提琴', coin: 70, item: 'hold:cello', c: ['bella', 'penny', 'grant', 'luca', 'otto'], e: ['draw', 'kitchen', 'old', 'room', 'mag'] },
  { id: 'pumpkin', n: '一夜不見的大南瓜', coin: 70, item: 'hold:souppot', c: ['nora', 'walt', 'tina', 'basil', 'finn'], e: ['photo', 'log', 'sand', 'trash', 'menu'] }];
const mystDone_ = function (t) { const o = {}; String(t || '').replace(/(\w+)★(\d)/g, function (m, k, s) { o[k] = +s; return m; }); return o; };
function mystRow_(seat) {
  const sh = ss_().getSheetByName(MYST_NAME), n = sh ? sh.getLastRow() - 1 : 0; if (n < 1) return { row: 0, done: {}, p: '' };
  const V = sh.getRange(2, 1, n, 4).getValues();
  for (let i = 0; i < n; i++) if (parseInt(V[i][0], 10) === seat) return { row: i + 2, done: mystDone_(V[i][2]), p: String(V[i][3]).replace(/^'/, '') };
  return { row: 0, done: {}, p: '' };
}
// p 每一案查到哪裡（網頁自己的 JSON）、done {案子: 幾顆星}、n {案子: 班上幾個人破過}
function mystFor_(seat) {
  const k = 'myst|' + seat, ca = CacheService.getScriptCache(), hit = ca.get(k); let o;
  if (hit) o = JSON.parse(hit); else { const R = mystRow_(seat); o = { p: R.p, done: R.done }; try { ca.put(k, JSON.stringify(o), 21600); } catch (e) {} }
  const cls = classOf_(seat) || '', all = cachedSoft_('mystn', 900, 1800, function () {
    const sh = ss_().getSheetByName(MYST_NAME), n = sh ? sh.getLastRow() - 1 : 0, r = {}; if (n < 1) return r;
    sh.getRange(2, 1, n, 3).getValues().forEach(function (v) { const c = classOf_(parseInt(v[0], 10)); if (!c) return; const d = mystDone_(v[2]); Object.keys(d).forEach(function (i) { (r[c] = r[c] || {})[i] = (r[c][i] || 0) + 1; }); });
    return r;
  });
  o.n = all && all[cls] || {}; o.on = MYST.map(function (x) { return x.id; }); o.rm = 1; return o;   // rm：這一版有連線房間
}
function myst_(seat, b) {
  const p = String(b.p || '').slice(0, 3000), M = b.act === 'done' ? MYST.filter(function (x) { return x.id === b.id; })[0] : null, star = Math.max(1, Math.min(3, parseInt(b.star, 10) || 1));
  if (p && !/^\{[\w\s"':,.{}\[\]-]*\}$/.test(p)) return { ok: false, error: '進度的格式不對' };
  if (b.act === 'done' && !M) return { ok: false, error: '沒有這個案子' };
  if (seat === TEST_SEAT) return { ok: true, test: 1, coin: M ? M.coin : 0, item: M ? M.item : '' };
  const lock = lk_(); lock.waitLock(20000);
  try {
    const R = mystRow_(seat); let coin = 0, item = '', first = false;
    if (M && !R.done[M.id]) {
      first = true; R.done[M.id] = star; const had = bossRows_().filter(function (r) { return r.seat === seat; });
      if (!had.some(function (r) { return r.boss === 'myst:' + M.id; })) {
        coin = M.coin; item = had.some(function (r) { return r.drop === M.item; }) ? '' : M.item;
        bossSheet_().appendRow([new Date(), seat, 'myst:' + M.id, 'win', '', '', '', item, coin, star, '劇本殺・' + M.n]);
        if (MYST.every(function (x) { return R.done[x.id]; })) try { newsAdd_(seat, 'boss', 'myst*all', '破了謎案館的每一個案子！🔍', ''); } catch (e) {}
        bump_();
      }
    }
    if (first || p && p !== R.p) {
      let sh = ss_().getSheetByName(MYST_NAME); if (!sh) { sh = ss_().insertSheet(MYST_NAME); sh.getRange(1, 1, 1, 4).setValues([['座號', '更新時間', '破了哪幾案（幾顆星）', '每一案查到哪裡（系統用，不要改）']]).setFontWeight('bold'); sh.setFrozenRows(1); }
      const row = [[seat, "'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), MYST.filter(function (x) { return R.done[x.id]; }).map(function (x) { return x.id + '★' + R.done[x.id]; }).join(' '), "'" + (p || R.p)]];
      if (R.row) sh.getRange(R.row, 1, 1, 4).setValues(row); else append_(sh, row);
      CacheService.getScriptCache().remove('myst|' + seat); if (first) CacheService.getScriptCache().remove('mystn');
    }
    return { ok: true, coin: coin, item: item, myst: mystFor_(seat) };
  } finally { lock.releaseLock(); }
}

// ===================== 劇本殺連線房間（12/30） =====================
// 老師：「不能線上玩就好嘛」→ 開房間、同學輸入房號，系統分角色，討論、證物、投票都同步。介面在 docs/mystery-room.js。
//   · 房間整個放在快取（mr|房號，6 小時），**不寫試算表**：一個人每 4 秒問一次，碰試算表就會拖慢全校交卷。結束的時候才在「劇本殺房間」寫一列
//   · 學生不能自由打字（全站的規矩）。訊息只收代號：q 問題、r 回答、s 自己的口供、x 自己的祕密，後面最多接一個時間／人／證物；句子由網頁組出來
//   · 角色隨機，但是已經知道答案的人優先演犯人，不然他一投票就破案了
//   · 投票要到真相那一步才會送出去（mroomPub_），之前只說誰投過了
//   · 要三個人同時在線上，平常很難碰到（第 26 節），所以可以「約時間」：約今天幾點，同學按「我也要」，時間到前 15 分鐘房號就能進去。約的放在指令碼屬性 MRBOOK
const ROOM = { min: 3, max: 8, ttl: 21600, live: 45000, mins: [0, 4, 3, 6, 6, 6, 2, 0], coin: 30, msg: 90 }, ROOM_LOG = '劇本殺房間';
// s 走到哪一步：0 等人 1 讀劇本 2 自我介紹 3 第一輪證物 4 第二輪 5 第三輪 6 投票 7 真相
function mroomGet_(c) { const t = /^\d{4}$/.test(String(c)) && CacheService.getScriptCache().get('mr|' + c); return t ? JSON.parse(t) : null; }
function mroomPut_(o) { o.v++; CacheService.getScriptCache().put('mr|' + o.c, JSON.stringify(o), ROOM.ttl); }
function mroomSee_(o, seat) { CacheService.getScriptCache().put('mrp|' + o.c + '|' + seat, String(Date.now()), 300); }
function mroomLive_(o) { const ks = o.P.map(function (p) { return 'mrp|' + o.c + '|' + p.s; }), g = CacheService.getScriptCache().getAll(ks), now = Date.now(); return o.P.filter(function (p, i) { return !p.x && now - (+g[ks[i]] || 0) < ROOM.live; }).map(function (p) { return p.s; }); }
function mroomPub_(o, seat) {
  const open = o.s === 7;
  return { ok: true, now: Date.now(), me: seat, on: mroomLive_(o), room: { c: o.c, v: o.v, h: o.h, pub: o.pub, id: o.id, s: o.s, t: o.t, min: ROOM.mins[o.s], g: o.g, E: o.E, M: o.M, win: open ? o.win : null,
    P: o.P.map(function (p) { return { s: p.s, n: p.n, a: p.a, r: p.r, x: p.x || 0, rd: p.rd === o.s && o.s > 0 ? 1 : 0, vd: p.v ? 1 : 0, v: open ? p.v || '' : p.s === seat ? p.v || '' : '', kn: p.kn }; }) } };
}
// 大廳看得到的房間：還在等人、房主還在線上
function mroomList_(set, del) {
  const ca = CacheService.getScriptCache(); let L = JSON.parse(ca.get('mrooms') || '[]');
  if (set) { L = L.filter(function (x) { return x.c !== set.c; }); if (set.pub && set.s === 0) L.push({ c: set.c, id: set.id, h: set.h, hn: (set.P.filter(function (p) { return p.s === set.h; })[0] || {}).n || '', n: set.P.length }); }
  if (del) L = L.filter(function (x) { return x.c !== del; });
  const ks = L.map(function (x) { return 'mrp|' + x.c + '|' + x.h; }), g = ks.length ? ca.getAll(ks) : {}, now = Date.now();
  L = L.filter(function (x, i) { return now - (+g[ks[i]] || 0) < 90000; }).slice(-20); ca.put('mrooms', JSON.stringify(L), 3600); return L;
}
function mrBook_(L) {   // 約好的場次。給 L 就存起來；過了時間 20 分鐘就不見
  const ca = CacheService.getScriptCache(), P = PropertiesService.getScriptProperties(), now = Date.now(); if (L) { const t = JSON.stringify(L); P.setProperty('MRBOOK', t); ca.put('mrbook', t, 21600); return L; }
  let t = ca.get('mrbook'); if (t == null) { t = P.getProperty('MRBOOK') || '[]'; ca.put('mrbook', t, 21600); } return JSON.parse(t).filter(function (b) { return now < b.at + 1200000; });
}
function mroomHall_(seat) {   // 謎案館和首頁看到的：正在等人的房間、約好的場次
  const R = mroomList_(), ro = roster_(), nm = function (s) { return ro[s] ? givenName(ro[s]) : s + ' 號'; };
  return { rooms: R.map(function (x) { return { c: x.c, id: x.id, hn: x.hn, n: x.n, mine: x.h === seat ? 1 : 0 }; }),
    books: mrBook_().filter(function (b) { return !R.some(function (x) { return x.c === b.c; }); }).sort(function (a, b) { return a.at - b.at; }).map(function (b) { return { c: b.c, id: b.id, at: b.at, hn: nm(b.h), nm: b.p.map(nm), me: b.p.indexOf(seat) >= 0 ? 1 : 0, mine: b.h === seat ? 1 : 0, open: Date.now() > b.at - 900000 ? 1 : 0 }; }) };
}
function mroomPoll_(p) {
  const o = mroomGet_(p.c), seat = parseInt(p.s, 10); if (!o) return { ok: false, gone: 1, error: '這個房間已經關了' };
  const me = o.P.filter(function (x) { return x.s === seat && x.k === p.k; })[0]; if (!me || me.x) return { ok: false, gone: 1, error: '你已經不在這個房間裡' };
  mroomSee_(o, seat); if (+p.v === o.v) return { ok: true, now: Date.now(), v: o.v, on: mroomLive_(o) };
  return mroomPub_(o, seat);
}
const mroomAv_ = function (a) { const o = {}; if (a && typeof a === 'object') Object.keys(a).slice(0, 40).forEach(function (k) { if (/^\w{1,8}$/.test(k) && /^\w{1,24}$/.test(String(a[k]))) o[k] = String(a[k]); }); return o; };
const mroomKn_ = function (L) { return (Array.isArray(L) ? L : []).filter(function (x) { return MYST.some(function (m) { return m.id === x; }); }).slice(0, 30); };
function mroomStep_(o, s) {   // 換到下一步：這一輪沒人打開的證物自動打開；進到真相就算票
  const m = MYST.filter(function (x) { return x.id === o.id; })[0], now = Date.now();
  if (o.s === 4) m.e.slice(0, 3).forEach(function (e) { if (!o.E.some(function (y) { return y[0] === e; })) o.E.push([e, 0]); });
  if (o.s === 5) m.e.forEach(function (e) { if (!o.E.some(function (y) { return y[0] === e; })) o.E.push([e, 0]); });
  o.s = s; o.t = now; o.M.push([++o.mi, 0, 0, 'st' + s]);
  if (s === 7) { const n = {}; o.P.forEach(function (p) { if (p.v) n[p.v] = (n[p.v] || 0) + 1; }); const top = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }); o.win = !!top.length && top[0] === m.c[0] && (top.length < 2 || n[top[0]] > n[top[1]]) ? 1 : 0; mroomList_(null, o.c);
    try { let sh = ss_().getSheetByName(ROOM_LOG); if (!sh) { sh = ss_().insertSheet(ROOM_LOG); sh.getRange(1, 1, 1, 7).setValues([['結束時間', '房號', '案子', '誰演誰', '結果', '說了幾句話', '玩了幾分鐘']]).setFontWeight('bold'); sh.setFrozenRows(1); }
      append_(sh, [["'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), "'" + o.c, m.n, o.P.map(function (p) { return p.s + '：' + (p.r || '偵探') + (p.x ? '（離開）' : ''); }).join('、'), o.win ? '抓到犯人' : '犯人逃走', o.M.filter(function (x) { return x[1]; }).length, Math.round((now - o.t0) / 60000)]]); } catch (e) {} }
}
function mroomGo_(o) {   // 線上的人都按「我好了」（或都投完票）就自動往下
  const on = mroomLive_(o), A = o.P.filter(function (p) { return on.indexOf(p.s) >= 0; }); if (o.s < 1 || o.s > 6 || A.length < 1) return;
  if (o.s === 6 ? A.every(function (p) { return p.v; }) : A.every(function (p) { return p.rd === o.s; })) mroomStep_(o, o.s + 1);
}
function mroom_(seat, b) {
  const act = String(b.act || ''); if (act === 'list') return Object.assign({ ok: true, now: Date.now() }, mroomHall_(seat));
  if (act === 'claim') return mroomClaim_(seat, b);
  const lock = lk_(); if (!lock.tryLock(12000)) return { ok: false, busy: 1, error: '現在很多人在用，等一下再按一次' };
  try {
    const now = Date.now(), nm = roster_()[seat] ? givenName(roster_()[seat]) : seat + ' 號', mk = function () { return { s: seat, n: nm, a: mroomAv_(b.a), r: '', k: Utilities.getUuid().replace(/-/g, '').slice(0, 12), kn: mroomKn_(b.kn) }; };
    const B = mrBook_(), code = function () { let c = ''; for (let i = 0; i < 30 && (!c || mroomGet_(c) || B.some(function (x) { return x.c === c; })); i++) c = String(1000 + Math.floor(Math.random() * 9000)); return c; };
    const make = function (c, id, pub, bk) { const p = mk(), o = { c: c, v: 0, h: seat, pub: pub ? 1 : 0, id: id, s: 0, t: now, t0: now, g: 0, mi: 0, P: [p], E: [], M: [], win: null, bk: bk || 0 }; mroomSee_(o, seat); mroomPut_(o); mroomList_(o); const r = mroomPub_(o, seat); r.k = p.k; return r; };
    if (act === 'open' || act === 'book') {
      if (!MYST.some(function (m) { return m.id === b.id; })) return { ok: false, error: '沒有這個案子' };
      if (act === 'open') return make(code(), b.id, b.pub);
      const at = +b.at, day = 'yyyy-MM-dd'; if (!(at > now && fmt_(new Date(at), day) === fmt_(new Date(now), day) && +fmt_(new Date(at), 'HH') < 22)) return { ok: false, error: '只能約今天晚上 10 點以前' };
      if (B.some(function (x) { return x.h === seat; })) return { ok: false, error: '你已經約了一場。先取消那一場，才能再約。' }; if (B.length >= 12) return { ok: false, error: '今天約的場次太多了，先加入別人的吧。' };
      B.push({ c: code(), id: b.id, at: at, h: seat, p: [seat] }); mrBook_(B); return Object.assign({ ok: true, now: now }, mroomHall_(seat));
    }
    if (act === 'come') {   // 我也要／取消；約的人自己取消，整場就取消
      const x = B.filter(function (y) { return y.c === b.c; })[0]; if (!x) return Object.assign({ ok: false, error: '這一場已經取消了' }, mroomHall_(seat));
      if (b.off) { x.p = x.p.filter(function (s) { return s !== seat; }); mrBook_(x.h === seat ? B.filter(function (y) { return y !== x; }) : B); } else { if (x.p.indexOf(seat) < 0) { if (x.p.length >= ROOM.max) return { ok: false, error: '這一場滿了' }; x.p.push(seat); } mrBook_(B); }
      return Object.assign({ ok: true, now: now }, mroomHall_(seat));
    }
    const o = mroomGet_(b.c), bk = B.filter(function (x) { return x.c === String(b.c); })[0];
    if (!o && bk && act === 'join') { if (now < bk.at - 900000) return { ok: false, error: '這一場約在 ' + fmt_(new Date(bk.at), 'yyyy-MM-dd HH:mm').slice(11) + '，開始前 15 分鐘才能進去。' }; return make(bk.c, bk.id, 1, bk.h); }
    if (!o) return { ok: false, gone: 1, error: '找不到這個房間。房號對嗎？' };
    let me = o.P.filter(function (p) { return p.s === seat; })[0];
    if (act === 'join') {
      if (me && !(me.x && o.s === 0)) { me.x = 0; me.k = mk().k; me.a = mroomAv_(b.a); }   // 換裝置、重新整理：回到原本的位子
      else if (o.s !== 0) return { ok: false, error: '這一間已經開始玩了' };
      else { o.P = o.P.filter(function (p) { return p.s !== seat; }); if (o.P.length >= ROOM.max) return { ok: false, error: '這個房間滿了' }; me = mk(); o.P.push(me); }
      if (o.bk === seat && o.s === 0) o.h = seat;   // 約的人到了，房主還給他
      mroomSee_(o, seat); mroomPut_(o); mroomList_(o); const r = mroomPub_(o, seat); r.k = me.k; return r;
    }
    if (!me || me.x) return { ok: false, gone: 1, error: '你不在這個房間裡' }; mroomSee_(o, seat);
    if (o.h !== seat) { const on = mroomLive_(o); if (on.indexOf(o.h) < 0 && on[0] === seat) o.h = seat; }   // 房主斷線了，換第一個還在線上的人
    const host = o.h === seat, over = o.s > 0 && o.s < 7 && now - o.t > ROOM.mins[o.s] * 60000, M = MYST.filter(function (x) { return x.id === o.id; })[0];
    if (act === 'leave') {
      if (o.s === 0) o.P = o.P.filter(function (p) { return p.s !== seat; }); else me.x = 1;
      const L = o.P.filter(function (p) { return !p.x; }); if (!L.length) { CacheService.getScriptCache().remove('mr|' + o.c); mroomList_(null, o.c); return { ok: true, left: 1 }; }
      if (o.h === seat) { const on = mroomLive_(o); o.h = (L.filter(function (p) { return on.indexOf(p.s) >= 0; })[0] || L[0]).s; }
      if (o.s > 0 && o.s < 7) mroomGo_(o); mroomPut_(o); mroomList_(o); return { ok: true, left: 1 };
    }
    if (act === 'set' && host && o.s === 0) { if (b.id && MYST.some(function (m) { return m.id === b.id; })) o.id = b.id; if (b.pub != null) o.pub = b.pub ? 1 : 0; mroomList_(o); }
    else if (act === 'start') {
      if (!host || o.s !== 0) return { ok: false, error: '只有房主可以開始' };
      const on = mroomLive_(o); o.P = o.P.filter(function (p) { return p.s === seat || on.indexOf(p.s) >= 0; }); if (o.P.length < ROOM.min) { mroomPut_(o); mroomList_(o); return Object.assign(mroomPub_(o, seat), { warn: '線上要有 3 個人才能開始' }); }
      const Q = o.P.map(function (p) { return { p: p, k: p.kn.indexOf(o.id) >= 0 ? 0 : 1, z: Math.random() }; }).sort(function (a, c) { return a.k - c.k || a.z - c.z; }), R = M.c.slice(0, Math.min(5, Q.length)), cul = Q.shift(); cul.p.r = R.shift();
      Q.sort(function (a, c) { return a.z - c.z; }).forEach(function (q) { q.p.r = R.length ? R.splice(Math.floor(Math.random() * R.length), 1)[0] : ''; });
      o.P.forEach(function (p) { p.rd = 0; p.v = ''; }); o.E = []; o.M = []; o.mi = 0; o.t0 = now; o.g++; mroomStep_(o, 1); mroomList_(null, o.c); if (bk) mrBook_(B.filter(function (x) { return x !== bk; }));
    }
    else if (act === 'ready') { if (o.s > 0 && o.s < 6 && +b.s === o.s) { me.rd = b.off ? 0 : o.s; mroomGo_(o); } }
    else if (act === 'next') { if (!host && !over) return { ok: false, error: '時間還沒到，請房主按下一步' }; if (o.s > 0 && o.s < 7 && +b.s === o.s) mroomStep_(o, o.s + 1); }
    else if (act === 'ev') { const i = M.e.indexOf(b.e); if (i >= 0 && (o.s === 4 && i < 3 || o.s === 5) && !o.E.some(function (y) { return y[0] === b.e; })) { o.E.push([b.e, seat]); o.M.push([++o.mi, seat, 0, 'e:' + b.e]); } }
    else if (act === 'say') {
      const k = String(b.k || ''), to = parseInt(b.to, 10) || 0; if (!/^(q\d{1,2}|r\d{1,2})(:\w{1,12})?$|^[sx]\d$/.test(k) || to && !o.P.some(function (p) { return p.s === to; })) return { ok: false, error: '這句話送不出去' };
      if (o.s < 2 || o.s > 6) return { ok: false, error: '自我介紹開始以後才能說話' }; if (!o.M.some(function (x) { return x[4] && x[4] === b.i; })) o.M.push([++o.mi, seat, to, k, String(b.i || '').slice(0, 10)]); o.M = o.M.slice(-ROOM.msg);
    }
    else if (act === 'vote') { if (o.s === 6 && M.c.indexOf(b.r) >= 0 && b.r !== me.r) { me.v = b.r; mroomGo_(o); } }
    else if (act === 'again') { if (host && o.s === 7) { o.P = o.P.filter(function (p) { return !p.x; }); o.P.forEach(function (p) { if (p.kn.indexOf(o.id) < 0) p.kn.push(o.id); p.r = ''; p.v = ''; p.rd = 0; }); o.s = 0; o.t = now; o.E = []; o.M = []; o.win = null; mroomList_(o); } }
    else return { ok: false, error: '看不懂這個動作' };
    mroomPut_(o); return mroomPub_(o, seat);
  } finally { lock.releaseLock(); }
}
// 玩完一場的代幣：一個案子一輩子一次，投對（或犯人成功逃走）多 10 枚
function mroomClaim_(seat, b) {
  const o = mroomGet_(b.c), me = o && o.P.filter(function (p) { return p.s === seat && !p.x; })[0]; if (!me || o.s !== 7) return { ok: false, error: '這一場還沒結束' };
  const M = MYST.filter(function (x) { return x.id === o.id; })[0]; if (!me.v && !o.M.some(function (x) { return x[1] === seat; })) return { ok: true, coin: 0 };   // 整場都沒動
  if (seat === TEST_SEAT) return { ok: true, test: 1, coin: ROOM.coin };
  const lock = lk_(); lock.waitLock(20000);
  try {
    if (bossRows_().some(function (r) { return r.seat === seat && r.boss === 'mroom:' + o.id; })) return { ok: true, coin: 0 };
    const good = me.r === M.c[0] ? !o.win : me.v === M.c[0], coin = ROOM.coin + (good ? 10 : 0);
    bossSheet_().appendRow([new Date(), seat, 'mroom:' + o.id, 'win', '', '', '', '', coin, '', '連線劇本殺・' + M.n]); bump_(); return { ok: true, coin: coin };
  } finally { lock.releaseLock(); }
}

// ===================== 故事「消失的字」（12/30） =====================
// 老師要的：「把學生的闖關地圖跟 BOSS 增加，可否讓學生到不同點，會像 RPG 一樣有劇情」。
// 五章，每章一張地圖。對話、任務、地圖都在網頁（docs/story.js），任務裡的練習走原本的「未踏地探險」，所以成績、雙倍代幣都不用另外算。
// 伺服器只做兩件事：記住走到哪裡（學校電腦會還原，不能只放瀏覽器）、每章第一次走完給一次獎勵。
//   · 走到哪裡由網頁說了算，跟每日一關一樣，所以**不可以拿來排名**；不要列誰走到第幾章
//   · 獎勵寫在「BOSS戰」分頁（BOSS 欄是 story:第幾章），代幣和寶物都走原本的路，也不佔一天 3 隻的名額
const STORY_NAME = '故事', STORY_CH = [
  { n: '港口鎮', coin: 30, item: 'acc:captainhat' }, { n: '螢火森林', coin: 30, item: 'hold:fireflylamp' }, { n: '齒輪城', coin: 40, item: 'hold:baton' },
  { n: '鏡湖', coin: 40, item: 'scene:mirrorlake' }, { n: '空白城堡', coin: 80, item: 'hold:lastpage' },
  { n: '山丘學校', coin: 40, item: 'hold:whisperjar' }, { n: '風沙之地', coin: 40, item: 'pet:camel' }, { n: '海底劇場', coin: 80, item: 'scene:shellstage' }];   // 6–8 是第二部「沒有聲音的早晨」
function storyRow_(seat) {
  const sh = ss_().getSheetByName(STORY_NAME), n = sh ? sh.getLastRow() - 1 : 0; if (n < 1) return { row: 0, c: 0, d: '', p: '' };
  const V = sh.getRange(2, 1, n, 5).getValues();
  for (let i = 0; i < n; i++) if (parseInt(V[i][0], 10) === seat) return { row: i + 2, c: parseInt(V[i][2], 10) || 0, d: String(V[i][3]).replace(/^'/, ''), p: String(V[i][4]).replace(/^'/, '') };
  return { row: 0, c: 0, d: '', p: '' };
}
// c 走完幾章、d 最後一章是哪一天走完的（下一章隔天才開）、p 這一章走到哪裡（網頁自己的 JSON）
function storyFor_(seat) {
  const k = 'story|' + seat, ca = CacheService.getScriptCache(), hit = ca.get(k); let o;
  if (hit) o = JSON.parse(hit); else { const R = storyRow_(seat); o = { c: R.c, d: R.d, p: R.p }; try { ca.put(k, JSON.stringify(o), 21600); } catch (e) {} }
  o.ch = STORY_CH; return o;
}
function story_(seat, b) {
  const p = String(b.p || '').slice(0, 600), done = b.act === 'done' ? parseInt(b.ch, 10) : 0, today = fmt_(new Date(), 'yyyy-MM-dd');
  if (p && !/^\{[\w\s"':,.{}\[\]-]*\}$/.test(p)) return { ok: false, error: '進度的格式不對' };
  if (b.act === 'done' && !(done >= 1 && done <= STORY_CH.length)) return { ok: false, error: '沒有這一章' };
  if (seat === TEST_SEAT) return { ok: true, test: 1, coin: done ? STORY_CH[done - 1].coin : 0, item: done ? STORY_CH[done - 1].item : '' };
  const lock = lk_(); lock.waitLock(20000);
  try {
    const R = storyRow_(seat), c = Math.max(R.c, done); let coin = 0, item = '';
    if (done > R.c + 1) return { ok: false, error: '前面還有一章沒走完' };
    if (done && done > R.c) {
      const had = bossRows_().filter(function (r) { return r.seat === seat; }), S = STORY_CH[done - 1];
      if (!had.some(function (r) { return r.boss === 'story:' + done; })) {
        coin = S.coin; item = had.some(function (r) { return r.drop === S.item; }) ? '' : S.item;
        bossSheet_().appendRow([new Date(), seat, 'story:' + done, 'win', '', '', '', item, coin, '', '故事・第 ' + done + ' 章 ' + S.n]);
        if (done === 5) try { newsAdd_(seat, 'boss', 'story*end', '走完了故事《消失的字》，把世界上的字全部找回來了！📖', ''); } catch (e) {}
        if (done === 8) try { newsAdd_(seat, 'boss', 'story*end2', '走完了故事第二部《沒有聲音的早晨》，把大家的聲音帶回來了！🐚', ''); } catch (e) {}
        bump_();
      }
    }
    if (done || p !== R.p) {
      let sh = ss_().getSheetByName(STORY_NAME); if (!sh) { sh = ss_().insertSheet(STORY_NAME); sh.getRange(1, 1, 1, 5).setValues([['座號', '更新時間', '走完幾章', '最後一章哪天走完', '這一章的進度（系統用，不要改）']]).setFontWeight('bold'); sh.setFrozenRows(1); }
      const row = [[seat, "'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), c, "'" + (done > R.c ? today : R.d), "'" + (done ? '' : p)]];
      if (R.row) sh.getRange(R.row, 1, 1, 5).setValues(row); else append_(sh, row);
      CacheService.getScriptCache().remove('story|' + seat);
    }
    return { ok: true, coin: coin, item: item, story: storyFor_(seat) };
  } finally { lock.releaseLock(); }
}

// ===================== 寒假環島（1/20–2/28） =====================
// 放假的時候一天只剩 7 個人左右，連續天數也都斷在放假。給一個「每天走一站」的理由：8 題沒做過的題 → 一段英文 → 蓋章，21 站繞台灣一圈。
// 地圖、文章、印章都在網頁（docs/tour.js），練習走原本的「未踏地探險」，成績和雙倍代幣不用另外算。伺服器只記走到哪裡、給獎勵。
//   · 一天最多 per 站，讓它走得久一點；漏掉幾天沒關係，不扣東西也不提醒
//   · 走到哪裡是網頁說了算，**不可以拿來排名**。只說全校一共走了幾站，不要列誰走到哪裡、誰沒走
//   · 沒送成功的章，網頁下次打開會帶著當天的日期補送，所以一天幾站是看那個日期算的
// 明年要用：改 pre（開始預告）、open、end 三個日期，把「環島」分頁改名留著，「BOSS戰」的 tour: 也會擋住重領，代號要換一個
const TOUR_NAME = '環島', TOUR = { pre: '2027-01-16', open: '2027-01-20', end: '2027-02-28', n: 21, per: 2, coin: 12, items: { 7: 'hold:bento', 14: 'scene:seatrain', 21: 'pet:sikadeer' } };
function tourRow_(seat) {
  const sh = ss_().getSheetByName(TOUR_NAME), n = sh ? sh.getLastRow() - 1 : 0; if (n < 1) return { row: 0, n: 0, g: -1, d: [] };
  const V = sh.getRange(2, 1, n, 5).getValues();
  for (let i = 0; i < n; i++) if (parseInt(V[i][0], 10) === seat) return { row: i + 2, n: parseInt(V[i][2], 10) || 0, g: V[i][3] === '' ? -1 : parseInt(V[i][3], 10) - 1, d: String(V[i][4]).replace(/^'/, '').split(' ').filter(String) };
  return { row: 0, n: 0, g: -1, d: [] };
}
// n 蓋了幾個章、d 每個章是哪一天、g 到了還沒蓋章的那一站（0 起算，沒有是 -1）、all 全校一共幾站。不在期間內回傳 null，網頁就不會出現（老師隨時可以試玩）
function tourFor_(seat) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'); if ((today < TOUR.pre || today > TOUR.end) && !isStaff_(seat)) return null;
  const k = 'tour|' + seat, ca = CacheService.getScriptCache(), hit = ca.get(k); let o;
  if (hit) o = JSON.parse(hit); else { const R = tourRow_(seat); o = { n: R.n, g: R.g, d: R.d }; try { ca.put(k, JSON.stringify(o), 21600); } catch (e) {} }
  o.all = today < TOUR.open ? 0 : cachedSoft_('tourall', 900, 1800, function () { const sh = ss_().getSheetByName(TOUR_NAME), n = sh ? sh.getLastRow() - 1 : 0; return n < 1 ? 0 : sh.getRange(2, 3, n, 1).getValues().reduce(function (a, v) { return a + (parseInt(v[0], 10) || 0); }, 0); }) || 0;
  o.pre = TOUR.pre; o.open = TOUR.open; o.end = TOUR.end; o.per = TOUR.per; o.coin = TOUR.coin; o.items = TOUR.items; return o;
}
function tour_(seat, b) {
  const n = parseInt(b.n, 10), today = fmt_(new Date(), 'yyyy-MM-dd'), st = b.act === 'st', day = st && /^\d{4}-\d\d-\d\d$/.test(b.d) && b.d >= TOUR.open && b.d <= today ? b.d : today;
  if (!(st ? n >= 1 && n <= TOUR.n : b.act === 'go' && n >= 0 && n < TOUR.n)) return { ok: false, error: '沒有這一站' };
  if (seat === TEST_SEAT || isStaff_(seat) && today < TOUR.open) return { ok: true, test: 1 };
  if (day < TOUR.open || day > TOUR.end) return { ok: false, error: '環島的時間過了' };
  const lock = lk_(); lock.waitLock(20000);
  try {
    const R = tourRow_(seat); let coin = 0, item = '';
    if (n <= (st ? R.n : R.n - 1)) return { ok: true, tour: tourFor_(seat) };   // 已經記過了（重送）
    if (n > (st ? R.n + 1 : R.n)) return { ok: false, error: '前面還有一站沒走完', tour: tourFor_(seat) };
    if (st && R.d.filter(function (x) { return x === day; }).length >= TOUR.per) return { ok: false, error: '今天走了 ' + TOUR.per + ' 站，明天再出發', tour: tourFor_(seat) };
    if (st) {
      R.n = n; R.g = -1; R.d.push(day); const had = bossRows_().filter(function (r) { return r.seat === seat; });
      if (!had.some(function (r) { return r.boss === 'tour:' + n; })) {
        coin = TOUR.coin; item = TOUR.items[n] && !had.some(function (r) { return r.drop === TOUR.items[n]; }) ? TOUR.items[n] : '';
        append_(bossSheet_(), [[new Date(), seat, 'tour:' + n, 'win', '', '', '', item, coin, '', '寒假環島・第 ' + n + ' 站']]);
        if (n === TOUR.n) try { newsAdd_(seat, 'boss', 'tour*end', '寒假環島一圈，21 站全部走完了！🗺️', ''); } catch (e) {}
      }
    } else R.g = n;
    let sh = ss_().getSheetByName(TOUR_NAME); if (!sh) { sh = ss_().insertSheet(TOUR_NAME); sh.getRange(1, 1, 1, 5).setValues([['座號', '更新時間', '蓋了幾個章', '到了還沒蓋章的那一站', '每個章是哪一天']]).setFontWeight('bold'); sh.setFrozenRows(1); }
    const row = [[seat, "'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), R.n, R.g < 0 ? '' : R.g + 1, "'" + R.d.join(' ')]];
    if (R.row) sh.getRange(R.row, 1, 1, 5).setValues(row); else append_(sh, row);
    SpreadsheetApp.flush(); CacheService.getScriptCache().remove('tour|' + seat); if (coin) bump_();
    return { ok: true, coin: coin, item: item, tour: tourFor_(seat) };
  } finally { lock.releaseLock(); }
}

// ===================== 隱藏地圖、我的小島（12/29） =====================
// 老師問「可以在某些時候觸發隱藏地圖？靠集體成就，或個人可以打造的島嶼空間」，兩個都做，而且接在一起。
// 隱藏地圖：全校一起點燈塔。一個人練習一天（10 題以上）＝一盞，放假日算兩盞；燈夠了霧就散，開到星期日。
//   需要幾盞＝平常一天幾個人（這星期以前 10 個上課日的中位數）× 這星期上課幾天 × rate，星期一就定下來，中途不會變
//   用 11/23–12/20 的紀錄回放：三週在星期四開、一週在星期六開。週末來的人最少，所以開到星期日，讓週末有事做
//   上去讀三句英文線索找寶藏，挖到的是小島的擺設（商店買不到）；四個都有了改給代幣。找到幾句、挖對地方由網頁判斷，跟每日一關一樣，所以不可以拿來排名
//   只說一共幾盞、今天幾個人，不要列誰沒點
// 我的小島：用代幣買擺設自己擺，同學可以來參觀。價錢和有哪些東西在 docs/avatar-items.json 的 isle，加新的不用重新部署
//   參觀的時候可以放禮物：挑一件擺設包成盒子放在他島上，他回家走過去拆開才知道是什麼，東西就變成他的。記在「小島禮物」，送的人付錢；沿用「暫停收禮物」的設定
//   買過幾個看代幣帳（項目「小島」）；打倒過的 BOSS 送一座雕像；寵物、地面的樣子只在網頁上檢查，換了不會多拿任何東西
const ISL_NAME = '小島', ISL_HEAD = ['座號', '姓名', '更新時間', '擺設（系統用，不要改）'], ISL = { max: 80, land: [0, 300, 800, 1500], like: 10, give: 3, box: 12, start: { tree: 2, flowers: 2, stone: 4, tent: 1 } };   // 最多擺幾個、土地第幾級多少錢、一天最多幫幾座島留椰子樹、一天最多放幾份禮物、一座島最多幾個沒拆的禮物盒、一開始送的東西（空空的島不知道怎麼開始）
const ISL_G = ['meadow', 'sea', 'forest', 'sakura', 'snow', 'volcano', 'castle', 'galaxy'];
const DIG_NAME = '藏寶圖', DIG_HEAD = ['星期一', '時間', '座號', '姓名', '地圖', '寶物'], DIG_FROM = '2026-12-28';
const LMP = { rate: 0.75, days: 10, off: 2, coin: 60 }, DIG_MAPS = [['wreck', '沉船灣'], ['sky', '雲上神殿'], ['cave', '水晶洞窟'], ['candy', '糖果鎮']];
function digRows_() {
  const sh = ss_().getSheetByName(DIG_NAME), n = sh ? sh.getLastRow() - 1 : 0;
  return n < 1 ? [] : sh.getRange(2, 1, n, DIG_HEAD.length).getValues().map(function (r) { return { w: dstr_(r[0]).slice(0, 10), s: parseInt(r[2], 10), m: String(r[4]), k: String(r[5]) }; });
}
const lampMap_ = function (w) { return DIG_MAPS[Math.max(0, Math.round((Date.parse(w) - Date.parse(DIG_FROM)) / 6048e5)) % DIG_MAPS.length]; };
function lampCalc_(today) {
  offLoad_();
  const X = thfDays_(), w = mondayOf_(today), who = Object.keys(X).filter(function (s) { return !isStaff_(+s); }), num = function (d) { return who.filter(function (s) { return X[s][d]; }).length; }, L = [];
  for (let y = shift_(w, -1), k = 0; L.length < LMP.days && k < 60 && y >= '2026-11-16'; y = shift_(y, -1), k++) if (!offDay(y)) L.push(num(y));
  L.sort(function (a, b) { return a - b; }); const m = L.length ? (L[(L.length - 1) >> 1] + L[L.length >> 1]) / 2 : 0;
  let nd = 0, n = 0; for (let i = 0; i < 7; i++) { const d = shift_(w, i), off = offDay(d); if (!off) nd++; if (d <= today) n += num(d) * (off ? LMP.off : 1); }
  const got = {}; digRows_().forEach(function (r) { if (r.w === w) got[r.s] = r.k; });
  const box = {}; ibxRows_().forEach(function (r) { if (!r.open) box[r.to] = (box[r.to] || 0) + 1; });
  return { w: w, n: n, need: Math.max(10, Math.round(m * Math.max(1.5, nd) * LMP.rate)), today: num(today), on: who.filter(function (s) { return X[s][today]; }).map(Number), got: got, box: box };   // 整個星期都放假（寒假）用一天半算，不然是 0 盞
}
function lampFor_(seat, fresh) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), D = cachedSoft_('lamp1|' + today, 21600, fresh ? 0 : 60, function () { return lampCalc_(today); }), M = lampMap_(D.w);
  return { n: D.n, need: D.need, today: D.today, me: D.on.indexOf(seat) >= 0 ? 1 : 0, open: D.n >= D.need || isStaff_(seat) ? 1 : 0, pre: D.n < D.need && isStaff_(seat) ? 1 : 0, w: D.w, end: shift_(D.w, 6), map: M[0], name: M[1], got: D.got[seat] || '', box: D.box[seat] || 0, off: LMP.off, land: ISL.land, max: ISL.max };
}
const IBX_NAME = '小島禮物', IBX_HEAD = ['時間', '座號', '姓名', '給誰', '禮物', 'x', 'y', '拆開的時間', '包裝'];
let IBX_R = null;
function ibxRows_() {
  if (IBX_R) return IBX_R;
  const sh = ss_().getSheetByName(IBX_NAME), n = sh ? sh.getLastRow() - 1 : 0;
  return IBX_R = n < 1 ? [] : sh.getRange(2, 1, n, IBX_HEAD.length).getValues().map(function (r, i) { return { row: i + 2, d: dstr_(r[0]).slice(0, 10), from: parseInt(r[1], 10), to: parseInt(r[3], 10), k: String(r[4]), x: Number(r[5]) || 0, y: Number(r[6]) || 0, open: dstr_(r[7]).slice(0, 10), w: Number(r[8]) || 0 }; });
}
function isleItems_() { return (avItems_().isle || { items: [] }).items; }
function isleOwn_(seat) {   // {own: {代號: 幾個}, lv: 土地幾級}
  const own = Object.assign({}, ISL.start); let lv = 0;
  ledger_().forEach(function (x) { if (x.seat !== seat || x.item !== ISL_NAME) return; if (x.ref.indexOf('land:') === 0) { lv = Math.max(lv, Number(x.ref.slice(5)) || 0); return; } const a = x.ref.split('*'); own[a[0]] = (own[a[0]] || 0) + (Number(a[1]) || 1); });
  digRows_().forEach(function (r) { if (r.s === seat && !/^coin/.test(r.k)) own[r.k] = (own[r.k] || 0) + 1; });
  ibxRows_().forEach(function (r) { if (r.to === seat && r.open) own[r.k] = (own[r.k] || 0) + 1; });
  bossRows_().forEach(function (r) { if (r.seat === seat && r.win && !r.md && bossOf_(r.boss)) own['boss:' + r.boss] = 1; });
  return { own: own, lv: lv };
}
function isleRows_() {
  const sh = ss_().getSheetByName(ISL_NAME), n = sh ? sh.getLastRow() - 1 : 0;
  return n < 1 ? [] : sh.getRange(2, 1, n, ISL_HEAD.length).getValues().map(function (r, i) { let v = {}; try { v = JSON.parse(String(r[3])); } catch (e) {} return { row: i + 2, s: parseInt(r[0], 10), d: dstr_(r[2]).slice(0, 10), v: v }; });
}
function isle_(seat, b) {
  const act = String(b.act || 'get'), today = fmt_(new Date(), 'yyyy-MM-dd'), ro = roster_();
  if (act === 'list') return { ok: true, list: isleRows_().filter(function (r) { return ro[r.s] && r.s !== seat && r.s !== TEST_SEAT && (r.v.L || []).length >= 3; }).map(function (r) { return { s: r.s, n: givenName(ro[r.s]), c: classOf_(r.s), k: r.v.L.length, g: r.v.g || ISL_G[0], d: r.d }; }) };
  if (act === 'like') return isleLike_(seat, parseInt(b.to, 10), today);
  if (act === 'dig') return isleDig_(seat, today);
  if (act === 'buy') return isleBuy_(seat, b);
  if (act === 'save') return isleSave_(seat, b);
  if (act === 'give') return isleGive_(seat, b, today);
  if (act === 'open') return isleOpen_(seat, parseInt(b.id, 10));
  const who = parseInt(b.who, 10) || seat, r = isleRows_().filter(function (x) { return x.s === who; })[0], v = (r && r.v) || {};
  if (!ro[who] && who !== seat) return { ok: false, error: '找不到這位同學' };
  const o = { s: who, n: givenName(ro[who] || ''), L: v.L || [], g: v.g || ISL_G[0], d: r ? r.d : '' }, W = isleOwn_(who); o.lv = W.lv;
  o.box = ibxRows_().filter(function (x) { return x.to === who && !x.open; }).map(function (x) { return { id: x.row, x: x.x, y: x.y, w: x.w, n: givenName(ro[x.from] || '') }; });   // 裡面是什麼，拆開才知道
  o.bn = {}; BOSSES.forEach(function (x) { if (W.own['boss:' + x.id]) o.bn[x.id] = x.name; });   // 雕像的名字
  if (who === seat) o.own = W.own; else o.liked = hiRows_().some(function (x) { return x.from === seat && x.to === who && x.d === today && x.e === PALM; }) ? 1 : 0;
  if (who !== seat) o.no = noGift_()[who] ? 1 : 0;
  return { ok: true, isle: o };
}
function isleBuy_(seat, b) {
  const id = String(b.id || ''), n = Math.max(1, Math.min(5, parseInt(b.n, 10) || 1)); let ref = '', cost = 0;
  if (id !== 'land') { const it = isleItems_().filter(function (x) { return x.id === id; })[0]; if (!it || !it.s) return { ok: false, error: '找不到這件' }; ref = n > 1 ? id + '*' + n : id; cost = it.s * n; }
  const res = spend_(seat, ISL_NAME, function () {
    if (id === 'land') { const lv = isleOwn_(seat).lv + 1; if (!ISL.land[lv]) return { error: '土地已經是最大的了' }; return { cost: ISL.land[lv], ref: 'land:' + lv }; }
    return { cost: cost, ref: ref };
  });
  return res.ok ? Object.assign(res, isleOwn_(seat)) : res;
}
function isleSave_(seat, b) {
  if (seat === TEST_SEAT) return { ok: true };
  const lock = lk_(); lock.waitLock(15000);
  try {
    const own = isleOwn_(seat).own, use = {}, L = [];
    (Array.isArray(b.L) ? b.L : []).forEach(function (x) {
      if (!Array.isArray(x) || L.length >= ISL.max) return; const id = String(x[0]), X = Math.round(x[1]), Y = Math.round(x[2]);
      if (!/^[\w:]{1,24}$/.test(id) || !(X >= 0 && X <= 1200 && Y >= 0 && Y <= 860)) return;
      use[id] = (use[id] || 0) + 1; if (use[id] <= (id.indexOf('pet:') === 0 ? 1 : own[id] || 0)) L.push([id, X, Y, x[3] ? 1 : 0]);
    });
    const g = ISL_G.indexOf(String(b.g)) >= 0 ? String(b.g) : ISL_G[0], r = isleRows_().filter(function (x) { return x.s === seat; })[0], row = [[seat, "'" + (roster_()[seat] || ''), "'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), JSON.stringify({ g: g, L: L })]];
    let sh = ss_().getSheetByName(ISL_NAME); if (!sh) { sh = ss_().insertSheet(ISL_NAME); sh.getRange(1, 1, 1, ISL_HEAD.length).setValues([ISL_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
    if (r) sh.getRange(r.row, 1, 1, ISL_HEAD.length).setValues(row); else append_(sh, row);
    return { ok: true, L: L, g: g };
  } finally { lock.releaseLock(); }
}
function isleLike_(seat, to, today) {   // 參觀完留一棵椰子樹。跟打招呼記在同一張表，對方登入會看到；不要拿來排名
  if (!roster_()[to] || to === seat) return { ok: false, error: '找不到這位同學' };
  const lock = lk_(); lock.waitLock(15000);
  try {
    const mine = hiRows_().filter(function (r) { return r.from === seat && r.d === today && r.e === PALM; });
    if (mine.some(function (r) { return r.to === to; })) return { ok: true, liked: 1 };
    if (mine.length >= ISL.like) return { ok: false, error: '今天已經在 ' + ISL.like + ' 座島留過椰子樹了，明天再來' };
    hiSheet_().appendRow([new Date(), seat, to, PALM]); CacheService.getScriptCache().remove('plaza1');
    return { ok: true, liked: 1 };
  } finally { lock.releaseLock(); }
}
function isleGive_(seat, b, today) {
  const to = parseInt(b.to, 10), it = isleItems_().filter(function (x) { return x.id === String(b.id); })[0], x = Math.round(b.x), y = Math.round(b.y), ro = roster_();
  if (!ro[to] || to === seat || to === TEST_SEAT) return { ok: false, error: '找不到這位同學' };
  if (!it || !it.s) return { ok: false, error: '找不到這件' };
  if (!(x >= 0 && x <= 1200 && y >= 0 && y <= 860)) return { ok: false, error: '這裡放不下，換個地方' };
  if (noGift_()[to]) return { ok: false, error: '對方目前暫停收禮物' };
  const res = spend_(seat, '小島送禮', function () {
    IBX_R = null; const L = ibxRows_();
    if (L.filter(function (r) { return r.from === seat && r.d === today; }).length >= ISL.give) return { error: '今天已經放了 ' + ISL.give + ' 份禮物，明天再來' };
    if (L.filter(function (r) { return r.to === to && !r.open; }).length >= ISL.box) return { error: '他的島上已經有 ' + ISL.box + ' 個禮物盒了，等他拆開再送' };
    return { cost: it.s, ref: to + '|' + it.id, done: function () {
      let sh = ss_().getSheetByName(IBX_NAME); if (!sh) { sh = ss_().insertSheet(IBX_NAME); sh.getRange(1, 1, 1, IBX_HEAD.length).setValues([IBX_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
      append_(sh, [["'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), seat, "'" + (ro[seat] || ''), to, it.id, x, y, '', Math.abs(parseInt(b.w, 10) || 0) % 4]]); IBX_R = null;
    } };
  });
  if (res.ok) CacheService.getScriptCache().remove('lamp1|' + today);
  return res;
}
function isleOpen_(seat, id) {
  const lock = lk_(); lock.waitLock(15000);
  try {
    const r = ibxRows_().filter(function (x) { return x.row === id && x.to === seat; })[0]; if (!r) return { ok: false, error: '找不到這個禮物盒' };
    if (!r.open) { ss_().getSheetByName(IBX_NAME).getRange(r.row, 8).setValue("'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss')); r.open = '1'; CacheService.getScriptCache().remove('lamp1|' + fmt_(new Date(), 'yyyy-MM-dd')); }
    return { ok: true, k: r.k, x: r.x, y: r.y, n: givenName(roster_()[r.from] || ''), own: isleOwn_(seat).own };
  } finally { lock.releaseLock(); }
}
function isleDig_(seat, today) {   // 三句線索都找到了：給這張地圖還沒有的那一件，四件都有了改給代幣
  const M = lampMap_(mondayOf_(today)), pool = isleItems_().filter(function (x) { return x.m === M[0]; }).map(function (x) { return x.id; });
  const lock = lk_(); lock.waitLock(15000);
  try {
    const D = lampCalc_(today); if (D.n < D.need && !isStaff_(seat)) return { ok: false, error: '霧還沒散，這個地方還去不了' };
    if (D.got[seat]) return { ok: true, k: D.got[seat], again: 1, isle: lampFor_(seat, true) };
    const own = isleOwn_(seat).own, k = pool.filter(function (x) { return !own[x]; })[0] || 'coin:' + LMP.coin;
    if (isStaff_(seat) || seat === TEST_SEAT) return { ok: true, k: pool[0] || k, test: 1 };   // 老師隨時可以上去看，不留紀錄
    let sh = ss_().getSheetByName(DIG_NAME); if (!sh) { sh = ss_().insertSheet(DIG_NAME); sh.getRange(1, 1, 1, DIG_HEAD.length).setValues([DIG_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
    append_(sh, [["'" + D.w, "'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), seat, "'" + (roster_()[seat] || ''), M[1], k]]);
    if (/^coin/.test(k)) ledgerAdd_(seat, DIG_NAME, -LMP.coin, D.w);
    bump_(); CacheService.getScriptCache().remove('lamp1|' + today);
    return { ok: true, k: k, isle: lampFor_(seat, true) };
  } finally { lock.releaseLock(); }
}

// ===================== 一起玩：單字接龍、擂台（12/28） =====================
// 都不用約人，也不用同時在線上：接龍是「上一個人接完就換下一個人」，擂台是「先擺好，誰來都可以打」。
// 接龍：全校接同一條。打得出單字、選得對中文才接得上；不能連續接兩次，所以一定要有別人。每星期一重新開始。
//   下一個字要用上一個字的最後一個字母開頭；那個字母剩不到 3 個字可以接，就往前一個字母（不然 e、y 開頭的字兩天就用完）
//   可以接的字在 docs/chain.json（網頁和這裡讀同一份），由 tools/chain_words.py 產生
const CHN_NAME = '接龍', CHN_HEAD = ['星期一', '時間', '座號', '姓名', '字', '代幣'], KEY_CHN_URL = 'https://nian-zu.github.io/904ENGVOC/chain.json';
const CHN = { day: 10, pay: 3, hot: 6, box: 25, boxPay: 30, low: 3, goal: [[50, 20], [100, 30], [200, 50]] };   // 一天幾個字、一個字幾枚、⭐字幾枚、第幾個字是寶箱、全校目標（個字, 每個接過的人幾枚）
// 每天一個加分條件（12/29）：不然每天都在接最短、最好想的字。星期一到五輪五種，週末一種。只影響代幣，接不接得上跟以前一樣
const CHN_DAY = [
  ['有 7 個以上的字母', function (x) { return x.length >= 7; }], ['有兩個一樣的字母連在一起，像 ll、ee', function (x) { return /(.)\1/.test(x); }],
  ['有 4 個以上的母音（a、e、i、o、u）', function (x) { return x.replace(/[^aeiou]/g, '').length >= 4; }], ['有 j、k、v、w、x、z 其中一個', function (x) { return /[jkvwxz]/.test(x); }],
  ['有 7 個以上不一樣的字母', function (x) { return x.split('').filter(function (c, i, L) { return L.indexOf(c) === i; }).length >= 7; }], ['開頭和結尾是同一個字母', function (x) { return x[0] === x[x.length - 1]; }]
];
const CHN_UP = 4;
const chnBonus_ = function (d) { return CHN_DAY[Math.min(6, weekday_(d)) - 1]; };
function chnDict_() { return JSON.parse(fetchKeyOrThrow_(CacheService.getScriptCache(), 'chain', KEY_CHN_URL)); }
function chnRows_() {
  const sh = ss_().getSheetByName(CHN_NAME), n = sh ? sh.getLastRow() - 1 : 0;
  return n < 1 ? [] : sh.getRange(2, 1, n, 6).getValues().map(function (r) { return { w: dstr_(r[0]).slice(0, 10), d: dstr_(r[1]).slice(0, 10), s: Number(r[2]) || 0, x: dstr_(r[4]).toLowerCase(), c: Number(r[5]) || 0 }; });
}
const chnDay_ = function (d) { return Math.round((Date.parse(d) - Date.parse('2026-11-13')) / 864e5); };   // 每日單字的第幾天（0 起算），和網頁的 todayIdx 一樣
// 上一個字是 w，下一個要用什麼字母開頭。l 是空的＝什麼都可以
function chnNeed_(dict, used, w) {
  const left = {}; Object.keys(dict).forEach(function (x) { if (!used[x]) left[x[0]] = (left[x[0]] || 0) + 1; });
  for (let i = w.length - 1; i >= 0; i--) if ((left[w[i]] || 0) >= CHN.low) return { l: w[i], i: i, k: left[w[i]] };
  return { l: '', i: -1, k: 0 };
}
function chnSeed_(w, dict) {   // 每星期的第一個字：星期一教的字裡挑一個，結尾字母要好接
  const n = {}, d = chnDay_(w); Object.keys(dict).forEach(function (x) { n[x[0]] = (n[x[0]] || 0) + 1; });
  return Object.keys(dict).filter(function (x) { return dict[x][1] === d; }).sort(function (a, b) { return (n[b[b.length - 1]] || 0) - (n[a[a.length - 1]] || 0) || (a < b ? -1 : 1); })[0] || 'start';
}
function chnAll_() {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), w = mondayOf_(today), dict = chnDict_(), all = chnRows_(), by = {};
  let L = all.filter(function (r) { return r.w === w; }); if (!L.length) L = [{ w: w, d: today, s: 0, x: chnSeed_(w, dict), c: 0 }];
  all.forEach(function (r) { if (r.s && r.w < w) by[r.w] = (by[r.w] || 0) + 1; });
  const used = {}; L.forEach(function (r) { used[r.x] = 1; });
  return { w: w, L: L.map(function (r) { return [r.x, r.s, r.d === today ? 1 : 0, r.c]; }), need: chnNeed_(dict, used, L[L.length - 1].x), rec: Math.max.apply(null, [0].concat(Object.keys(by).map(function (k) { return by[k]; }))), day: today };
}
function chnC_() {
  const c = CacheService.getScriptCache(), hit = c.get('chain1'), today = fmt_(new Date(), 'yyyy-MM-dd');
  if (hit) try { const v = JSON.parse(hit); if (v.day === today) return v; } catch (e) {}
  const v = chnAll_(); try { c.put('chain1', JSON.stringify(v), 90); } catch (e) {}   // 只存 90 秒：剛好有人同時在讀舊的，最多錯 90 秒
  return v;
}
function chnFor_(seat, S, full) {   // full：整條都給；首頁只要最後幾個
  const ro = roster_(), n = S.L.length - (S.L[0][1] ? 0 : 1), who = {}, my = { d: 0, w: 0, c: 0 }; let fol = null;
  S.L.forEach(function (x, i) { if (x[1]) who[x[1]] = 1; if (x[1] !== seat) return; my.w++; my.d += x[2]; my.c += x[3]; const y = S.L[i + 1]; if (y) fol = { x: x[0], nx: y[0], by: ro[y[1]] ? givenName(ro[y[1]]) : '' }; });
  return { w: S.w, n: n, ppl: Object.keys(who).length, need: S.need, my: my, fol: fol, rec: S.rec, today: { t: chnBonus_(S.day)[0], c: CHN_UP }, rule: CHN, u: chnExam_(), at: full ? 0 : Math.max(0, S.L.length - 6),
    L: (full ? S.L : S.L.slice(-6)).map(function (x) { return [x[0], x[1], x[1] ? (ro[x[1]] ? givenName(ro[x[1]]) : '同學') : '']; }) };
}
function chnExam_() { const b = BOSSES.filter(function (x) { return x.id === 'chaos'; })[0]; return b && b.u || [21, 30]; }   // 段考範圍跟混沌魔王用同一個，換範圍只要改那裡
function chain_(seat, b) {
  const E = function (t, S, x) { return Object.assign({ ok: false, error: t }, S ? { chain: chnFor_(seat, S, true) } : {}, x || {}); };
  let dict;
  try { if (b.act !== 'put') return { ok: true, chain: chnFor_(seat, chnC_(), true) }; dict = chnDict_(); } catch (e) { return E('單字表暫時讀不到，等一下再接'); }
  const x = String(b.w || '').trim().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(dict, x)) return E('「' + x.slice(0, 20) + '」不在可以接的單字裡');
  const lock = lk_(); lock.waitLock(15000);
  try {
    const S = chnAll_(), last = S.L[S.L.length - 1], n = S.L.length - (S.L[0][1] ? 0 : 1) + 1, today = S.day;
    if (last[1] === seat) return E('上一個字是你接的，要等別人接了才能再接', S);
    if (S.L.some(function (y) { return y[0] === x; })) return E('「' + x + '」這星期已經有人用過了', S, { race: 1 });
    if (S.need.l && x[0] !== S.need.l) return E('晚了一步！剛剛有人接了「' + last[0] + '」，現在要接 ' + S.need.l + ' 開頭的字', S, { race: 1 });
    if (S.L.filter(function (y) { return y[1] === seat && y[2]; }).length >= CHN.day) return E('你今天已經接了 ' + CHN.day + ' 個字，明天再來', S);
    const tag = dict[x][1], d = chnDay_(today), u = chnExam_(), un = /^u\d+$/.test(tag) ? +String(tag).slice(1) : 0, hot = typeof tag === 'number' && tag <= d && tag > d - 7 || un >= u[0] && un <= u[1] ? 1 : 0;
    const box = n % CHN.box === 0 ? 1 : 0, up = chnBonus_(today)[1](x) ? CHN_UP : 0, coin = (hot ? CHN.hot : CHN.pay) + up + (box ? CHN.boxPay : 0), goal = CHN.goal.filter(function (g) { return g[0] === n; })[0] || null;
    if (seat !== TEST_SEAT) {   // 測試帳號可以試接，不留紀錄
      let sh = ss_().getSheetByName(CHN_NAME);
      if (!sh) { sh = ss_().insertSheet(CHN_NAME); sh.getRange(1, 1, 1, CHN_HEAD.length).setValues([CHN_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
      const at = fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), R = [["'" + S.w, "'" + at, seat, givenName(roster_()[seat] || ''), "'" + x, coin]];
      if (S.L.length === 1 && !last[1]) R.unshift(["'" + S.w, "'" + at, 0, '（開頭的字）', "'" + last[0], 0]);
      append_(sh, R);
      CacheService.getScriptCache().remove('chain1');
      if (goal) { try { newsAdd_(seat, 'chain', S.w + '|' + n, '接上了第 ' + n + ' 個字「' + x + '」！全校單字接龍達成，這星期接過的人都多 ' + goal[1] + ' 枚', '', false); } catch (e) {} bump_(); }
    }
    S.L.push([x, seat, 1, coin]); const used = {}; S.L.forEach(function (y) { used[y[0]] = 1; }); S.need = chnNeed_(dict, used, x);
    return { ok: true, put: { x: x, n: n, coin: coin, hot: hot, up: up, box: box, goal: goal }, chain: chnFor_(seat, S, true) };
  } finally { lock.releaseLock(); }
}

// 擂台：從題庫挑 5 題，自己先全對才能擺出來（跟「自己設計的關卡要先自己過關」一樣），開 7 天，誰都可以來挑戰，一天一次
//   擂主的獎勵看「多少人來」，不看「考倒多少人」，所以不會有人故意擺沒人想打的題目。
//   只列一次過關的人和過關的人；沒過的只算人數，不要列名字。名稱是選的，不能打字。
const ARN_NAME = '擂台', ARN_HEAD = ['編號', '擺出來的日子', '座號', '姓名', '名稱', '題號', '規則'], ARP_NAME = '擂台挑戰', ARP_HEAD = ['時間', '擂台編號', '座號', '姓名', '答對', '秒數'];
const ARN_R = [['', '一般', '照平常的方式'], ['fast', '⏱️ 十秒', '每題只有 10 秒，時間到算錯'], ['dark', '🙈 蒙眼', '選項先蓋住，想好才能打開']];   // 擂主選的規則（12/29）：擂主自己也要用這個規則先過關。只有網頁照著做，伺服器照樣只看對幾題
const ARN = { n: 5, days: 7, win: 15, again: 5, host: 3, max: 20, wall: [5, 40], rules: ARN_R };   // 題數、開幾天、一次過關、之後才過關、每來一個人擂主幾枚、最多算幾人、鐵壁（至少幾人來、一次過關率低於幾 %）
const ARN_T = [['🪤', '小心陷阱'], ['🤔', '沒那麼簡單'], ['🍬', '送分題（才怪）'], ['👑', '魔王關卡'], ['🧊', '冷靜再冷靜'], ['🔍', '看清楚再選'], ['😅', '我自己也錯過'], ['🚪', '歡迎來踢館'], ['📝', '段考會考喔'], ['🧠', '腦袋暖身操'], ['⚡', '三十秒解決'], ['🎯', '一題都不能錯']];
function arnRows_() {
  const rd = function (nm, k) { const sh = ss_().getSheetByName(nm), n = sh ? sh.getLastRow() - 1 : 0; return n < 1 ? [] : sh.getRange(2, 1, n, k).getValues(); };
  const A = {}, L = rd(ARN_NAME, 7).map(function (r) { let q = []; try { q = JSON.parse(String(r[5])); } catch (e) {} const a = { id: Number(r[0]) || 0, d: dstr_(r[1]).slice(0, 10), s: Number(r[2]) || 0, t: String(r[4]), qs: q, r: (ARN_R.filter(function (x) { return x[0] && x[1] === String(r[6]); })[0] || [''])[0], p: {} }; A[a.id] = a; return a; }).filter(function (a) { return a.id && a.qs.length === ARN.n; });
  rd(ARP_NAME, 6).forEach(function (r) { const a = A[Number(r[1])], s = Number(r[2]); if (a && s) (a.p[s] = a.p[s] || []).push([dstr_(r[0]).slice(0, 10), Number(r[4]) || 0]); });   // p：座號 → 每次 [哪一天, 對幾題]
  return L;
}
const arnWin_ = function (P) { return P.findIndex(function (x) { return x[1] === ARN.n; }); };   // 第幾次過關（0＝一次過關、-1＝還沒過）
function arnC_() {
  const c = CacheService.getScriptCache(), hit = c.get('arena1'), today = fmt_(new Date(), 'yyyy-MM-dd');
  if (hit) try { const v = JSON.parse(hit); if (v.day === today) return v; } catch (e) {}
  const v = { day: today, L: arnRows_().filter(function (a) { return shift_(a.d, ARN.days) > today; }) }; try { c.put('arena1', JSON.stringify(v), 90); } catch (e) {}
  return v;
}
function arnFor_(seat, A) {
  const ro = roster_(), nm = function (s) { return ro[s] ? givenName(ro[s]) : '同學'; };
  return { rule: ARN, t: ARN_T, L: A.L.map(function (a) {
    const S = Object.keys(a.p), one = S.filter(function (s) { return arnWin_(a.p[s]) === 0; }), later = S.filter(function (s) { return arnWin_(a.p[s]) > 0; }), P = a.p[seat] || [];
    return { id: a.id, s: a.s, n: nm(a.s), c: classOf_(a.s), t: a.t, qs: a.qs, r: a.r || '', left: Math.round((Date.parse(shift_(a.d, ARN.days)) - Date.parse(A.day)) / 864e5), ch: S.length, one: one.length, w1: one.map(nm), w2: later.map(nm),
      me: a.s === seat ? 1 : 0, my: { n: P.length, win: arnWin_(P), today: P.some(function (x) { return x[0] === A.day; }) ? 1 : 0 } };
  }) };
}
function arena_(seat, b) {
  const cache = CacheService.getScriptCache(), today = fmt_(new Date(), 'yyyy-MM-dd'), key = b.act === 'new' || b.act === 'play' ? loadKey_() : null;
  const right = function (qs) { const m = {}; (Array.isArray(b.answers) ? b.answers : []).forEach(function (x) { if (m[x[0]] == null) m[x[0]] = parseInt(x[1], 10); }); return qs.filter(function (q) { return key[q] && m[q] === key[q][0]; }).length; };
  const mk = function (nm, head) { let sh = ss_().getSheetByName(nm); if (!sh) { sh = ss_().insertSheet(nm); sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); sh.setFrozenRows(1); } return sh; };
  if (b.act === 'new') {
    const qs = (Array.isArray(b.qs) ? b.qs : []).map(function (x) { return parseInt(x, 10); }).filter(function (x, i, L) { return x >= 0 && L.indexOf(x) === i && !(x > 6060 && x < 40000) && !(x >= 60000 && x < 70000) && key[x]; }), t = ARN_T.filter(function (x) { return x[1] === String(b.t || ''); })[0], ru = ARN_R.filter(function (x) { return x[0] === String(b.r || ''); })[0] || ARN_R[0];
    if (qs.length !== ARN.n || !t) return { ok: false, error: '題目不完整，請重新挑一次' };
    if (right(qs) !== ARN.n) return { ok: false, error: '自己要先 ' + ARN.n + ' 題全對，才能擺出來' };
    const lock = lk_(); lock.waitLock(15000);
    try {
      const all = arnRows_(), id = all.reduce(function (m, a) { return Math.max(m, a.id); }, 0) + 1;
      if (all.some(function (a) { return a.s === seat && shift_(a.d, ARN.days) > today; })) return { ok: false, error: '你的擂台還開著，結束之後才能再擺一座' };
      if (seat !== TEST_SEAT) {
        const sh = mk(ARN_NAME, ARN_HEAD); if (ru[0] && sh.getRange(1, 7).getValue() !== ARN_HEAD[6]) sh.getRange(1, 7).setValue(ARN_HEAD[6]).setFontWeight('bold');   // 12/29 以前開的分頁沒有這一欄
        append_(sh, [[id, "'" + today, seat, givenName(roster_()[seat] || ''), t[1], JSON.stringify(qs), ru[0] ? ru[1] : '']]); cache.remove('arena1');
        try { newsAdd_(seat, 'arena', String(id), '擺了一座擂台「' + t[1] + '」，歡迎來踢館！', '', false); } catch (e) {}
      }
      return { ok: true, id: id, arena: arnFor_(seat, arnC_()) };
    } finally { lock.releaseLock(); }
  }
  if (b.act === 'play') {
    const lock = lk_(); lock.waitLock(15000);
    try {
      const a = arnRows_().filter(function (x) { return x.id === parseInt(b.id, 10); })[0];
      if (!a || shift_(a.d, ARN.days) <= today) return { ok: false, error: '這座擂台已經結束了' };
      if (a.s === seat) return { ok: false, error: '這是你自己的擂台' };
      const P = a.p[seat] || [];
      if (arnWin_(P) >= 0) return { ok: false, error: '你已經過關了' };
      if (P.some(function (x) { return x[0] === today; })) return { ok: false, error: '今天挑戰過了，明天可以再來' };
      const r = right(a.qs), win = r === ARN.n;
      if (seat !== TEST_SEAT) { append_(mk(ARP_NAME, ARP_HEAD), [["'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), a.id, seat, givenName(roster_()[seat] || ''), r, Math.max(1, Math.min(3600, parseInt(b.secs, 10) || 0))]]); cache.remove('arena1'); bump_(); }
      return { ok: true, right: r, win: win ? 1 : 0, first: P.length ? 0 : 1, coin: win ? P.length ? ARN.again : ARN.win : 0, arena: arnFor_(seat, arnC_()) };
    } finally { lock.releaseLock(); }
  }
  return { ok: true, arena: arnFor_(seat, arnC_()) };
}
// 兩種玩法的代幣和徽章要的數字：{座號: {coin, ch 接過幾個字, host 最多人來的擂台有幾人, win1 一次過關幾座}}
function togTotals_() {
  const o = {}, T = function (s) { return o[s] = o[s] || { coin: 0, ch: 0, host: 0, win1: 0 }; }, W = {};
  chnRows_().forEach(function (r) { if (!r.s) return; const t = T(r.s), w = W[r.w] = W[r.w] || { n: 0, s: {} }; t.coin += r.c; t.ch++; w.n++; w.s[r.s] = 1; });
  Object.keys(W).forEach(function (w) { CHN.goal.forEach(function (g) { if (W[w].n >= g[0]) Object.keys(W[w].s).forEach(function (s) { T(s).coin += g[1]; }); }); });
  arnRows_().forEach(function (a) {
    const S = Object.keys(a.p), h = T(a.s); h.host = Math.max(h.host, S.length); h.coin += Math.min(ARN.max, S.length) * ARN.host;
    S.forEach(function (s) { const k = arnWin_(a.p[s]); if (k < 0) return; T(s).coin += k ? ARN.again : ARN.win; if (!k) T(s).win1++; });
  });
  return o;
}
function togFor_(seat) { return { chain: chnFor_(seat, chnC_(), false), arena: arnFor_(seat, arnC_()) }; }

// ===================== 試煉之塔（個人挑戰） =====================
// 一個人往上爬：每層 4 題，過一層選一個祝福，每 5 層有守門層（錯一題少兩顆心）。每星期一換規則、樓層重新算，所以中段的學生每星期都有新的紀錄可以破。
// 12/29：第一個週末就有三個人登頂、之後沒事做，也有人打了 12 次都停在第 1 層。所以出發前先給一個祝福（more），登頂以後可以繼續往雲外爬（sky），每星期的規則從 3 種變 6 種、祝福從 7 種變 11 種。
// 規則和 BOSS 一樣是 bossStep（rule: 'tower'），伺服器收到作答會從頭算一次，所以樓層可以排名（跟每日一關不一樣）。
// 紀錄寫在「BOSS戰」分頁：BOSS 欄 tower、星星欄＝到第幾層。難度用 tools/tower_sim.js 看：中間的學生一半的時候到 9 層、運氣好 21 層。
const TOWER = { id: 'tower', name: '試煉之塔', icon: '🗼', rule: 'tower', hp: 1, life: 3, cap: 5, per: 4, top: 30, sec: 16, low: 4, fast: .7, offer: 3, more: 1, sky: 50, src: 'day', u: [1, 30], j: ['e', 'c', 's'], k: ['word'] };
const TOWER_WEEK = [   // 每星期輪一種，六種輪完再從頭。加新的加在最後面、把 towerWeek_ 的起點調一下，不然正在爬的那個星期會突然換規則
  { id: 'echo', name: '回聲週', icon: '🔔', say: '英翻中的樓層只有聲音。聽不出來可以看字，但是那一題少 5 秒', b: { echo: 1 } },
  { id: 'feast', name: '祝福週', icon: '🎁', say: '每次有 4 個祝福可以選', b: { offer: 4 } },
  { id: 'gate', name: '守門週', icon: '🚪', say: '每 3 層就是一個守門層，但是一開始有 5 顆心', b: { gate: 3, life: 5 } },
  { id: 'fog', name: '濃霧週', icon: '🌫️', say: '雙數層的選項會被霧蓋住，先想好再打開', b: { fog: 1 } },
  { id: 'haste', name: '疾風週', icon: '🌪️', say: '每題少 3 秒，但是一開始就有 4 顆心', b: { sec: 13, life: 4 } },
  { id: 'chain', name: '連擊週', icon: '🔗', say: '一開始只有 2 顆心，但是每連對 8 題就長回一顆', b: { life: 2, regen: 8 } }
];
const TOWER_PAY = [[3, 10], [6, 15], [10, 20], [15, 25], [20, 30], [30, 40], [40, 50]];   // 每星期第一次到這一層，幾枚
const TOWER_GIFT = [[5, 'scene:gate'], [10, 'pose:climb'], [15, 'lay:tower'], [20, 'scene:skytower'], [30, 'pose:crown'], [40, 'scene:aurora']];   // 這輩子第一次到這一層，送什麼（只有這裡有）
function towerWeek_(W) { const n = TOWER_WEEK.length; return TOWER_WEEK[(Math.round(Date.parse(W + 'T00:00:00Z') / 6048e5) % n + n) % n]; }
function towerB_(W) { return Object.assign({}, TOWER, towerWeek_(W).b); }
function towerAll_(today) {
  const W = weekStart_(today), o = { per: {}, top: [] }, ro = roster_();
  bossRows_().forEach(function (r) {
    if (r.boss !== 'tower') return;
    const x = o.per[r.seat] = o.per[r.seat] || { best: 0, week: 0 };
    x.best = Math.max(x.best, r.star); if (r.day >= W) x.week = Math.max(x.week, r.star);
  });
  o.top = Object.keys(o.per).filter(function (k) { return o.per[k].week && +k !== TEST_SEAT; }).map(function (k) { return { given: givenName(ro[k] || ''), f: o.per[k].week }; }).sort(function (a, b) { return b.f - a.f; }).slice(0, 5);
  return o;
}
function towerFor_(seat, D) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), W = weekStart_(today), w = towerWeek_(W), me = (D && D.per[seat]) || { best: 0, week: 0 };
  return { b: towerB_(W), w: { id: w.id, name: w.name, icon: w.icon, say: w.say }, week: W, best: me.best, mine: me.week, top: (D && D.top) || [], pay: TOWER_PAY, gift: TOWER_GIFT };
}
function tower_(seat, b) {
  const log = (Array.isArray(b.log) ? b.log : []).slice(0, 260), id = function (a) { return parseInt(a[0], 10); }, today = fmt_(new Date(), 'yyyy-MM-dd'), W = weekStart_(today);
  if (!log.length) return { ok: false, late: 1, error: '沒有作答資料' };
  // 爬到一半跨過星期一：照開始那個星期的規則算，但是記在今天
  const B = towerB_(String(b.week || '') === shift_(W, -7) ? shift_(W, -7) : W), S = bossNew(B), done = {}, dayIdx = Math.round((Date.parse(today + 'T00:00:00Z') - Date.UTC(2026, 10, 13)) / 864e5);
  let key = loadKey_(), ms = 0;
  if (log.some(function (a) { return !key[id(a)]; })) key = loadKey_(true);
  for (let k = 0; k < log.length && !S.over; k++) {
    const q = id(log[k]), e = key[q], t = Math.max(0, Math.min(600000, parseInt(log[k][2], 10) || 0));
    if (!e || !bossSrcOk_(B, q, e, dayIdx)) return { ok: false, late: 1, error: '題目不在範圍內' };
    if (done[q]) return { ok: false, late: 1, error: '題目重複' };
    done[q] = 1; ms += t;
    bossStep(B, S, { ok: e[0] === parseInt(log[k][1], 10), ms: t, q: q, w: String(e[1]), x: parseInt(log[k][3], 10) || 0 });
  }
  const f = S.lv, raw = parseInt(b.secs, 10) || 0, secs = Math.max(1, Math.min(7200, raw));
  if (f && (secs < S.right * 1.5 || ms > raw * 1000 + 5000)) return { ok: false, late: 1, error: '作答時間不合理' };
  const lock = lk_();
  lock.waitLock(20000);
  try {
    let best = 0, week = 0; const have = {}, rid = String(b.rid || '').replace(/[^\w]/g, '').slice(0, 24);
    const rows = bossRows_(), old = rid && CacheService.getScriptCache().get('twr|' + seat + rid);
    if (old) return JSON.parse(old);   // 同一次重送：回上次的結果，不要記兩遍
    rows.forEach(function (r) { if (r.seat !== seat) return; if (r.drop) have[r.drop] = 1; if (r.boss === 'tower') { best = Math.max(best, r.star); if (r.day >= W) week = Math.max(week, r.star); } });
    const coin = TOWER_PAY.reduce(function (t, x) { return t + (f >= x[0] && week < x[0] ? x[1] : 0); }, 0), gift = TOWER_GIFT.filter(function (x) { return f >= x[0] && !have[x[1]]; }).map(function (x) { return x[1]; });
    const sh = bossSheet_();
    sh.appendRow([new Date(), seat, 'tower', f ? 'win' : 'lose', S.right, S.wrong, secs, gift[0] || '', coin, f || '', '試煉之塔・到第 ' + f + ' 層']);
    gift.slice(1).forEach(function (g) { sh.appendRow([new Date(), seat, 'tower', 'win', '', '', '', g, 0, f, '試煉之塔・同一次的另一件寶物']); });
    try { if (gift.length) { const g = gift[gift.length - 1]; newsAdd_(seat, 'drop', g + '@' + Date.now(), '爬上試煉之塔第 ' + f + ' 層，拿到「' + (avItemName_(g) || g) + '」！', g); } } catch (e) {}
    bump_();
    const res = { ok: true, floor: f, right: S.right, wrong: S.wrong, coin: coin, gift: gift, best: Math.max(best, f), mine: Math.max(week, f), record: f > best, wrec: f > week };
    if (rid) CacheService.getScriptCache().put('twr|' + seat + rid, JSON.stringify(res), 21600);
    return res;
  } finally { lock.releaseLock(); }
}


// ===================== 每日一關 =====================
// 一到兩分鐘的小遊戲，考的是「最近幾天的單字」，接在今日任務後面玩。
// 為什麼做這個：2026-12-25 看紀錄，每天有 29–30 人交今日任務，打 BOSS 的只有 4–7 人。要讓多數人碰得到，就得很短、接在他們本來就會做的事後面。
//   · 上課日一天一種玩法，全校同一批字；週末和放假日五種全開，平日漏掉的可以補
//   · 每種玩法一個星期領一次代幣，之後玩得更好就補差額；五種裡過了 MINI_NEED 種，送一件這裡才有的寶物
//   · 遊戲在網頁上玩完，伺服器只收「幾顆星」。獎勵很小（一星期最多 100 枚），所以不像 BOSS 那樣逐題重算；也因此只列出誰過關了，不排名次
// 紀錄寫在「BOSS戰」分頁（BOSS 欄是 mini:玩法），代幣、寶物、等級都不用另外算。
const MINIS = [   // 順序＝星期一到五。改名字、改順序都可以，id 不要改（網頁 MNG 和紀錄都靠它）
  { id: 'pair', name: '翻牌配對', icon: '🃏' }, { id: 'tf', name: '真假快判', icon: '⚡' }, { id: 'spell', name: '字母歸位', icon: '🔤' },
  { id: 'pop', name: '戳泡泡', icon: '🫧' }, { id: 'code', name: '單字密碼', icon: '🔐' }
];
const MINI_COIN = [0, 10, 15, 20], MINI_NEED = 4, MINI_ALT = 60;   // 幾顆星幾枚；幾個印章送寶物；寶物都有了改送幾枚
const MINI_ITEMS = ['pet:inkdrop', 'hold:bigpencil', 'acc:paperhat', 'deco:letters', 'pet:papercrane', 'bg:notepage'];
const miniId_ = function (r) { return r.boss.indexOf('mini:') === 0 ? r.boss.slice(5) : ''; };
function miniOpen_(d) { offLoad_(); return offDay(d) ? MINIS.map(function (m) { return m.id; }) : [MINIS[weekday_(d) - 1].id]; }
function miniWeek_(seat, rows, W) {   // 這星期每種玩法最好幾顆星、領了幾枚
  const o = { star: {}, coin: {}, gift: '' };
  rows.forEach(function (r) {
    const g = miniId_(r); if (!g || r.seat !== seat || r.day < W) return;
    o.star[g] = Math.max(o.star[g] || 0, r.star); if (r.drop || r.coin >= MINI_ALT) o.gift = r.drop || 'coin';
    o.coin[g] = (o.coin[g] || 0) + r.coin;
  });
  return o;
}
function miniAll_(today) {   // 跟著 daily 的快取走，不用每個人各讀一次試算表
  const W = weekStart_(today), rows = bossRows_().filter(function (r) { return miniId_(r) && r.day >= W; }), per = {}, now = [], ro = roster_();
  rows.forEach(function (r) {
    if (!per[r.seat]) per[r.seat] = miniWeek_(r.seat, rows, W);
    if (r.day === today && r.seat !== TEST_SEAT && now.indexOf(r.seat) < 0) now.push(r.seat);
  });
  return { per: per, now: now.map(function (x) { return givenName(ro[x] || ''); }).filter(Boolean) };
}
function miniFor_(seat, D) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), m = (D && D.per[seat]) || { star: {}, gift: '' };
  return { list: MINIS, coin: MINI_COIN, need: MINI_NEED, day: today, week: weekStart_(today), open: miniOpen_(today), star: m.star, gift: m.gift, now: (D && D.now) || [] };
}
function mini_(seat, b) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), g = MINIS.filter(function (m) { return m.id === String(b.g || ''); })[0], star = parseInt(b.star, 10), secs = parseInt(b.secs, 10) || 0;
  if (!g || !(star >= 1 && star <= 3)) return { ok: false, error: '資料不正確' };
  if (miniOpen_(today).indexOf(g.id) < 0) return { ok: false, late: 1, error: '「' + g.name + '」今天沒有開，週末可以補' };
  if (secs < 3) return { ok: false, late: 1, error: '作答時間不合理' };
  const lock = lk_();
  lock.waitLock(20000);
  try {
    const rows = bossRows_(), M = miniWeek_(seat, rows, weekStart_(today)), was = M.star[g.id] || 0, coin = Math.max(0, MINI_COIN[star] - (was ? MINI_COIN[was] : 0));
    if (star <= was) return { ok: true, star: M.star, coin: 0, was: was, gift: '', got: M.gift };   // 沒有更好就不用記
    M.star[g.id] = star;
    let drop = '', alt = 0;
    if (!M.gift && Object.keys(M.star).length >= MINI_NEED) {
      const have = rows.filter(function (r) { return r.seat === seat && r.drop; }).map(function (r) { return r.drop; }), left = MINI_ITEMS.filter(function (x) { return have.indexOf(x) < 0; });
      if (left.length) drop = left[0]; else alt = MINI_ALT;   // 照順序送，不是抽獎
    }
    bossSheet_().appendRow([new Date(), seat, 'mini:' + g.id, 'win', '', '', Math.min(3600, secs), drop, coin + alt, star, '每日一關・' + g.name + (drop || alt ? '・集滿 ' + MINI_NEED + ' 個印章' : '')]);
    if (drop) try { newsAdd_(seat, 'drop', drop + '@' + Date.now(), '這星期的每日一關集滿 ' + MINI_NEED + ' 個印章，拿到「' + (avItemName_(drop) || drop) + '」！', drop); } catch (e) {}
    bump_();
    return { ok: true, star: M.star, coin: coin, alt: alt, was: was, gift: drop, got: drop || (alt ? 'coin' : M.gift) };
  } finally { lock.releaseLock(); }
}


// ===================== 三人團（組隊打 BOSS） =====================
// 三個人到齊才開打，共用一條血；不用同時在線上，誰有空誰先打。
// 為什麼不做成三個人同時在線：2026/11–12 的紀錄，隨便三個活躍學生平日同時在線的機率只有 13%，三個上課日內都會上線的有 81–95%。
// 流程：開團（選 BOSS、選位置、邀同學）→ 三個位置都有人就開打 → 輪流出戰，每次 TEAM_RULE.n 題 → 三個上課日內打倒。
//   · 打完一次要換隊友打（或隔天）才能再打，不能一個人打完整隻
//   · 答錯的題變成「破綻」，隊友下次出戰會遇到，答對打 weak 滴
//   · 還沒出過手的人，開打隔天起隊友可以把他換掉，不會整團被一個人卡住
// 「三人團」分頁一團一列。「紀錄」那格是 JSON：log＝每次出戰、weak＝還沒打中的破綻 [[題號, 誰答錯的]]、res＝打倒時每個人拿到什麼、sec＝每次花幾秒。
// 拿到的代幣和寶物記在「BOSS戰」分頁（備註寫團號），所以等級、造型、代幣不用另外算。
const TEAM_NAME = '三人團', TEAM_HEAD = ['團號', '建立時間', 'BOSS', '狀態', '團長', '前鋒', '射手', '軍師', '邀請中', '這次不行', '開放加入', '開打日', '截止日', '戰況', '紀錄（系統用，請勿修改）', '結束時間', '看過結果'];
const TEAM_JOBS = ['front', 'bow', 'sage'];
const TEAM_DAYS = 3;     // 幾個上課日內要打倒（開打那天算第一天，週末和放假日不算）
const TEAM_ASK = 4;      // 同時最多等幾個人回覆
const TEAM_NEW = 5;      // 每人每天最多開幾團
const TEAM_HELP = 15;    // 這週已經領過這隻的獎勵、還來幫忙的人拿的代幣
const TEAM_PITY = 4;     // 保底：同一隻有獎勵的勝利，第 4 次一定掉寶（12/29 以前是 2）
// 一次出戰：n 題、life 顆心；每個位置考一種題型、各有一招。平均一次打 14–22 滴，三個位置差不多（tools/team_sim.js）
const TEAM_RULE = { rule: 'raid', hp: 1000000, n: 12, life: 5, weak: 3, weakMax: 3, jobs: {
  front: { name: '前鋒', icon: '⚔️', j: 'e', sec: 15 },
  bow: { name: '射手', icon: '🏹', j: 'c', sec: 15, quick: 4 },
  sage: { name: '軍師', icon: '📖', j: 's', sec: 30, big: 3 }
} };
// trait：sync 合體技、grow 過夜回血、part 三個零件（規則在 raidState）
// 血量：隨便三個活躍學生，用 2026/11–12 的真實上線時間和答對率模擬，贏的機率（每次上線打一場／打兩場）：
//   章魚 89%／91%　樹精 73%／85%　巨人 65%／81%。輸的幾乎都是因為有人沒來，不是題目太難。改數字以前先跑 tools/team_sim.js。
const RAIDS = [
  { id: 'kraken', name: '章魚船長', icon: '🐙', diff: '普通', trait: 'sync', hp: 100, sync: 20, u: [1, 30], coin: 40, drop: 25, items: ['pet:kraken', 'hold:spyglass'] },
  { id: 'treant', name: '千年樹精', icon: '🌳', diff: '困難', trait: 'grow', hp: 120, grow: 15, u: [1, 30], coin: 60, drop: 28, items: ['pet:treant', 'acc:leafcrown'] },
  { id: 'gear', name: '齒輪巨人', icon: '⚙️', diff: '極難', trait: 'part', hp: 150, u: [1, 30], coin: 80, drop: 30, items: ['pet:gear', 'acc:goggles'] }
];
const TEAM_WAIT = '招募', TEAM_ON = '開打', TEAM_WON = '打倒', TEAM_LOST = '時間到', TEAM_OFF = '解散', TEAM_OLD = '沒湊滿';
function raidOf_(x) { return RAIDS.filter(function (b) { return b.id === x || b.name === x; })[0]; }
function teamB_(job) { const o = Object.assign({}, TEAM_RULE, TEAM_RULE.jobs[job], { job: job }); delete o.jobs; return o; }
function teamEnd_(d, n) { let k = 0; offLoad_(); for (;;) { if (!offDay(d) && ++k >= n) return d; d = shift_(d, 1); } }   // 從 d 起算第 n 個上課日
function teamSeats_(t) { return TEAM_JOBS.map(function (j) { return t.slot[j]; }).filter(Boolean); }
function teamJob_(t, seat) { return TEAM_JOBS.filter(function (j) { return t.slot[j] === seat; })[0] || ''; }
function teamLive_(t) { return t.st === TEAM_WAIT || t.st === TEAM_ON; }
function teamHit1_(t, seat) { return t.log.some(function (x) { return x.s === seat; }); }   // 這個人出過手沒
function teamSheet_(make) {
  const ss = ss_();
  let sh = ss.getSheetByName(TEAM_NAME);
  if (!sh && make) { sh = ss.insertSheet(TEAM_NAME); sh.getRange(1, 1, 1, TEAM_HEAD.length).setValues([TEAM_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function teamRows_() {
  offLoad_();
  const sh = teamSheet_(), n = sh ? sh.getLastRow() - 1 : 0, today = fmt_(new Date(), 'yyyy-MM-dd');
  if (n <= 0) return [];
  const list = function (v) { return dstr_(v).split('、').map(function (x) { return parseInt(x, 10); }).filter(Boolean); };   // 每格寫「座號 名字」，老師看得懂，程式只讀座號
  return sh.getRange(2, 1, n, TEAM_HEAD.length).getValues().map(function (r, i) {
    const B = raidOf_(String(r[2])), id = parseInt(r[0], 10);
    if (!B || !id) return null;
    let rec = {};
    try { rec = JSON.parse(String(r[14] || '{}')); } catch (e) {}
    const t = { row: i + 2, id: id, at: dstr_(r[1]), B: B, st: String(r[3]), by: parseInt(r[4], 10) || 0, slot: {}, ask: list(r[8]), no: list(r[9]), open: !!r[10],
      start: dstr_(r[11]).slice(0, 10), end: dstr_(r[12]).slice(0, 10), log: rec.log || [], weak: rec.weak || [], res: rec.res || {}, star: rec.star || 0, done: dstr_(r[15]), seen: list(r[16]) };
    TEAM_JOBS.forEach(function (j, k) { t.slot[j] = parseInt(r[5 + k], 10) || 0; });
    if (t.st === TEAM_WAIT && today > teamEnd_(t.at.slice(0, 10), TEAM_DAYS)) t.st = TEAM_OLD;
    if (t.st === TEAM_ON && today > t.end) t.st = TEAM_LOST;
    t.raid = raidState(B, t.log, t.st === TEAM_ON ? today : t.end);
    return t;
  }).filter(Boolean);
}
function teamSave_(t) {   // 呼叫的人要先拿到鎖
  const sh = teamSheet_(true), ro = roster_();
  const who = function (s) { return s ? "'" + s + ' ' + (ro[s] ? givenName(ro[s]) : '') : ''; }, list = function (a) { return a.length ? "'" + a.map(function (s) { return s + ' ' + (ro[s] ? givenName(ro[s]) : ''); }).join('、') : ''; };
  t.raid = raidState(t.B, t.log, t.log.length ? t.log[t.log.length - 1].day : t.start);
  const note = t.st === TEAM_WAIT ? '還差 ' + (3 - teamSeats_(t).length) + ' 個人' : t.st === TEAM_ON || t.st === TEAM_WON || t.st === TEAM_LOST ? '剩 ' + t.raid.left + '／' + t.raid.max + ' 滴｜' + TEAM_JOBS.map(function (j) {
    let n = 0, d = 0;
    t.log.forEach(function (x, i) { if (x.j === j) { n++; d += t.raid.hit[i]; } });
    return TEAM_RULE.jobs[j].name + ' ' + n + ' 次 ' + d + ' 滴';
  }).join('、') : '';
  const row = [t.id, "'" + t.at, t.B.name, t.st, who(t.by), who(t.slot.front), who(t.slot.bow), who(t.slot.sage), list(t.ask), list(t.no), t.open ? 1 : '', t.start ? "'" + t.start : '', t.end ? "'" + t.end : '',
    note, JSON.stringify({ log: t.log, weak: t.weak, res: t.res, star: t.star }), t.done ? "'" + t.done : '', list(t.seen)];
  if (!t.row) t.row = sh.getLastRow() + 1;
  if (t.row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 50);
  sh.getRange(t.row, 1, 1, row.length).setValues([row]);
}
// 現在能不能出戰：'' 可以、full 人還沒到齊、mate 要等隊友打過、end 已經結束
function teamTurn_(t, seat, today) {
  if (t.st !== TEAM_ON) return t.st === TEAM_WAIT ? 'full' : 'end';
  if (teamSeats_(t).length < 3) return 'full';
  const z = t.log[t.log.length - 1];
  return z && z.s === seat && z.day === today ? 'mate' : '';
}
function teamAv_() {   // {座號: 造型}：只畫頭像，不用算整張等級表
  const sh = avSheet_(), m = {}, n = sh.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, 2).getValues().forEach(function (r) { try { m[parseInt(r[0], 10)] = JSON.parse(String(r[1] || '{}')); } catch (e) {} });
  return m;
}
// 給網頁看的一團。血量讓網頁自己用 raidState 從 log 算，兩邊同一份規則
function teamPub_(t, seat, av) {
  const ro = roster_(), today = fmt_(new Date(), 'yyyy-MM-dd'), on = {};
  const who = function (s, a) { const o = { seat: s, given: ro[s] ? givenName(ro[s]) : s + ' 號', cls: isStaff_(s) ? '老師' : classOf_(s) }; if (a) o.a = (av || {})[s] || null; return o; };
  if (t.st === TEAM_ON) {
    const ks = teamSeats_(t).map(function (s) { return 'tmOn|' + t.id + '|' + s; }), g = ks.length ? CacheService.getScriptCache().getAll(ks) : {};
    ks.forEach(function (k) { if (g[k]) on[k.split('|')[2]] = 1; });
  }
  const slot = {};
  TEAM_JOBS.forEach(function (j) { const s = t.slot[j]; slot[j] = s ? Object.assign(who(s, true), { on: !!on[s], hit: teamHit1_(t, s) }) : null; });
  return { id: t.id, boss: t.B.id, st: t.st === TEAM_WAIT ? 'wait' : t.st === TEAM_ON ? 'on' : t.st === TEAM_WON ? 'won' : t.st === TEAM_LOST ? 'lost' : 'off', by: t.by, open: t.open, at: t.at.slice(0, 16), start: t.start, end: t.end, today: today,
    slot: slot, me: teamJob_(t, seat), ask: t.ask.map(function (s) { return who(s); }), left: t.raid.left,
    log: t.log.map(function (x) { return { s: x.s, j: x.j, d: x.d, day: x.day, t: x.t, x: x.x }; }), weak: t.weak.filter(function (w) { return w[1] !== seat; }).length,
    turn: teamTurn_(t, seat, today), swap: t.st === TEAM_ON && today > t.start, star: t.star, res: t.res[seat] || null };
}
function teamInfo_(seat) {
  const rows = teamRows_(), room = function (t) { return teamLive_(t) && teamSeats_(t).length < 3; };
  const mine = rows.filter(function (t) { return teamLive_(t) && teamJob_(t, seat); })[0];
  const inv = rows.filter(function (t) { return room(t) && t !== mine && t.ask.indexOf(seat) >= 0; });
  const open = mine ? [] : rows.filter(function (t) { return room(t) && t.open && inv.indexOf(t) < 0 && (seat === TEST_SEAT || teamSeats_(t).indexOf(TEST_SEAT) < 0); }).slice(-6);
  const fresh = rows.filter(function (t) { return (t.st === TEAM_WON || t.st === TEAM_LOST) && t.log.length && teamJob_(t, seat) && t.seen.indexOf(seat) < 0; }).slice(-3);
  const av = mine || inv.length || open.length || fresh.length ? teamAv_() : {}, pub = function (t) { return teamPub_(t, seat, av); };
  if (fresh.length) {   // 看過就不再跳
    const sh = teamSheet_(), ro = roster_();
    fresh.forEach(function (t) { sh.getRange(t.row, TEAM_HEAD.length).setValue("'" + t.seen.concat([seat]).map(function (s) { return s + ' ' + (ro[s] ? givenName(ro[s]) : ''); }).join('、')); });
  }
  const my = teamWins_(seat, bossRows_(), fmt_(new Date(), 'yyyy-MM-dd')), kills = {};
  rows.forEach(function (t) { if (t.st === TEAM_WON) kills[t.B.id] = (kills[t.B.id] || 0) + 1; });
  return { ok: true, v: 1, off: OFFX.slice(), rule: TEAM_RULE, days: TEAM_DAYS, ask: TEAM_ASK, help: TEAM_HELP, pityN: TEAM_PITY,
    bosses: RAIDS.map(function (b) { const w = my[b.id]; return Object.assign({ rule: 'raid' }, b, { items: b.items.map(function (k) { return { key: k, got: my.drops.indexOf(k) >= 0 }; }), beat: w.beat, best: w.best, week: w.week, dry: w.dry, kills: kills[b.id] || 0 }); }),
    team: mine ? pub(mine) : null, inv: inv.map(pub), open: open.map(pub), fresh: fresh.map(pub) };
}
// 這個人每隻打倒幾次、這週領過獎勵沒、幾次沒掉寶了
function teamWins_(seat, rows, today) {
  const W = weekStart_(today), m = { drops: [] };
  RAIDS.forEach(function (b) { m[b.id] = { beat: 0, best: 0, week: false, dry: 0 }; });
  rows.forEach(function (r) {
    if (r.seat !== seat) return;
    if (r.drop && r.drop.indexOf(':') > 0) m.drops.push(r.drop);
    if (!raidOf_(r.boss) || !r.win) return;
    const w = m[r.boss];
    w.beat++; w.best = Math.max(w.best, r.star);
    if (r.help) return;
    if (r.day >= W) w.week = true;
    w.dry = r.drop ? 0 : w.dry + (r.day < '2026-12-30' ? 2 : 1);   // 保底從 2 改成 4 以前的，一次算兩次
  });
  return m;
}
// 開團頁要的：誰最近有來、誰已經在別團
function teamWho_() {
  const away = {}, busy = {}, P = profilesSoft_();
  Object.keys(P).forEach(function (s) { away[s] = P[s].away; });
  teamRows_().forEach(function (t) { if (teamLive_(t)) teamSeats_(t).forEach(function (s) { busy[s] = 1; }); });
  return { ok: true, away: away, busy: Object.keys(busy).map(Number) };
}
function team_(seat, b) {
  const act = String(b.act || 'info');
  if (act === 'info') return teamInfo_(seat);
  if (act === 'who') return teamWho_();
  if (act === 'go') return teamGo_(seat, b);
  if (act === 'hit') return teamHit_(seat, b);
  const lock = lk_();
  let err = '';
  lock.waitLock(20000);
  try { err = teamEdit_(seat, act, b); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
  const info = teamInfo_(seat);
  return err ? Object.assign(info, { ok: false, error: err }) : info;   // 出錯也把最新狀態帶回去，網頁馬上更新
}
// 開團、加入、婉拒、再邀人、開放加入、退出、換人。回傳錯誤訊息，空字串＝成功
function teamEdit_(seat, act, b) {
  const rows = teamRows_(), ro = roster_(), today = fmt_(new Date(), 'yyyy-MM-dd'), t = rows.filter(function (x) { return x.id === parseInt(b.id, 10); })[0];
  const mine = rows.filter(function (x) { return teamLive_(x) && teamJob_(x, seat); })[0], job = String(b.job || '');
  if (!ro[seat] && seat !== TEST_SEAT) return '找不到這個座號';
  const invite = function (T) {   // 把 b.to 加進邀請名單
    const to = (Array.isArray(b.to) ? b.to : []).map(function (x) { return parseInt(x, 10); }).filter(function (s, i, a) { return ro[s] && s !== seat && s !== TEST_SEAT && a.indexOf(s) === i && teamSeats_(T).indexOf(s) < 0 && T.ask.indexOf(s) < 0; });
    const can = to.filter(function (s) { return T.no.indexOf(s) < 0 && !rows.some(function (x) { return teamLive_(x) && teamJob_(x, s); }); });
    if (to.length && !can.length) return (to.length > 1 ? '他們' : givenName(ro[to[0]]) + ' ') + '這次沒辦法加入，換個人邀吧';
    if (T.ask.length + can.length > TEAM_ASK) return '一次最多等 ' + TEAM_ASK + ' 個人回覆';
    T.ask = T.ask.concat(can);
    return '';
  };
  if (act === 'new') {
    const B = raidOf_(String(b.boss || ''));
    if (!B || TEAM_JOBS.indexOf(job) < 0) return '請選 BOSS 和位置';
    if (mine) return '你已經在一團裡了';
    if (rows.filter(function (x) { return x.by === seat && x.at.slice(0, 10) === today; }).length >= TEAM_NEW) return '今天開太多團了，明天再來！';
    const T = { id: rows.reduce(function (a, x) { return Math.max(a, x.id); }, 0) + 1, at: fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), B: B, st: TEAM_WAIT, by: seat, slot: { front: 0, bow: 0, sage: 0 }, ask: [], no: [], open: false, start: '', end: '', log: [], weak: [], res: {}, star: 0, done: '', seen: [] };
    T.slot[job] = seat;
    const e = invite(T); if (e) return e;
    T.open = !T.ask.length || !!b.open;   // 沒有指定邀誰，就開放給大家加入
    teamSave_(T);
    return '';
  }
  if (!t || !teamLive_(t)) return '這一團已經結束了';
  const my = teamJob_(t, seat), room = teamSeats_(t).length < 3;
  if (act === 'join') {
    if (my) return '你已經在這一團了';
    if (mine) return '你已經在一團裡了，先退出才能加入別團';
    if (!room) return '這一團剛剛滿了，下次早點來！';
    if (t.ask.indexOf(seat) < 0 && !t.open) return '這一團只收團長邀請的人';
    if (TEAM_JOBS.indexOf(job) < 0 || t.slot[job]) return '這個位置剛剛被選走了，換一個吧';
    t.slot[job] = seat; t.ask = t.ask.filter(function (s) { return s !== seat; });
    if (teamSeats_(t).length === 3) {
      t.ask = [];
      if (t.st === TEAM_WAIT) { t.st = TEAM_ON; t.start = today; t.end = teamEnd_(today, TEAM_DAYS); }
      else { const e = teamEnd_(today, 2); if (e > t.end) t.end = e; }   // 中途換人：新隊友至少有兩個上課日
    }
  } else if (act === 'no') {
    if (t.ask.indexOf(seat) < 0) return '';
    t.ask = t.ask.filter(function (s) { return s !== seat; }); t.no.push(seat);
  } else if (!my) return '你不在這一團裡';
  else if (act === 'invite') {
    if (!room) return '已經滿三個人了';
    if (!(Array.isArray(b.to) && b.to.length)) return '請選要邀請的同學';
    const e = invite(t); if (e) return e;
  } else if (act === 'open') t.open = true;
  else if (act === 'leave') {
    if (teamHit1_(t, seat)) return '你已經出過手了，不能半路離隊';
    t.slot[my] = 0;
    const rest = teamSeats_(t);
    if (!rest.length) t.st = TEAM_OFF; else if (t.by === seat) t.by = rest[0];
  } else if (act === 'kick') {
    const who = parseInt(b.who, 10), wj = teamJob_(t, who);
    if (!wj || who === seat) return '找不到這位隊友';
    if (teamHit1_(t, who)) return '他已經出過手了，不能換人';
    if (t.st === TEAM_WAIT ? t.by !== seat : !teamHit1_(t, seat)) return t.st === TEAM_WAIT ? '只有團長可以換人' : '自己先出過手，才能換掉隊友';
    if (t.st === TEAM_ON && today <= t.start) return '今天才開打，明天他還沒出手再換人吧';
    t.slot[wj] = 0; if (t.by === who) t.by = seat;
  } else return '不知道要做什麼';
  teamSave_(t);
  return '';
}
// 準備出戰：拿最新的血量，和這次會遇到的破綻（先幫他留著，別的隊友同時出戰不會拿到同一題）
function teamGo_(seat, b) {
  const C = CacheService.getScriptCache(), t = teamRows_().filter(function (x) { return x.id === parseInt(b.id, 10); })[0], today = fmt_(new Date(), 'yyyy-MM-dd');
  const why = !t || !teamJob_(t, seat) ? '找不到這一團' : { end: '這一團已經結束了', full: '三個人到齊才能出戰', mate: '換隊友上場，等他打過就又輪到你' }[teamTurn_(t, seat, today)] || '';
  if (why) return Object.assign(teamInfo_(seat), { ok: false, error: why });
  const mates = teamSeats_(t).filter(function (s) { return s !== seat; }).map(function (s) { return 'tmWk|' + t.id + '|' + s; }), kept = C.getAll(mates), used = {};
  mates.forEach(function (k) { (kept[k] || '').split(',').forEach(function (q) { used[q] = 1; }); });
  const weak = t.weak.filter(function (w) { return w[1] !== seat && !used[w[0]]; }).slice(0, TEAM_RULE.weakMax).map(function (w) { return w[0]; });
  C.put('tmWk|' + t.id + '|' + seat, weak.join(','), 1800);
  C.put('tmOn|' + t.id + '|' + seat, '1', 240);
  return { ok: true, team: teamPub_(t, seat, teamAv_()), weak: weak };
}
// 打完一次：照順序重算一次傷害，記進團戰紀錄；打倒了就發獎勵
function teamHit_(seat, b) {
  const log = (Array.isArray(b.log) ? b.log : []).slice(0, 60), rid = String(b.rid || '').slice(0, 24), id = function (a) { return parseInt(a[0], 10); };
  if (!log.length || !rid) return { ok: false, error: '沒有作答資料' };
  let key = loadKey_();
  if (log.some(function (a) { return !key[id(a)]; })) key = loadKey_(true);
  const lock = lk_(), C = CacheService.getScriptCache();
  let hit = null;
  lock.waitLock(20000);
  try {
    const now = new Date(), today = fmt_(now, 'yyyy-MM-dd'), t = teamRows_().filter(function (x) { return x.id === parseInt(b.id, 10); })[0], job = t && teamJob_(t, seat);
    if (!job) return { ok: false, error: '找不到這一團', gone: 1 };
    const raw = Math.max(1, parseInt(b.secs, 10) || 0), from = fmt_(new Date(now.getTime() - Math.min(raw, 1800) * 1000), 'yyyy-MM-dd');
    let k = t.log.map(function (x) { return x.id; }).indexOf(rid);
    if (k < 0) {
      if (t.st === TEAM_LOST && from <= t.end) t.st = TEAM_ON;   // 最後一天半夜打到一半：開始的時候還沒過期就算數
      const day = today > t.end ? t.end : today;
      if (t.st === TEAM_WON) hit = { late: 1, d: 0 };            // 打到一半，隊友先把牠打倒了
      else if (t.st !== TEAM_ON) return Object.assign(teamInfo_(seat), { ok: false, error: t.st === TEAM_WAIT ? '三個人到齊才能出戰' : '時間到了，這次來不及算進去', gone: 1 });
      else if (teamTurn_(t, seat, day)) return Object.assign(teamInfo_(seat), { ok: false, error: '還沒輪到你，等隊友打過再來', gone: 1 });
      else {
        const B = teamB_(job), S = bossNew(B), weak = {}, done = {}, miss = [], got = [];
        let ms = 0;
        (C.get('tmWk|' + t.id + '|' + seat) || '').split(',').forEach(function (q) { if (q) weak[q] = 1; });
        t.weak.forEach(function (w) { if (w[1] !== seat) weak[w[0]] = 1; });
        for (let i = 0; i < log.length && !S.over; i++) {
          const q = id(log[i]), e = key[q], u = e && parseInt(String(e[2] || '').replace(/^U/, ''), 10), m = Math.max(0, Math.min(600000, parseInt(log[i][2], 10) || 0)), x = parseInt(log[i][3], 10) && weak[q] ? 1 : 0;
          if (!e || q < 50000 || q >= 60000 || (!x && !(u >= t.B.u[0] && u <= t.B.u[1]))) return { ok: false, error: '題目不在範圍內' };
          if (done[q]) return { ok: false, error: '題目重複' };
          done[q] = 1; ms += m;
          const ok = e[0] === parseInt(log[i][1], 10);
          bossStep(B, S, { ok: ok, ms: m, q: q, w: String(e[1]), x: x });
          if (!ok) miss.push(q); else if (x) got.push(q);
        }
        if (raw < S.right * 1.5 || ms > raw * 1000 + 5000) return { ok: false, error: '作答時間不合理' };
        t.log.push({ s: seat, j: job, d: B.hp - S.hp, day: day, t: fmt_(now, 'yyyy-MM-dd HH:mm').slice(5), r: S.right, w: S.wrong, x: got.length, sec: Math.min(raw, 3600), id: rid });
        t.weak = t.weak.filter(function (w) { return !done[w[0]]; }).concat(miss.map(function (q) { return [q, seat]; })).slice(-12);   // 遇過的破綻就拿掉，自己答錯的留給隊友
        t.raid = raidState(t.B, t.log, day);
        if (t.raid.over) teamWin_(t, seat, day, now);
        teamSave_(t);
        if (t.raid.over) bump_();
        k = t.log.length - 1;
      }
    }
    if (!hit) hit = { d: t.raid.hit[k] || 0, raw: t.log[k].d, extra: t.raid.extra[k] || 0, x: t.log[k].x, r: t.log[k].r, w: t.log[k].w, k: k };
    if (t.st === TEAM_WON) { hit.won = teamPub_(t, seat, teamAv_()); if (t.seen.indexOf(seat) < 0) { t.seen.push(seat); teamSave_(t); } }   // 當場看到結果，下次登入不用再跳
    C.removeAll(['tmWk|' + t.id + '|' + seat, 'tmOn|' + t.id + '|' + seat]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return Object.assign(teamInfo_(seat), { hit: hit });
}
// 打倒了：每個人各自算獎勵。這週第一次打倒這隻才有完整的代幣和掉寶；領過的人來幫忙，也有一點代幣
function teamWin_(t, seat, day, now) {
  const rows = bossRows_(), ro = roster_(), sh = bossSheet_(), seats = teamSeats_(t);
  t.st = TEAM_WON; t.done = fmt_(now, 'yyyy-MM-dd HH:mm:ss'); t.ask = [];
  t.star = day === t.start ? 3 : raidDays(t.start, day) <= 1 ? 2 : 1;   // 當天打倒三星、隔一個上課日兩星
  seats.forEach(function (s) {
    const m = teamWins_(s, rows, day), w = m[t.B.id], left = t.B.items.filter(function (k) { return m.drops.indexOf(k) < 0; });
    let coin = w.week ? TEAM_HELP : t.B.coin, drop = '', bonus = 0, r = 0, x = 0, sec = 0;
    if (!w.week) {
      if (left.length && (Math.random() * 100 < t.B.drop || w.dry + 1 >= TEAM_PITY)) drop = left[Math.floor(Math.random() * left.length)];
      else if (!left.length) { bonus = Math.round(coin / 2); coin += bonus; }
    }
    t.log.forEach(function (y) { if (y.s === s) { r += y.r; x += y.w; sec += y.sec || 0; } });
    sh.appendRow([now, s, t.B.id, 'win', r, x, sec, drop, coin, t.star, '三人團 #' + t.id + (w.week ? '（來幫忙）' : '')]);
    t.res[s] = { coin: coin, drop: drop, bonus: bonus, help: w.week ? 1 : 0 };
  });
  if (seats.indexOf(TEST_SEAT) >= 0) return;
  try {
    const mates = seats.filter(function (s) { return s !== seat; });
    newsAdd_(seat, 'team', String(t.id), '和' + mates.map(function (s) { return givenName(ro[s]); }).join('、') + '組隊打倒了' + t.B.icon + t.B.name + (t.star === 3 ? '，只花了一天！' : '！'), 'raid:' + t.B.id + ':' + mates.join(','));
    seats.forEach(function (s) { const k = t.res[s].drop; if (k) newsAdd_(s, 'drop', k + '@' + now.getTime(), '打倒' + t.B.icon + t.B.name + '，掉落稀有' + (k.indexOf('pet:') === 0 ? '寵物' : '寶物') + '「' + (avItemName_(k) || k) + '」！', k); });
  } catch (e) {}
}


// ===================== 全校動態（光榮榜） =====================
// 稀有寶物、BOSS 掉寶、金／鑽石徽章、每 5 級升級 → 寫進「動態」表，大家首頁都看得到，還能按 👏 恭喜
// 第一次幫某個人檢查時，把他「以前就有的」成就先記成隱藏（不廣播舊的），之後新拿到的才廣播
const NEWS_NAME = '動態';
const NEWS_DAYS = 3;
function newsSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(NEWS_NAME);
  if (!sh) { sh = ss.insertSheet(NEWS_NAME); sh.getRange(1, 1, 1, 8).setValues([['時間', '座號', '類型', '代號', '內容', '圖', '拍手', '隱藏']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function newsRows_() {
  const sh = newsSheet_(), n = sh.getLastRow() - 1;
  if (n <= 0) return [];
  return sh.getRange(2, 1, n, 8).getValues().map(function (r, i) {
    const t = r[0] instanceof Date ? r[0].getTime() : Date.parse(String(r[0])) || 0;
    let claps = [];
    try { claps = JSON.parse(String(r[6] || '[]')); } catch (e) {}
    return { id: i + 2, t: t, seat: parseInt(r[1], 10), type: String(r[2]), key: String(r[3]), text: String(r[4]), pic: String(r[5] || ''), claps: claps, hidden: !!r[7] };
  });
}
function newsAdd_(seat, type, key, text, pic, hidden) {
  newsSheet_().appendRow([new Date(), seat, type, key, text, pic || '', '[]', hidden ? 1 : '']);
}
function avItemName_(key) {
  const k = String(key).split(':'), c = avItems_().cats.filter(function (x) { return x.key === k[0]; })[0];
  const it = c && c.items.filter(function (x) { return x.id === k[1]; })[0];
  return it ? it.name : '';
}
// 檢查這個人有沒有新的成就要廣播
function newsCheck_(seat) {   // 算「有沒有新成就」在鎖外面做，真的有新的才拿鎖。以前整段都在鎖裡面，每交一份卷就把全校擋住十秒（2027/1/2 查到的）
  if (seat === TEST_SEAT) return;
  const p = profilesSoft_()[seat]; if (!p) return;
  const items = avItems_(), TR = {};
  (items.treasures || []).forEach(function (t) { TR[t.t] = t; });
  const want = [];
  (p.tr || []).forEach(function (t) { if (TR[t]) want.push(['tr', t, '獲得寶物「' + TR[t].name + '」💎', TR[t].cat + ':' + TR[t].id]); });
  const B = {}, TIER = ['', '銅', '銀', '金', '鑽石'];
  BADGE_DEFS.forEach(function (d) { B[d.id] = d; });
  ((badgesC_().badges || {})[seat] || []).forEach(function (id) {
    const d = B[id]; if (d && d.tier >= 3) want.push(['badge', id, '拿到' + TIER[d.tier] + '徽章「' + d.icon + ' ' + d.name + '」', '']);
  });
  (pledges_()[seat] || []).forEach(function (x) {   // 押得大、或一週天天交卷的才廣播，不然每週五會洗版
    if (x.st === 'won' && (x.g === 'd7' || x.stake >= 500)) want.push(['pledge', x.w + '-' + x.g, '說到做到！押 ' + x.stake + ' 枚，完成「' + PLEDGES.filter(function (g) { return g.id === x.g; })[0].t + '」🔥', '']);
  });
  const TTL = (items.cats.filter(function (c) { return c.key === 'ttl'; })[0] || {}).items || [];
  TTL.forEach(function (t) { if (t.need && t.r >= 2 && (p.tr || []).indexOf(t.t) >= 0) want.push(['ttl', t.id, '獲得稱號「' + t.name + '」🎖️', '']); });
  for (let L = 5; L <= (p.lv || 0); L += 5) want.push(['lv', String(L), '升到 Lv.' + L + '！', '']);
  if (newsNeed_(seat, want, false)) return;
  const lock = lk_(); if (!lock.tryLock(8000)) return;
  try { newsNeed_(seat, want, true); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
}
function newsNeed_(seat, want, write) {   // write＝false：只看有沒有要寫的，都寫過了就回 true
  const mine = newsRows_().filter(function (r) { return r.seat === seat; }), have = {};
  mine.forEach(function (r) { have[r.type + '|' + r.key] = 1; });
  const seed = !mine.some(function (r) { return r.type !== 'drop' && r.type !== 'boss' && r.type !== 'beast' && r.type !== 'team'; });   // 第一次檢查：舊成就不廣播
  const late = !seed && !have['seed|b1226'], since26 = BADGE_DEFS.slice(BADGE_DEFS.findIndex(function (d) { return d.id === 'boss1'; })).map(function (d) { return d.id; });   // 新徽章和稱號剛上線：以前就達成的不廣播，不然會洗版
  if (!write) return !seed && !late && want.every(function (w) { return have[w[0] + '|' + w[1]]; });
  let lvTop = 0;
  want.forEach(function (w) { if (w[0] === 'lv' && !have['lv|' + w[1]]) lvTop = Math.max(lvTop, +w[1]); });
  want.forEach(function (w) {
    if (have[w[0] + '|' + w[1]]) return;
    const quiet = seed || (late && (w[0] === 'ttl' || (w[0] === 'badge' && since26.indexOf(w[1]) >= 0))) || (w[0] === 'lv' && +w[1] !== lvTop);   // 一次跳好幾級只廣播最高的
    newsAdd_(seat, w[0], w[1], w[2], w[3], quiet);
  });
  if (seed) newsAdd_(seat, 'seed', '', '', '', true);
  if (seed || late) newsAdd_(seat, 'seed', 'b1226', '', '', true);
}
function news_(seat, check) {
  if (check) { try { newsCheck_(seat); } catch (e) {} }
  const since = Date.now() - NEWS_DAYS * 864e5, ro = roster_(), av = avMap_();
  const list = newsRows_().filter(function (r) { return !r.hidden && r.t >= since && (ro[r.seat] || (r.seat === 0 && r.type === 'beast')); }).slice(-30).reverse().map(function (r) {
    const raid = r.type === 'team' && r.pic.indexOf('raid:') === 0 ? r.pic.split(':') : null;   // raid:BOSS:隊友座號
    const own = r.seat ? '' : (r.pic.split(':')[1] || '');   // 聖獸自己的消息：第二段是班級
    return { id: r.id, at: Utilities.formatDate(new Date(r.t), 'Asia/Taipei', 'MM/dd HH:mm'), t: r.t, seat: r.seat, given: own ? (BEASTS[own] || {}).name || '聖獸' : givenName(ro[r.seat]),
      cls: own || (isStaff_(r.seat) ? '老師' : classOf_(r.seat)), type: r.type, text: r.text, pic: raid ? raid[0] + ':' + raid[1] : r.pic, a: (av[r.seat] || {}).a || null,
      mates: raid ? raid[2].split(',').map(function (s) { return (av[s] || {}).a || null; }) : undefined,
      claps: r.claps.length, iClap: r.claps.indexOf(seat) >= 0 };
  });
  return { ok: true, news: list };
}
function clap_(seat, id) {
  const lock = lk_();
  lock.waitLock(10000);
  try {
    const r = newsRows_().filter(function (x) { return x.id === id; })[0];
    if (!r || r.hidden) return { ok: false, error: '找不到這則動態' };
    if (r.seat === seat) return { ok: false, error: '不能幫自己拍手啦 😆' };
    if (r.claps.indexOf(seat) < 0) { r.claps.push(seat); newsSheet_().getRange(id, 7).setValue(JSON.stringify(r.claps)); }
    return { ok: true, claps: r.claps.length };
  } finally { lock.releaseLock(); }
}


// ===== 老師儀表板：依期間統計（格式和「儀表板資料」分頁的各區塊相同）=====
function dashRange_(from, to) {
  const tz = 'Asia/Taipei', ok = function (d) { return d && (!from || d >= from) && (!to || d <= to); };
  const skip = function (seat) { return !seat || seat === TEST_SEAT || isStaff_(seat); };
  const dstr = function (v) { return v instanceof Date ? Utilities.formatDate(v, tz, 'yyyy-MM-dd') : String(v || '').slice(0, 10).replace(/\//g, '-'); };
  // 成績：每日（不含錯題重做）＋錯題重做次數
  const sh = sheet_(), n = sh.getLastRow() - 1;
  const daily = {}, redo = {};
  if (n > 0) sh.getRange(2, 1, n, 11).getValues().forEach(function (r) {
    const seat = parseInt(r[2], 10), d = dstr(r[1]);
    if (skip(seat) || !ok(d) || invMatch_(seat, r[4], d)) return;
    const ans = Number(r[7]) || 0, right = Number(r[8]) || 0;
    if (String(r[4]).indexOf('錯題重做') >= 0) {
      const x = redo[seat] = redo[seat] || [seat, 0, 0, 0]; x[1]++; x[2] += ans; x[3] += right; return;
    }
    const k = d + '|' + seat, x = daily[k] = daily[k] || [d, seat, String(r[3]), 0, 0, 0, 0];
    x[3]++; x[4] += ans; x[5] += right; x[6] += Number(r[10]) || 0;
  });
  // 作答明細：第一次作答（訂正＝0）
  const unit = {}, item = {}, pick = {}, type = {}, wrong = {};
  detailValues_().forEach(function (r) {
    const seat = parseInt(r[1], 10), d = dstr(r[0]);
    if (skip(seat) || !ok(d) || Number(r[9])) return;
    const o = Number(r[7]) ? 1 : 0, q = r[4], u = String(r[3]), t = String(r[6] || ''), w = String(r[5] || '');
    const a = unit[u + '|' + seat] = unit[u + '|' + seat] || [u, seat, 0, 0]; a[2]++; a[3] += o;
    const b = item[q] = item[q] || [q, 0, 0]; b[1]++; b[2] += o;
    const c = type[seat + '|' + t] = type[seat + '|' + t] || [seat, t, 0, 0]; c[2]++; c[3] += o;
    if (!o) {
      const pk = q + '|' + r[8], e = pick[pk] = pick[pk] || [q, String(r[8]), 0]; e[2]++;
      const wk = seat + '|' + w, f = wrong[wk] = wrong[wk] || [seat, w, 0]; f[2]++;
    }
  });
  const tbl = function (head, obj) { return [head].concat(Object.keys(obj).map(function (k) { return obj[k]; })); };
  return { ok: true, at: Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm'), from: from || '', to: to || '', blocks: {
    daily: tbl(['日期', '座號', '姓名', '測驗次數', '作答題數', '答對題數', '用時秒數'], daily),
    unit_stats: tbl(['回', '座號', '作答題數', '答對題數'], unit),
    item_stats: tbl(['題號', '作答次數', '答對次數'], item),
    wrong_picks: tbl(['題號', '選的', '次數'], pick),
    type_stats: tbl(['座號', '題型', '作答題數', '答對題數'], type),
    wrong_words: tbl(['座號', '單字', '答錯次數'], wrong),
    redo_stats: tbl(['座號', '訂正次數', '訂正題數', '訂正答對'], redo) } };
}


// ===================== 作答憑證（防止用程式直接灌成績）=====================
// 開始作答時，網頁先跟伺服器要一張憑證（記下座號、這次的題號、開始時間）；交卷時要附上憑證：
//   1. 憑證要存在、是這個座號的、沒用過
//   2. 交的題目都要在這次發的題號裡
//   3. 從開始到交卷的時間要合理（每題至少 1.5 秒）
// 網站改版前已經開著的舊頁面沒有憑證：到 TOK_GRACE 之前，格式正常的舊頁面成績還收；之後一律要憑證
const TOK_GRACE = '2026-11-25 06:00';
// 憑證原本把內容存在 CacheService 裡（tk|<tok>），交卷時再查回來。問題是 CacheService
// 是「可以被擠掉的」快取，不是儲存空間：腳本快取塞不下時會把舊的丟掉，被丟掉的憑證在
// 交卷時就查不到，伺服器只能回「作答憑證過期了」。12/07 一天就擋掉 183 筆，其中有
// 開始作答才 99 秒的（6 小時根本還沒到），證明是被擠掉而不是過期。
// 改成簽章式：憑證本身帶著座號、開始時間、暗樁題號，再用只有伺服器知道的密鑰簽名。
// 交卷時用密鑰重算簽名來驗真假，不必查快取，所以快取被擠掉也不會擋到任何人。
function tokSecret_() {
  const P = PropertiesService.getScriptProperties();
  let k = P.getProperty('TOK_SECRET');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); P.setProperty('TOK_SECRET', k); }
  return k;
}
function tokSign_(payload) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, tokSecret_())).replace(/=+$/, '');
}
function tokMake_(seat, cnId) {
  const p = Utilities.base64EncodeWebSafe(JSON.stringify({ s: seat, t: Date.now(), c: cnId || null })).replace(/=+$/, '');
  return p + '.' + tokSign_(p);
}
// 回傳 {s, t, c}，假的或被改過的回 null
function tokRead_(tok) {
  const i = String(tok || '').indexOf('.');
  if (i <= 0) return null;
  const p = tok.slice(0, i), sig = tok.slice(i + 1);
  if (tokSign_(p) !== sig) return null;
  try {
    const o = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p)).getDataAsString());
    return { s: o.s, t: o.t, cn: o.c == null ? null : o.c };
  } catch (e) { return null; }
}

function startTok_(seat, ids, quizPw) {
  ids = (Array.isArray(ids) ? ids : []).slice(0, 300).map(function (x) { return parseInt(x, 10); }).filter(function (x) { return x >= 0; });
  if (!ids.length) return { ok: false, error: '沒有題目' };
  // 盲測題：從試算表「暗樁題」分頁抽一題（答案只存在試算表，不在公開的網頁／GitHub 上）
  let cn = null;
  try {
    const pool = ids.length >= 8 ? canaryPool_() : [];
    if (pool.length) { const x = pool[Math.floor(Math.random() * pool.length)]; cn = { id: x.id, a: x.a, b: x.b, o: x.o, kind: x.kind }; }
  } catch (e) {}
  const tok = tokMake_(seat, cn ? cn.id : null);
  // 題號清單只是加分的檢查，存不進快取也不影響交卷（見 checkTok_）
  try { CacheService.getScriptCache().put('tki|' + tok, JSON.stringify(ids), 21600); } catch (e) {}
  // 每日小考：記下開始時間；當天第一次開始的那一份才是正式成績
  let first = null;
  if (quizPw && quizTask_(quizPw)) {
    const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
    quizStartSheet_().appendRow([new Date(), seat, "'" + today, tok]);
    first = true;   // 可以重考：任一次達標就算過關
  }
  return { ok: true, tok: tok, first: first, cn: cn };
}
// 「暗樁題」分頁：編號｜題型｜題幹前｜題幹後｜A｜B｜C｜D｜答案（A–D）
function canaryPool_() {
  return cachedSoft_('cnpool', 600, 300, function () {
    const sh = ss_().getSheetByName('暗樁題');
    if (!sh || sh.getLastRow() < 2) return [];
    return sh.getRange(2, 1, sh.getLastRow() - 1, 9).getValues().map(function (r) {
      const A = String(r[2]).trim(), B = String(r[3]).trim();   // 試算表會吃掉頭尾空白，空格前後補回來
      return { id: parseInt(r[0], 10), kind: String(r[1]), a: A ? A + ' ' : '', b: /^[A-Za-z0-9(]/.test(B) ? ' ' + B : B, o: [r[4], r[5], r[6], r[7]].map(String), c: 'ABCD'.indexOf(String(r[8]).trim().toUpperCase()) };
    }).filter(function (x) { return x.id > 0 && x.c >= 0 && x.o.every(function (o) { return o; }); });
  });
}
// 「作答行為」分頁：每份交卷一列，記下非真人點擊、每題秒數的平均與變異、盲測題結果（給「可疑作答」用）
function behaviorSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName('作答行為');
  if (!sh) {
    sh = ss.insertSheet('作答行為');
    sh.appendRow(['時間', '座號', '範圍', '題數', '答對', '點擊次數', '非真人點擊', '每題平均秒數', '秒數變異係數', '盲測題', '盲測答對', '答錯後再選一次', '其中一次就對', '看解析平均秒數']);
    sh.getRange(1, 1, 1, 14).setFontWeight('bold'); sh.setFrozenRows(1);
  } else if (!sh.getRange(1, 12).getValue()) sh.getRange(1, 12, 1, 3).setValues([['答錯後再選一次', '其中一次就對', '看解析平均秒數']]).setFontWeight('bold');   // 12/30 加的
  return sh;
}
function lnRow_(x) { return Array.isArray(x) ? [0, 1, 2].map(function (i) { return Math.max(0, Math.min(999, Number(x[i]) || 0)); }) : ['', '', '']; }   // 弄懂再走（第 41 節）
function logBehavior_(seat, body, answered, right, v) {
  const tm = (Array.isArray(body.tm) ? body.tm : []).slice(0, 300).map(function (x) { return Math.max(0, Math.min(600000, Number(x) || 0)) / 1000; });
  let mean = '', cv = '';
  if (tm.length >= 5) {
    const m = tm.reduce(function (a, b) { return a + b; }, 0) / tm.length;
    const sd = Math.sqrt(tm.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / tm.length);
    mean = Math.round(m * 100) / 100; cv = m > 0 ? Math.round(sd / m * 100) / 100 : 0;
  }
  // 盲測題：只批改這張憑證抽到的那一題
  let cn = null, cnId = '', cnOk = '';
  const ans = Array.isArray(body.cn) && body.cn[0];
  if (v && v.cn && ans && parseInt(ans[0], 10) === v.cn) {
    const x = canaryPool_().filter(function (q) { return q.id === v.cn; })[0];
    if (x) { const pick = parseInt(ans[1], 10); cnId = x.id; cnOk = pick === x.c ? 1 : 0; cn = { ok: !!cnOk, ans: x.o[x.c] }; }
  }
  behaviorSheet_().appendRow([new Date(), seat, String(body.range || '').slice(0, 60), answered, right, parseInt(body.ev, 10) || 0, parseInt(body.ut, 10) || 0, mean, cv, cnId, cnOk].concat(lnRow_(body.ln)));
  return cn;
}
// 這個座號當天是否已經有正式的每日小考成績（N 欄＝當天日期，不含重考／補做）
function hasOfficialQuiz_(seat, date) {
  const sh = sheet_(), last = sh.getLastRow(), n = Math.min(1500, last - 1);
  if (n <= 0 || sh.getLastColumn() < 14) return false;
  const v = sh.getRange(last - n + 1, 3, n, 12).getValues();
  return v.some(function (r) { return +r[0] === seat && ymd_(r[11]) === date && String(r[11]).indexOf('重考') < 0 && String(r[11]).indexOf('補') < 0; });
}
// 「小考開始」分頁：每次開始每日小考記一列（時間、座號、日期、憑證）
function quizStartSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName('小考開始');
  if (!sh) { sh = ss.insertSheet('小考開始'); sh.getRange(1, 1, 1, 4).setValues([['時間', '座號', '日期', '憑證']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function quizStarts_(from, to) {
  to = to || from;
  const sh = quizStartSheet_(), n = sh.getLastRow() - 1;
  if (n <= 0) return [];
  return sh.getRange(2, 1, n, 4).getValues().map(function (r) {
    const d = r[2] instanceof Date ? Utilities.formatDate(r[2], 'Asia/Taipei', 'yyyy-MM-dd') : String(r[2]).replace(/^'/, '');
    return { t: r[0] instanceof Date ? r[0].getTime() : 0, seat: parseInt(r[1], 10), d: d, tok: String(r[3]) };
  }).filter(function (x) { return x.d >= from && x.d <= to; });
}
function checkTok_(seat, body, answers) {
  const tok = String(body.tok || '').slice(0, 200), C = CacheService.getScriptCache();
  if (!tok) {
    const now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm');
    const range = String(body.range || '');
    const siteLike = /^((D\d+(–D\d+)?|D\d+(, D\d+)*|寂天 U\d+(–U\d+)?|課本 L\d+(–L\d+)?)(（錯題重做）)*|(生存挑戰|BOSS 戰|單字對戰)｜.*)$/.test(range);
    if (now < TOK_GRACE && siteLike) return { ok: true };
    return { ok: false, error: '這份成績沒有作答憑證，請重新整理網頁後再寫一次。' };
  }
  if (C.get('tku|' + tok)) return { ok: false, error: '這份成績已經交過了' };
  let v = tokRead_(tok);
  if (!v) {
    // 舊版（改版前發出去的）憑證：內容還存在快取裡，查得到就照舊收，查不到才拒收
    try { v = JSON.parse(C.get('tk|' + tok) || 'null'); } catch (e) {}
    if (!v) return { ok: false, error: '作答憑證不正確，請重新整理網頁後再寫一次。' };
  }
  if (v.s !== seat) return { ok: false, error: '作答憑證和座號不符' };
  if (Date.now() - v.t > 12 * 3600 * 1000) return { ok: false, error: '作答憑證過期了（超過 12 小時），請重新整理網頁後再寫一次。' };
  // 題號清單是加分的檢查：快取裡還在就檢查，被擠掉了就跳過，不因此擋掉真的成績
  let ids = null;
  try { ids = JSON.parse(C.get('tki|' + tok) || C.get('tk|' + tok) || 'null'); } catch (e) {}
  if (ids && ids.ids) ids = ids.ids;
  if (ids && ids.length) {
    const allow = {};
    ids.forEach(function (x) { allow[x] = 1; });
    if (answers.some(function (a) { return !allow[parseInt(a[0], 10)]; })) return { ok: false, error: '交的題目和開始時的題目不符' };
  }
  // 錯題重做：題目剛看過，答得快很正常（每題 0.6 秒、至少 1 秒）；一般測驗每題 1.5 秒、至少 2 秒
  const isRedo = String(body.range || '').indexOf('錯題重做') >= 0;
  if (Date.now() - v.t < (isRedo ? Math.max(1000, answers.length * 600) : Math.max(2000, answers.length * 1500))) return { ok: false, error: '作答時間太短，這次成績不算。' };
  return { ok: true, tok: tok, v: v };
}


// ===================== 無效紀錄（老師標記，不刪資料）=====================
// 「無效紀錄」分頁每一列是一條規則：座號｜範圍（空白＝任何範圍）｜起日｜迄日｜原因
// 符合的「成績」列，以及同一次交卷的「作答明細」，都不算進排行榜、代幣、徽章、任務、老師儀表板。
// 要恢復：把那一列刪掉即可（約 6 小時內生效；想立刻生效就重新部署）。
const INV_NAME = '無效紀錄';
let INV_RULES_ = null, INV_STAMPS_ = null;
function invRules_() {
  if (INV_RULES_) return INV_RULES_;
  INV_RULES_ = [];
  try {
    const sh = ss_().getSheetByName(INV_NAME);
    if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) {
      const seat = parseInt(r[0], 10); if (!seat) return;
      const ds = function (v) { return v instanceof Date ? Utilities.formatDate(v, 'Asia/Taipei', 'yyyy-MM-dd') : String(v || '').trim().replace(/^'/, '').replace(/\//g, '-'); };
      INV_RULES_.push({ seat: seat, range: String(r[1] || '').trim(), from: ds(r[2]), to: ds(r[3]) });
    });
  } catch (e) {}
  return INV_RULES_;
}
function invReset_() { INV_RULES_ = null; INV_STAMPS_ = null; DETAIL_VALUES_ = null; DIGEST_ = null; GRADE_VALUES_ = null; ROWS_ = null; LEDGER_ = TICKETS_ = PLEDGED_ = ASKS_ = BEAST_S = null; }   // 測試用
function invMatch_(seat, range, d) {
  const R = invRules_(); if (!R.length) return false;
  range = String(range || '');
  return R.some(function (x) { return x.seat === seat && (!x.range || x.range === range) && (!x.from || d >= x.from) && (!x.to || d <= x.to); });
}
// 無效的那幾次交卷時間（座號|yyyy-MM-dd HH:mm:ss），用來排除「作答明細」
function invStamps_() {
  if (INV_STAMPS_) return INV_STAMPS_;
  INV_STAMPS_ = { n: 0, s: {} };
  if (!invRules_().length) return INV_STAMPS_;
  const tz = 'Asia/Taipei', sh = sheet_(), n = sh.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, 5).getValues().forEach(function (r) {
    const seat = parseInt(r[2], 10), d = r[1] instanceof Date ? Utilities.formatDate(r[1], tz, 'yyyy-MM-dd') : String(r[1]);
    if (!seat || !(r[0] instanceof Date) || !invMatch_(seat, r[4], d)) return;
    INV_STAMPS_.s[seat + '|' + Utilities.formatDate(r[0], tz, 'yyyy-MM-dd HH:mm:ss')] = 1; INV_STAMPS_.n++;
  });
  return INV_STAMPS_;
}


// ===== 同一題同一天只算第一次答對 =====
// 今天已經答對過的題號：先看快取；沒有就從「作答明細」最後幾千列重建
function okToday_(seat, today) {
  const C = CacheService.getScriptCache(), k = 'okq|' + seat + '|' + today, v = C.get(k);
  const set = {};
  if (v != null) { if (v) v.split(',').forEach(function (x) { set[x] = 1; }); return set; }
  try {
    const sh = ss_().getSheetByName(DETAIL_NAME);
    const last = sh ? sh.getLastRow() : 1, n = Math.min(6000, last - 1);
    if (n > 0) sh.getRange(last - n + 1, 1, n, 8).getValues().forEach(function (r) {
      const d = r[0] instanceof Date ? Utilities.formatDate(r[0], 'Asia/Taipei', 'yyyy-MM-dd') : String(r[0]).replace(/^'/, '').slice(0, 10);
      if (d === today && parseInt(r[1], 10) === seat && Number(r[7]) === 1) set[r[4]] = 1;
    });
  } catch (e) {}
  return set;
}
function saveOkToday_(seat, today, set) {
  try { CacheService.getScriptCache().put('okq|' + seat + '|' + today, Object.keys(set).join(','), 21600); } catch (e) {}
}


// ===================== 花代幣的新玩法（2026-12-23） =====================
// 為什麼要有：答對超過 200 題的學生，手上的代幣中位數兩千多枚、商店買完就沒了，「多給代幣」已經沒有吸引力。
//   休息券：連續天數不會斷在週末　　押自己：每週給自己一個目標，做到拿回本金
//   接關：生存挑戰死掉可以繼續　　　班級聖獸：全班一起養　　　出題權：自己寫的例句進全班的考卷
// 花的代幣全部記在「代幣帳」分頁，一筆一列、只加不改。餘額＝賺到的－商店－送禮＋這張表（表裡都是負的）。
// 押自己做到了的本金、被退回的出題費，是看成績和審稿狀態當場加回去的，不會另外記一列。
// 要取消某一筆：把「代幣帳」那一列刪掉就好。
const LED_NAME = '代幣帳', LED_HEAD = ['時間', '座號', '姓名', '項目', '代幣', '內容'];
let LEDGER_ = null, TICKETS_ = null, PLEDGED_ = null, ASKS_ = null;   // 只活在同一次請求裡
function dstr_(v) { return v instanceof Date ? fmt_(v, 'yyyy-MM-dd HH:mm:ss') : String(v == null ? '' : v).replace(/^'/, ''); }
function ledger_() {
  if (LEDGER_) return LEDGER_;
  const sh = ss_().getSheetByName(LED_NAME), n = sh ? sh.getLastRow() - 1 : 0, out = [];
  if (n > 0) sh.getRange(2, 1, n, 6).getValues().forEach(function (r) {
    const seat = parseInt(r[1], 10);
    if (seat) out.push({ d: dstr_(r[0]).slice(0, 10), seat: seat, item: String(r[3]), n: Number(r[4]) || 0, ref: dstr_(r[5]) });
  });
  LEDGER_ = out;
  return out;
}
function ledgerAdd_(seat, item, cost, ref) {   // 呼叫的人要先拿到鎖
  const ss = ss_(), stamp = fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss');
  let sh = ss.getSheetByName(LED_NAME);
  if (!sh) { sh = ss.insertSheet(LED_NAME); sh.getRange(1, 1, 1, LED_HEAD.length).setValues([LED_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
  const L = ledger_();
  append_(sh, [["'" + stamp, seat, "'" + (roster_()[seat] || ''), item, -cost, "'" + ref]]);
  L.push({ d: stamp.slice(0, 10), seat: seat, item: item, n: -cost, ref: String(ref) });
  TICKETS_ = PLEDGED_ = BEAST_S = null;
}
// 每個人在新玩法花掉的淨額（負的）
function ledgerTotals_() {
  const t = {}, add = function (s, n) { t[s] = (t[s] || 0) + n; };
  ledger_().forEach(function (x) { add(x.seat, x.n); });
  const P = pledges_();
  Object.keys(P).forEach(function (s) { P[s].forEach(function (p) { if (p.st === 'won') add(s, p.stake); }); });
  asks_().forEach(function (a) { if (a.st === '退回') add(a.seat, a.cost); });
  return t;
}
// 花代幣的共同流程：先在鎖外面把餘額算好（要看整張成績表，最久）→ 拿鎖 → plan 檢查規則、決定價錢 → 看餘額 → 記帳 → 放開鎖 → 回傳新的餘額和狀態。
// 餘額只有自己花才會變少，所以只要擋住「同一個人同時花兩筆」就夠了（gate_），不用把全校的鎖握到算完。
// 以前整段都在鎖裡面：放學大家一起餵聖獸，一個人要握 5–10 秒，後面交卷的人就等到「上傳失敗」。
function gate_(seat, fn) {
  const C = CacheService.getScriptCache(), k = 'gate|' + seat;
  for (let i = 0; i < 60 && C.get(k); i++) Utilities.sleep(250);
  C.put(k, '1', 40);
  try { return fn(profiles_()); } finally { C.remove(k); }
}
function spend_(seat, item, plan) { return gate_(seat, function (P) {
  const p = P[seat]; if (!p) return { ok: false, error: '找不到這個座號' };
  const r = spendIn_(seat, item, plan, p); if (r.ok) r.play = playFull_(seat); return r;
}); }
function spendIn_(seat, item, plan, p) {
  const lock = lk_();
  lock.waitLock(40000);
  try {
    LEDGER_ = TICKETS_ = PLEDGED_ = ASKS_ = BEAST_S = DIARY_ = WAR_ = null;   // 排隊的時候別人可能記了新的帳
    const w = plan(p);
    if (w.error) return { ok: false, error: w.error, coin: p.coin };
    if (p.coin < w.cost) return { ok: false, error: '代幣不夠，還差 ' + (w.cost - p.coin) + ' 枚', coin: p.coin };
    ledgerAdd_(seat, item, w.cost, w.ref);
    if (w.done) w.done();
    SpreadsheetApp.flush(); bump_();
    return { ok: true, coin: p.coin - w.cost, cost: w.cost };
  } finally { lock.releaseLock(); }
}
const weekday_ = function (d) { return new Date(Date.parse(d + 'T12:00:00+08:00')).getUTCDay() || 7; };   // 1＝週一 … 7＝週日

// ---------- 連續天數和休息券 ----------
// 首頁、徽章、排行榜的「連續達人」都用 streakOf_，不然同一個人在三個地方會看到三個數字。
//   · 沒交卷的那天自動用掉一張券，連續天數就不會斷。那天不加 1：連續 30 天還是要真的寫 30 天
//   · 連續滿 3 天才會用券；中間空幾天就要有幾張，不夠的話一張也不用（不浪費）
//   · 券只能保護買了之後的日子。已經斷掉的，回來的 3 天內可以用兩倍的價錢救回來
const REST_COST = 100, REST_LATE = 200, REST_MAX = 3, REST_KEEP = 3, REST_GAP = 3;
function tickets_() {   // {座號: [每張券從哪天起可以用, …]}
  if (TICKETS_) return TICKETS_;
  const m = {};
  ledger_().forEach(function (x) {
    if (x.item !== '休息券' && x.item !== '救連續') return;
    x.ref.split(',').forEach(function (d) { d = d.trim().slice(0, 10); if (/^\d{4}-\d\d-\d\d$/.test(d)) (m[x.seat] = m[x.seat] || []).push(d); });
  });
  TICKETS_ = m;
  return m;
}
function streakOf_(days, today, tickets) {
  const ds = Object.keys(days).sort(), run = {}, kept = [];
  let free = (tickets || []).slice().sort(), cur = 0, best = 0, prev = '', last = null;
  // 補一段空白：每一天找一張那天已經可以用的券。全部補得起來才真的用掉
  const cover = function (a, b) {
    const pool = free.slice(), lack = [], got = [];
    for (let d = a; d <= b; d = shift_(d, 1)) {
      const i = pool.length && pool[0] <= d ? 0 : -1;
      if (i < 0) lack.push(d); else { pool.shift(); got.push(d); }
    }
    if (!lack.length) { free = pool; got.forEach(function (d) { kept.push(d); }); }
    return lack;
  };
  ds.forEach(function (d) {
    if (d > today) return;
    if (!prev) cur = 1;
    else if (shift_(prev, 1) === d) cur++;
    else {
      const a = shift_(prev, 1), b = shift_(d, -1), lack = cur >= REST_KEEP ? cover(a, b) : null;
      if (lack && !lack.length) cur++;
      else { last = { from: a, to: b, run: cur, back: d, lack: lack }; cur = 1; }
    }
    run[d] = cur; if (cur > best) best = cur; prev = d;
  });
  let live = 0;
  if (prev === today || (prev && shift_(prev, 1) === today)) live = cur;
  else if (prev) {   // 昨天（或更早）就沒寫了：券夠的話連續天數還在，今天寫了就接下去
    const a = shift_(prev, 1), b = shift_(today, -1), lack = cur >= REST_KEEP ? cover(a, b) : null;
    if (lack && !lack.length) live = cur;
    else last = { from: a, to: b, run: cur, back: '', lack: lack };
  }
  // 可以救回的：最後一次斷掉的地方，空不超過 3 天、回來不超過 3 天
  let save = null;
  if (last && last.lack && last.run >= REST_KEEP && shift_(last.from, REST_GAP) > last.to && (!last.back || shift_(last.back, 2) >= today))
    save = { run: last.run, from: last.from, to: last.to, lack: last.lack, cost: last.lack.length * REST_LATE };
  return { cur: live, best: best, run: run, left: free.length, kept: kept, save: save };
}

// ---------- 押自己 ----------
// 週一到週三選一個目標、押上代幣。到週日前做到：本金還你，頭像外面有一圈火焰，亮到下週日。沒做到：押的代幣變成班級聖獸的飼料。
// 只看自己有沒有做到，沒有運氣成分。門檻用 2026-11/12 的紀錄定的：交卷 5 天每週約 55% 的人做得到、7 天約 10%、訂正 30 題約 25%。
const PLEDGE_STAKES = [100, 200, 300, 500], PLEDGE_BY = 3;   // PLEDGE_BY：最晚週三可以押
const PLEDGES = [
  { id: 'd5', t: '這週交卷 5 天', need: 5, unit: '天', hint: '每天至少作答 10 題' },
  { id: 'd7', t: '這週天天交卷', need: 7, unit: '天', hint: '每天至少作答 10 題，休息券不算' },
  { id: 'fix30', t: '錯題重做答對 30 題', need: 30, unit: '題', hint: '考完按「只重做答錯的題目」' },
  { id: 'new60', t: '探險答對 60 題新題', need: 60, unit: '題', hint: '首頁的「出發探險」' }
];
function pledgeVal_(id, rows) {   // rows：這個人這週的成績
  if (id === 'fix30') return rows.reduce(function (a, r) { return a + (r.redo ? r.right : 0); }, 0);
  if (id === 'new60') return rows.reduce(function (a, r) { return a + (r.expl || 0); }, 0);
  const d = {};
  rows.forEach(function (r) { d[r.d] = (d[r.d] || 0) + r.answered; });
  return Object.keys(d).filter(function (k) { return d[k] >= 10; }).length;
}
function pledges_() {   // {座號: [{w 週一, g 目標, stake, val, need, st: on 進行中／won 做到／lost 沒做到}]}
  if (PLEDGED_) return PLEDGED_;
  const L = ledger_().filter(function (x) { return x.item === '押自己'; }), out = {}, by = {};
  if (L.length) {
    const today = fmt_(new Date(), 'yyyy-MM-dd'), G = {};
    PLEDGES.forEach(function (g) { G[g.id] = g; });
    const who = {};
    L.forEach(function (x) { who[x.seat] = 1; by[x.seat + '|' + x.ref.split('|')[0]] = []; });
    readRows_().forEach(function (r) { const b = who[r.seat] && by[r.seat + '|' + weekStart_(r.d)]; if (b) b.push(r); });
    L.forEach(function (x) {
      const a = x.ref.split('|'), g = G[a[1]];
      if (!g || !/^\d{4}-\d\d-\d\d$/.test(a[0])) return;
      const val = pledgeVal_(g.id, by[x.seat + '|' + a[0]]);
      (out[x.seat] = out[x.seat] || []).push({ w: a[0], g: g.id, stake: -x.n, val: val, need: g.need, st: val >= g.need ? 'won' : today > shift_(a[0], 6) ? 'lost' : 'on' });
    });
  }
  PLEDGED_ = out;
  return out;
}
// 火焰外框：這週或上週做到的人才有；n＝連續幾週做到
function flameOf_(list, thisW) {
  const won = {}, prevW = prevWeek_(thisW);
  (list || []).forEach(function (p) { if (p.st === 'won') won[p.w] = p; });
  const top = won[thisW] || won[prevW];
  if (!top) return null;
  let n = 0, w = won[thisW] ? thisW : prevW;
  while (won[w]) { n++; w = prevWeek_(w); }
  return { c: top.g === 'd7' ? 'd7' : 's' + top.stake, n: n };
}
function pledge_(seat, b) {
  const g = PLEDGES.filter(function (x) { return x.id === b.g; })[0], stake = parseInt(b.stake, 10);
  if (!g || PLEDGE_STAKES.indexOf(stake) < 0) return { ok: false, error: '請選一個目標和要押的代幣' };
  const today = fmt_(new Date(), 'yyyy-MM-dd'), W = weekStart_(today), u = weekday_(today);
  if (u > PLEDGE_BY) return { ok: false, error: '每週一到週三才能押，下週一再來！' };
  return spend_(seat, '押自己', function () {
    if ((pledges_()[seat] || []).some(function (p) { return p.w === W; })) return { error: '這週已經押過了' };
    const rs = readRows_().filter(function (r) { return r.seat === seat && weekStart_(r.d) === W; }), v = pledgeVal_(g.id, rs);
    if (v >= g.need) return { error: '這個目標你這週已經做到了，選一個還沒做到的' };
    if (g.unit === '天' && v + 8 - u - (pledgeVal_(g.id, rs.filter(function (r) { return r.d === today; })) ? 1 : 0) < g.need) return { error: '這週剩下的天數不夠了，選別的目標' };
    return { cost: stake, ref: W + '|' + g.id };
  });
}
function rest_(seat, b) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), save = b.act === 'save';
  return spend_(seat, save ? '救連續' : '休息券', function () {
    const s = streakOf_(daysOf_(seat), today, tickets_()[seat]);
    if (save) return s.save ? { cost: s.save.cost, ref: s.save.lack.join(',') } : { error: '現在沒有可以救回的連續天數' };
    return s.left >= REST_MAX ? { error: '最多放 ' + REST_MAX + ' 張，用掉再買' } : { cost: REST_COST, ref: today };
  });
}
function daysOf_(seat) {
  const d = {};
  readRows_().forEach(function (r) { if (r.seat === seat) d[r.d] = 1; });
  return d;
}

// ---------- 班級聖獸 ----------
// 老師 2026-12-23 定的：不養會餓死，餓死就從蛋重新養；班級之間可以用聖獸互相攻擊；可以花代幣打扮牠。
//   · 每個上課日要有幾個「不同的人」餵才會飽（beastEat_，越大隻吃越多）。吃飽補一顆心，沒吃飽掉一顆，掉光就餓死。
//   · 整天過完才結算，寫進「聖獸日記」。結算過的不再重算，所以以後改規則，過去的不會跟著變。
//     老師想救活牠：把日記最後那一列的「心」改成 3、「紀事」清掉就好。
//   · 週末、國定假日、寒假（OFFDAYS）和「設定」分頁的「停課日」牠都在睡覺，不會餓，也不能打。
//   · 出擊：答 10 題累積攻勢，滿了對方掉一顆心（最少留一顆，攻擊打不死）、自己的聖獸搶到一頓飯。要多少攻勢看自己班的人數，人少的班不吃虧。
//   · 衣櫥全班共用，餓死也留著。有哪些東西、多少錢寫在 docs/avatar-items.json 的 beast，改那裡不用重新部署。
// n：平常上課日真的會來的人數（2026-12-23 量的：904 平均 23 人、915 兩個人、916 一個人左右）。成長、食量、攻勢都照它算，人數變很多時要跟著改。
const BEASTS = { '904': { name: '蒼龍', n: 28 }, '915': { name: '翠鹿', n: 3 }, '916': { name: '焰鳳', n: 2 } };
const BEAST_FORM = ['蛋', '破殼', '幼獸', '成獸', '聖獸', '神獸'];
const BEAST_STEP = [0, 40, 150, 450, 1000, 2000];   // 平均每人餵到多少會進化；滿級之後每人再 500 多一顆星
const BEAST_GIVE = [20, 50, 100, 200], BEAST_DAY = 200;   // 每人每天最多餵 200，才會每天回來
const BEAST_OPEN = '2026-12-28', BEAST_HEART = 3;         // 最早從哪天開始會餓；實際是這天和「部署後的下一個上課日」比較晚的那天（beastFrom_）
const BEAST_EAT = [0, .17, .23, .28, .35, .42];           // 每個階段一天要幾成的人餵（904＝5、7、8、10、12 人）
const BEAST_ROUND = 3, BEAST_REV = 1.5;                   // 每人每天最多出擊幾次；剛被打破防線的班，還手的傷害倍數
const BEAST_RULE = { rule: 'duel', hp: 1000000, n: 10, life: 3, u: [1, 30], mv: [{ j: 'e', d: 1, pp: 5, sec: 12 }, { j: 'c', d: 2, pp: 4, sec: 15 }, { j: 's', d: 3, pp: 3, sec: 25 }] };   // 三招：英翻中、中翻英、例句；pp 一場最多用幾次
// 今天的天氣：全校一樣，每天換，讓其中一招多 1 點（彩虹三招都多）。不然每天都出同樣的招。只改 mv 的 d，規則不用動，網頁照伺服器給的數字算
const BEAST_SKY = [{ n: '晴天', icon: '☀️', up: [0] }, { n: '下雨', icon: '🌧️', up: [1] }, { n: '起風', icon: '🍃', up: [2] }, { n: '彩虹', icon: '🌈', up: [0, 1, 2] }];
function beastRule_(d) {
  const n = Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5), s = BEAST_SKY[n % BEAST_SKY.length];
  return Object.assign({}, BEAST_RULE, { sky: { n: s.n, icon: s.icon, up: s.up }, mv: BEAST_RULE.mv.map(function (m, i) { return s.up.indexOf(i) < 0 ? m : Object.assign({}, m, { d: m.d + 1 }); }) });
}
const BEAST_WILD = ['mimic', 'slime', 'echobat', 'tumbler', 'golem', 'bookworm', 'hydra'];   // 來偷飼料的野怪：打跑一隻換下一隻，沒有別班可以打的時候也有對手
const DIARY_NAME = '聖獸日記', DIARY_HEAD = ['日期', '班級', '第幾代', '階段', '心', '要幾個人餵', '幾個人餵', '怎麼吃飽的', '被誰打破防線', '累積代幣', '紀事'];
const WAR_NAME = '聖獸戰', WAR_HEAD = ['時間', '座號', '姓名', '班級', '打誰', '答對', '答錯', '傷害', '結果', '編號'], WAR_WIN = '打破防線';
let BEAST_S = null, DIARY_ = null, WAR_ = null, OFF_ = null, CAT_ = null, FROM_ = '';   // 只活在同一次請求裡
const BEAST_DEF = [40, 5.5];                              // 打破一次防線要多少攻勢：40＋人數×5.5（904＝194、915＝57、916＝51）。一場大約打 22 點，人少的班也至少要兩場
const beastDef_ = function (c) { return Math.round(BEAST_DEF[0] + BEAST_DEF[1] * BEASTS[c].n); };
const beastEat_ = function (c, st) { return st ? Math.max(1, Math.ceil(BEAST_EAT[st] * BEASTS[c].n)) : 0; };
function offLoad_() {   // 「設定」分頁的「停課日」：2027-03-12，或 2027-03-12~2027-03-14，用逗號隔開
  if (OFF_) return;
  OFF_ = 1; OFFX.length = 0;
  const v = settingC_('停課日'), day = function (t) { const m = String(t).match(/(\d{4})\D(\d{1,2})\D(\d{1,2})/); return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : ''; };
  (v instanceof Date ? fmt_(v, 'yyyy-MM-dd') : String(v || '')).split(/[,，、;；\s]+/).forEach(function (x) { const a = x.split(/[~～至]/).map(day); if (a[0]) OFFX.push(a[1] ? a[0] + '~' + a[1] : a[0]); });
}
function examDay_() {   // 「設定」分頁的「段考日」：2027-01-13 或 2027-01-13~2027-01-14。填了首頁才會倒數，過了自己消失
  const m = String(settingC_('段考日')).match(/(\d{4})\D(\d{1,2})\D(\d{1,2})/g), p = function (t) { const a = t.split(/\D/); return a[0] + '-' + ('0' + a[1]).slice(-2) + '-' + ('0' + a[2]).slice(-2); }; if (!m) return null;
  const a = p(m[0]), b = m[1] ? p(m[1]) : a, t = fmt_(new Date(), 'yyyy-MM-dd'); return t <= b && shift_(t, 21) >= a ? [a, b] : null;
}
function beastFrom_() {   // 從哪天開始會餓：記在指令碼屬性。晚部署的話就往後延，才不會一部署牠就已經餓死了
  if (FROM_) return FROM_;
  const P = PropertiesService.getScriptProperties();
  let d = P.getProperty('BEAST_FROM');
  if (!d) {
    offLoad_();
    d = shift_(fmt_(new Date(), 'yyyy-MM-dd'), 1);
    if (d < BEAST_OPEN) d = BEAST_OPEN;
    while (offDay(d)) d = shift_(d, 1);
    P.setProperty('BEAST_FROM', d);
  }
  return (FROM_ = d);
}
function beastRows_(name, w) {
  const sh = ss_().getSheetByName(name), n = sh ? sh.getLastRow() - 1 : 0;
  return n > 0 ? sh.getRange(2, 1, n, w).getValues() : [];
}
function beastAdd_(name, head, rows) {   // 呼叫的人要先拿到鎖
  const ss = ss_();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); sh.setFrozenRows(1); }
  append_(sh, rows);
  BEAST_S = DIARY_ = WAR_ = null;
}
function diary_() {
  if (!DIARY_) DIARY_ = beastRows_(DIARY_NAME, DIARY_HEAD.length).map(function (r) {
    return { d: dstr_(r[0]).slice(0, 10), c: String(r[1]), st: Math.max(0, BEAST_FORM.indexOf(String(r[3]))), h: Math.max(0, Math.min(BEAST_HEART, parseInt(r[4], 10) || 0)), need: +r[5] || 0, k: +r[6] || 0, how: String(r[7]), hit: String(r[8]), total: +r[9] || 0, ev: String(r[10]).trim() };
  }).filter(function (x) { return /^\d{4}-\d\d-\d\d$/.test(x.d) && BEASTS[x.c]; }).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
  return DIARY_;
}
function war_() {
  if (!WAR_) WAR_ = beastRows_(WAR_NAME, WAR_HEAD.length).map(function (r) {
    return { d: dstr_(r[0]).slice(0, 10), seat: parseInt(r[1], 10), c: String(r[3]), to: String(r[4]), r: +r[5] || 0, w: +r[6] || 0, dmg: +r[7] || 0, win: String(r[8]) === WAR_WIN, id: String(r[9]) };
  }).filter(function (x) { return BEASTS[x.c] && x.seat; });
  return WAR_;
}
function beastFood_() {   // {班: {by: {日期: {座號: 枚}}, add: {日期: 一共多少}}}，「押自己」沒做到的算在隔週一
  const F = {};
  CLASSES.forEach(function (c) { F[c] = { by: {}, add: {}, lost: [] }; });
  ledger_().forEach(function (x) {
    const o = x.item === '餵聖獸' && F[x.ref]; if (!o) return;
    const d = o.by[x.d] = o.by[x.d] || {};
    d[x.seat] = (d[x.seat] || 0) - x.n; o.add[x.d] = (o.add[x.d] || 0) - x.n;
  });
  const P = pledges_();
  Object.keys(P).forEach(function (s) { const o = F[classOf_(+s)]; if (o) P[s].forEach(function (p) { if (p.st === 'lost') { const d = shift_(p.w, 7); o.add[d] = (o.add[d] || 0) + p.stake; o.lost.push([d, p.stake]); } }); });
  return F;
}
function beastCount_() {   // 徽章用：{座號: {d: 餵過幾天, h: 出擊幾次}}
  const o = {}, T = function (s) { return o[s] = o[s] || { d: 0, h: 0 }; }, F = beastFood_();
  CLASSES.forEach(function (c) { Object.keys(F[c].by).forEach(function (d) { Object.keys(F[c].by[d]).forEach(function (s) { T(s).d++; }); }); });
  war_().forEach(function (x) { T(x.seat).h++; });
  return o;
}
function beastSum_(o, after, before) { let t = 0; Object.keys(o.add).forEach(function (d) { if (d > after && d < before) t += o.add[d]; }); return t; }
function beastStage_(c, total) {
  const n = BEASTS[c].n, top = BEAST_STEP.length - 1;
  let i = 0; while (i < top && total >= BEAST_STEP[i + 1] * n) i++;
  const over = i === top ? Math.floor((total - BEAST_STEP[top] * n) / (500 * n)) : 0;
  return { stage: i, star: over, from: i === top ? (BEAST_STEP[top] + over * 500) * n : BEAST_STEP[i] * n, next: i === top ? (BEAST_STEP[top] + (over + 1) * 500) * n : BEAST_STEP[i + 1] * n };
}
// 結算一天。s＝前一天為止的樣子。早上還是蛋的那天不會餓，也打不到
function beastDay_(c, d, s, F, W) {
  const g0 = beastSum_(F[c], s.dead, d), g1 = g0 + (F[c].add[d] || 0), st0 = beastStage_(c, g0).stage, st1 = beastStage_(c, g1).stage, k = Object.keys(F[c].by[d] || {}).length;
  if (!st0) return st1 ? { d: d, c: c, gen: s.gen, st: st1, h: BEAST_HEART, need: 0, k: k, how: '', hit: '', total: g1, ev: '破殼' } : null;
  const need = beastEat_(c, st0), win = W.some(function (x) { return x.c === c && x.d === d && x.win; }), hit = W.filter(function (x) { return x.to === c && x.d === d && x.win; })[0];
  const h1 = hit ? Math.max(1, s.h - 1) : s.h, h = k >= need || win ? Math.min(BEAST_HEART, h1 + 1) : h1 - 1;
  return { d: d, c: c, gen: s.gen, st: st1, h: h, need: need, k: k, how: k >= need ? '大家餵飽' : win ? '打贏搶到一頓' : '沒吃飽', hit: hit ? hit.c : '', total: g1, ev: h <= 0 ? '餓死' : st1 > st0 ? '進化' : '' };
}
function beastNext_(s, x) {
  s.last = x.d;
  s.hist.push({ d: x.d, k: x.ev === '餓死' ? 'dead' : x.how === '沒吃飽' ? 'hungry' : x.hit ? 'hit' : 'ok', gen: s.gen, st: x.st, h: x.h, need: x.need, n: x.k, by: x.hit });
  if (x.ev === '餓死') { s.tombs.push({ gen: s.gen, to: x.d, st: x.st, total: x.total, days: s.days, from: s.dead }); s.gen++; s.h = BEAST_HEART; s.dead = x.d; s.days = 0; }
  else { s.h = x.h || BEAST_HEART; if (x.ev !== '破殼') s.days++; }
}
// 三隻聖獸現在的樣子。pend＝整天過完了、還沒寫進日記的列
function beasts_() {
  if (BEAST_S) return BEAST_S;
  offLoad_();
  const today = fmt_(new Date(), 'yyyy-MM-dd'), from = beastFrom_(), F = beastFood_(), W = war_(), S = {}, pend = [];
  CLASSES.forEach(function (c) { S[c] = { gen: 1, h: BEAST_HEART, dead: '', last: '', days: 0, tombs: [], hist: [] }; });
  diary_().forEach(function (x) { if (x.d < today) beastNext_(S[x.c], x); });
  for (let d = from; d < today; d = shift_(d, 1)) {
    if (offDay(d)) continue;
    CLASSES.map(function (c) { return S[c].last >= d ? null : beastDay_(c, d, S[c], F, W); }).forEach(function (x) { if (x) { pend.push(x); beastNext_(S[x.c], x); } });
  }
  const on = today >= from && !offDay(today);
  let prev = shift_(today, -1); while (prev > from && offDay(prev)) prev = shift_(prev, -1);
  CLASSES.forEach(function (c) {
    const s = S[c], total = beastSum_(F[c], s.dead, '9'), g = beastStage_(c, total), st0 = beastStage_(c, beastSum_(F[c], s.dead, today)).stage, eat = F[c].by[today] || {}, by = {}, ever = {};
    const mine = W.filter(function (x) { return x.c === c; }), hit = W.filter(function (x) { return x.to === c && x.d === today && x.win; })[0];
    Object.keys(F[c].by).forEach(function (d) { Object.keys(F[c].by[d]).forEach(function (k) { ever[k] = (ever[k] || 0) + F[c].by[d][k]; if (d > s.dead) by[k] = (by[k] || 0) + F[c].by[d][k]; }); });
    const wins = mine.filter(function (x) { return x.win; }), wild = BEAST_WILD[wins.filter(function (x) { return !BEASTS[x.to]; }).length % BEAST_WILD.length], acc = {}, need = on ? beastEat_(c, st0) : 0, k = Object.keys(eat).length, won = wins.some(function (x) { return x.d === today; });
    mine.forEach(function (x) { if (BEASTS[x.to] && x.d <= S[x.to].dead) return; acc[x.to] = x.win ? 0 : (acc[x.to] || 0) + x.dmg; });
    Object.assign(s, g, { on: on, total: total, st0: st0, by: by, ever: ever, day: eat, need: need, k: k, ate: !need ? '' : k >= need ? 'feed' : won ? 'win' : '', now: on && hit ? Math.max(1, s.h - 1) : s.h, hit: hit ? hit.c : '', wild: wild, acc: acc, wins: wins.length,
      wonWild: wins.some(function (x) { return x.d === today && !BEASTS[x.to]; }), rev: CLASSES.filter(function (t) { return W.some(function (x) { return x.c === t && x.to === c && x.win && x.d >= prev; }); }),
      lost: F[c].lost.reduce(function (a, x) { return a + (x[0] > s.dead ? x[1] : 0); }, 0), best: s.tombs.reduce(function (a, x) { return Math.max(a, x.days); }, s.days), max: s.tombs.reduce(function (a, x) { return Math.max(a, x.st); }, g.stage) });
  });
  S.today = today; S.from = from; S.on = on; S.pend = pend;
  S.hits = {}; W.forEach(function (x) { if (x.d === today) S.hits[x.seat] = (S.hits[x.seat] || 0) + 1; });
  BEAST_S = S;
  return S;
}
// 把過完的日子寫進日記。登入、餵食、出擊的時候順便做，一天只有第一個人會真的寫到
function beastSettle_() {
  // 今天結算過就不用再看。少了這一步，每個人登入、三人團每次更新戰況，都要重讀整張成績表（「押自己」沒做到的要算成飼料）
  const cache = CacheService.getScriptCache(), done = 'bstDone|' + fmt_(new Date(), 'yyyy-MM-dd');
  if (cache.get(done)) return;
  if (!beasts_().pend.length) { cache.put(done, '1', 21600); return; }
  const lock = lk_();
  if (!lock.tryLock(8000)) return;   // 有人正在存就下次再寫，畫面上的狀態本來就算好了
  try {
    BEAST_S = DIARY_ = WAR_ = LEDGER_ = PLEDGED_ = null;
    const P = beasts_().pend;
    if (!P.length) return;
    beastAdd_(DIARY_NAME, DIARY_HEAD, P.map(function (x) { return ["'" + x.d, "'" + x.c, x.gen, BEAST_FORM[x.st], Math.max(0, x.h), x.need, x.k, x.how, "'" + x.hit, x.total, x.ev]; }));
    P.forEach(function (x) {
      if (x.ev !== '餓死') return;
      const t = beasts_()[x.c].tombs.filter(function (y) { return y.to === x.d; })[0] || { days: 0, gen: x.gen };
      try { newsAdd_(0, 'beast', 'dead-' + x.c + '-' + t.gen, '餓死了……牠撐了 ' + t.days + ' 個上課日，養到「' + BEAST_FORM[x.st] + '」。' + x.c + ' 班要從蛋重新養起。', 'tomb:' + x.c + ':' + t.gen); } catch (e) {}
    });
    SpreadsheetApp.flush();
    cache.put(done, '1', 21600);
    bump_();
  } finally { lock.releaseLock(); }
}
// 為什麼現在不能打 t（空的＝可以打）。t＝班級，或 wild
function beastWhy_(c, t) {
  const S = beasts_(), a = S[c], b = S[t];
  if (!S.on) return S.today < S.from ? md_(S.from) + '開始才能出擊' : '放假日聖獸都在睡覺';
  if (!a.st0) return a.stage ? '剛孵出來，下一個上課日才會打' : '要先把蛋孵出來';
  if (t === 'wild') return a.wonWild ? '今天的已經打跑了，明天會來新的' : '';
  if (!b || t === c) return '沒有這個對手';
  if (!b.st0) return b.stage ? '剛孵出來，今天先放過牠' : '還是一顆蛋';
  if (b.hit) return '今天已經被打破防線，讓牠喘口氣';
  if (b.rev.length) return '剛被打破過防線，今天讓牠休息';   // 不然人多的班可以天天打同一隻，小班的學生再認真也養不起來
  return b.now < 2 ? '只剩一顆心，不能再打了' : '';
}
const md_ = function (d) { return +d.slice(5, 7) + '/' + +d.slice(8, 10) + '（' + '一二三四五六日'[weekday_(d) - 1] + '）'; };

// ---------- 衣櫥 ----------
function beastCat_() { return CAT_ || (CAT_ = avItems_().beast || { slots: [], items: [] }); }   // 剛推上去的十分鐘內可能還拿到舊的目錄
function beastOwn_(c) {   // {物品: 誰送的}
  const o = {}, ro = roster_();
  ledger_().forEach(function (x) { const a = x.item === '聖獸裝飾' ? x.ref.split('|') : []; if (a[0] === c && a[1] && !o[a[1]]) o[a[1]] = givenName(ro[x.seat] || ''); });
  return o;
}
function beastHas_(it, own, s) { return it.need ? (it.need.win ? s.wins >= it.need.win : s.best >= it.need.age) : !!own[it.id]; }   // s：這一班的 wins（打贏幾次）、best（活最久幾個上課日）
function beastLook_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('BEAST_LOOK') || '{}'); } catch (e) { return {}; } }   // {班: {o: {位置: 代號}, by: 誰搭配的, d: 日期, did: {今天換過的人: 1}}}
function beastPut_(c, seat, o, count) {   // 呼叫的人要先拿到鎖
  const L = beastLook_(), today = fmt_(new Date(), 'yyyy-MM-dd'), was = L[c] || {}, did = was.d === today ? was.did || {} : {};
  if (count) did[seat] = 1;
  L[c] = { o: o, by: seat, d: today, did: did };
  PropertiesService.getScriptProperties().setProperty('BEAST_LOOK', JSON.stringify(L));
}
function beastWear_(c, L, own, s) {   // 現在穿的；目錄拿掉的、還沒有的就不穿
  const o = {}, w = (L[c] || {}).o || {};
  beastCat_().items.forEach(function (it) { const a = it.id.split(':'); if (w[a[0]] === a[1] && beastHas_(it, own, s)) o[a[0]] = a[1]; });
  return o;
}
function buyBeast_(seat, b) {
  const c = classOf_(seat), it = beastCat_().items.filter(function (x) { return x.id === b.id; })[0];
  if (!BEASTS[c]) return { ok: false, error: '只有班上的同學可以送' };
  if (!it || !it.s) return { ok: false, error: '找不到這件' };
  const res = spend_(seat, '聖獸裝飾', function () {
    if (beastOwn_(c)[it.id]) return { error: '班上已經有這件了' };
    return { cost: it.s, ref: c + '|' + it.id, done: function () { const a = it.id.split(':'), o = Object.assign({}, (beastLook_()[c] || {}).o); o[a[0]] = a[1]; beastPut_(c, seat, o, false); } };   // 送的人馬上看到牠穿上，不算今天換裝的次數
  });
  if (res.ok) try { newsAdd_(seat, 'beast', 'wear-' + c + '-' + it.id, '送給 ' + c + ' 的' + BEASTS[c].name + '「' + it.name + '」！', 'bwear:' + c + ':' + it.id); } catch (e) {}
  return res;
}
function dressBeast_(seat, b) {
  const c = classOf_(seat), o = {}, w = b.o && typeof b.o === 'object' ? b.o : {};
  if (!BEASTS[c]) return { ok: false, error: '只有班上的同學可以換' };
  const own = beastOwn_(c), bad = [];
  beastCat_().items.forEach(function (it) { const a = it.id.split(':'); if (String(w[a[0]] || '') === a[1]) { if (beastHas_(it, own, beasts_()[c])) o[a[0]] = a[1]; else bad.push(it.name); } });
  if (bad.length) return { ok: false, error: '還沒有「' + bad[0] + '」' };
  const lock = lk_();
  lock.waitLock(20000);
  try {
    const L = beastLook_()[c] || {};
    if (L.d === fmt_(new Date(), 'yyyy-MM-dd') && (L.did || {})[seat]) return { ok: false, error: '你今天已經幫牠換過了，明天再來' };
    beastPut_(c, seat, o, true);
  } finally { lock.releaseLock(); }
  return { ok: true, beast: beastPart_(seat) };
}

// ---------- 給網頁的資料 ----------
function beastsPub_() {
  const S = beasts_(), ro = roster_(), nm = function (s) { return givenName(ro[s] || ''); }, L = beastLook_();
  return CLASSES.map(function (c) {
    const o = S[c], own = beastOwn_(c), rank = function (m, n) { return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, n); }, war = {};
    CLASSES.filter(function (t) { return t !== c; }).concat('wild').forEach(function (t) { war[t] = { acc: o.acc[t === 'wild' ? o.wild : t] || 0, why: beastWhy_(c, t), rev: o.rev.indexOf(t) >= 0 }; });
    return { cls: c, name: BEASTS[c].name, form: BEAST_FORM[o.stage], stage: o.stage, star: o.star, total: o.total, from: o.from, next: o.next, lost: o.lost, people: Object.keys(o.by).length,
      top: rank(o.by, 8).map(function (s) { return { seat: +s, given: nm(s), n: o.by[s] }; }),
      gen: o.gen, h: o.now, st0: o.st0, need: o.need, k: o.k, ate: o.ate, who: Object.keys(o.day).map(nm), days: o.days, best: o.best, max: o.max, wins: o.wins, hit: o.hit, wild: o.wild, wildName: (BOSSES.filter(function (x) { return x.id === o.wild; })[0] || {}).name || '野怪', war: war, def: beastDef_(c), eat: BEAST_EAT.map(function (x, i) { return beastEat_(c, i); }),
      wear: beastWear_(c, L, own, o), by: L[c] ? nm(L[c].by) : '', own: own,
      tombs: o.tombs.map(function (t) { const m = {}; const F = beastFood_()[c].by; Object.keys(F).forEach(function (d) { if (d > t.from && d <= t.to) Object.keys(F[d]).forEach(function (s) { m[s] = (m[s] || 0) + F[d][s]; }); }); return { gen: t.gen, to: t.to, form: BEAST_FORM[t.st], days: t.days, total: t.total, top: rank(m, 3).map(nm) }; }),
      log: o.hist.slice(-8).concat(war_().filter(function (x) { return x.c === c && x.win && x.d >= shift_(S.today, -14); }).slice(-6).map(function (x) { return { d: x.d, k: 'win', to: x.to, who: nm(x.seat) }; }), o.hit ? [{ d: S.today, k: 'hit', by: o.hit, h: o.now }] : []) };
  });
}
function beastFed_(seat, S) { const c = classOf_(seat), o = S[c]; return BEASTS[c] ? { cls: c, all: (o.ever || {})[seat] || 0, today: (o.day || {})[seat] || 0, hits: S.hits[seat] || 0 } : null; }
function beastHunger_() {   // 今天牠醒著嗎；還沒開始的話從哪天開始
  offLoad_();
  const today = fmt_(new Date(), 'yyyy-MM-dd'), from = beastFrom_(); let next = shift_(today, 1);
  while (offDay(next) || next < from) next = shift_(next, 1);
  return { from: from, soon: today < from, on: today >= from && !offDay(today), next: next, off: OFFX.slice() };
}
function beastLive_(list) {   // 換裝不會讓大家的快取失效，所以穿什麼每次都看最新的
  const L = beastLook_(), ro = roster_();
  return (list || []).map(function (b) { return L[b.cls] ? Object.assign({}, b, { wear: beastWear_(b.cls, L, b.own || {}, b), by: givenName(ro[L[b.cls].by] || ''), did: Object.keys(L[b.cls].d === fmt_(new Date(), 'yyyy-MM-dd') ? L[b.cls].did || {} : {}).map(Number) }) : b; });
}
function beastPart_(seat) { return { beasts: beastLive_(beastsPub_()), fed: beastFed_(seat, beasts_()), hunger: beastHunger_() }; }

function feedBeast_(seat, b) {
  const n = parseInt(b.n, 10), c = classOf_(seat);
  if (!BEASTS[c]) return { ok: false, error: '只有班上的同學可以餵' };
  if (BEAST_GIVE.indexOf(n) < 0) return { ok: false, error: '請選要餵多少' };
  const was = beasts_()[c].stage, ate = beasts_()[c].ate;
  const res = spend_(seat, '餵聖獸', function () {
    const did = beasts_()[c].day[seat] || 0;
    if (did + n > BEAST_DAY) return { error: did >= BEAST_DAY ? '你今天餵滿 ' + BEAST_DAY + ' 枚了，明天再來！' : '每人每天最多餵 ' + BEAST_DAY + ' 枚，你今天還可以餵 ' + (BEAST_DAY - did) + ' 枚' };
    return { cost: n, ref: c };
  });
  if (res.ok) {
    const s = beasts_()[c], now = s.stage;
    if (s.need && !ate && s.ate) res.full = 1;   // 剛好是餵飽牠的那一口
    if (now > was) {
      res.evolved = BEAST_FORM[now];
      try { newsAdd_(seat, 'beast', c + '-' + s.gen + '-' + now, '餵下關鍵的一口，' + c + ' 的' + BEASTS[c].name + (now === 1 ? '破殼出生了！' : '進化成「' + BEAST_FORM[now] + '」了！'), 'beast:' + c + ':' + now); } catch (e) {}
    }
  }
  return res;
}

// ---------- 出擊 ----------
function beast_(seat, b) {
  const act = String(b.act || 'feed'), c = classOf_(seat);
  if (act === 'feed') return feedBeast_(seat, b);
  if (act === 'buy') return buyBeast_(seat, b);
  if (act === 'dress') return dressBeast_(seat, b);
  if (act === 'hit') return hitBeast_(seat, b);
  if (act === 'go') {
    const why = !BEASTS[c] ? '只有班上的同學可以出擊' : beastWhy_(c, String(b.to)) || ((beasts_().hits[seat] || 0) >= BEAST_ROUND ? '你今天出擊 ' + BEAST_ROUND + ' 次了，換同學上場' : '');
    return why ? { ok: false, error: why, beast: beastPart_(seat) } : { ok: true, beast: beastPart_(seat) };
  }
  return { ok: true, beast: beastPart_(seat) };
}
function hitBeast_(seat, b) {
  const c = classOf_(seat), t = String(b.to), log = (Array.isArray(b.log) ? b.log : []).slice(0, 30), rid = String(b.rid || '').replace(/[^\w-]/g, '').slice(0, 24), id = function (a) { return parseInt(a[0], 10); };
  if (!BEASTS[c] || !log.length || !rid) return { ok: false, error: '沒有作答資料' };
  if (t === c || (!BEASTS[t] && t !== 'wild')) return { ok: false, error: '沒有這個對手' };
  let key = loadKey_();
  if (log.some(function (a) { return !key[id(a)]; })) key = loadKey_(true);
  const lock = lk_();
  let hit = null;
  lock.waitLock(20000);
  try {
    BEAST_S = WAR_ = DIARY_ = null;
    const old = war_().filter(function (x) { return x.id === rid && x.seat === seat; })[0];
    if (old) hit = { d: old.dmg, r: old.r, w: old.w, win: old.win ? 1 : 0, to: old.to };
    else {
      const S = beasts_(), s = S[c];
      if ((S.hits[seat] || 0) >= BEAST_ROUND) return { ok: false, error: '你今天出擊 ' + BEAST_ROUND + ' 次了，這次不算', gone: 1, beast: beastPart_(seat) };
      const B = beastRule_(fmt_(new Date(), 'yyyy-MM-dd')), G = bossNew(B), done = {}, use = {};
      let ms = 0;
      for (let i = 0; i < log.length && !G.over; i++) {
        const q = id(log[i]), e = key[q], u = e && parseInt(String(e[2] || '').replace(/^U/, ''), 10), x = Math.max(0, Math.min(2, parseInt(log[i][3], 10) || 0)), m = Math.max(0, Math.min(600000, parseInt(log[i][2], 10) || 0));
        if (!e || q < 50000 || q >= 60000 || !(u >= B.u[0] && u <= B.u[1])) return { ok: false, error: '題目不在範圍內' };
        if (done[q] || (use[x] = (use[x] || 0) + 1) > B.mv[x].pp) return { ok: false, error: '題目重複' };
        done[q] = 1; ms += m;
        bossStep(B, G, { ok: e[0] === parseInt(log[i][1], 10), ms: m, q: q, w: String(e[1]), x: x });
      }
      const raw = Math.max(1, parseInt(b.secs, 10) || 0), now = new Date();
      if (raw < G.right * 1.5 || ms > raw * 1000 + 5000) return { ok: false, error: '作答時間不合理' };
      const why = beastWhy_(c, t), to = t === 'wild' ? s.wild : t, rev = s.rev.indexOf(t) >= 0;
      const d = duelHit(B, G, s.stage, rev ? BEAST_REV : 1), sum = (s.acc[to] || 0) + d, win = !why && sum >= beastDef_(c);
      beastAdd_(WAR_NAME, WAR_HEAD, [["'" + fmt_(now, 'yyyy-MM-dd HH:mm:ss'), seat, "'" + (roster_()[seat] || ''), "'" + c, "'" + to, G.right, G.wrong, d, win ? WAR_WIN : why ? '先累積（' + why + '）' : '', rid]]);
      hit = { d: d, r: G.right, w: G.wrong, win: win ? 1 : 0, to: to, late: why, rev: rev ? 1 : 0, acc: win ? beastDef_(c) : sum, ate: win && s.need && !s.ate ? 1 : 0 };
      if (win) {
        try { newsAdd_(seat, 'beast', 'war-' + rid, BEASTS[t] ? '打出關鍵一擊，' + c + ' 的' + BEASTS[c].name + '打破了 ' + t + BEASTS[t].name + '的防線！' : '打出關鍵一擊，' + c + ' 的' + BEASTS[c].name + '把來偷飼料的野怪打跑了！', 'beast:' + c + ':' + s.stage); } catch (e) {}
      }
      bump_();
      SpreadsheetApp.flush();
    }
  } finally { lock.releaseLock(); }
  return { ok: true, hit: hit, beast: beastPart_(seat) };
}

// ---------- 出題權 ----------
// 學生寫一個例句，存進「學生出題」等老師這邊審稿（審稿步驟在 CLAUDE.md 第 15 節）。
// 狀態空白＝審稿中；填「採用」並填上題號，同學考到那一題就會看到出題人；填「退回」會自動退代幣。
const ASK_NAME = '學生出題', ASK_COST = 300, ASK_OPEN = 2;   // ASK_OPEN：每人同時最多幾題在審
const ASK_HEAD = ['時間', '座號', '姓名', '單字', '句子', '要考的字', '中文翻譯', '代幣', '狀態', '說明', '題號'];
function asks_() {
  if (ASKS_) return ASKS_;
  const sh = ss_().getSheetByName(ASK_NAME), n = sh ? sh.getLastRow() - 1 : 0, out = [];
  if (n > 0) sh.getRange(2, 1, n, ASK_HEAD.length).getValues().forEach(function (r) {
    const seat = parseInt(r[1], 10); if (!seat) return;
    out.push({ d: dstr_(r[0]).slice(0, 10), seat: seat, w: String(r[3]), s: String(r[4]), cost: Number(r[7]) || 0, st: String(r[8]).trim(), note: String(r[9]).trim(), id: parseInt(r[10], 10) });
  });
  ASKS_ = out;
  return out;
}
function authors_() {   // {題號: 名字}：不寫在題庫裡，因為題庫是公開的
  const ro = roster_(), m = {};
  asks_().forEach(function (a) { if (a.st === '採用' && a.id >= 0 && ro[a.seat]) m[a.id] = givenName(ro[a.seat]); });
  return m;
}
function ask_(seat, b) {
  const one = function (v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); };
  const w = one(b.w, 40), s = one(b.s, 160), h = one(b.h, 40), z = one(b.z, 100), words = s.split(' ').length;
  if (!w || !h) return { ok: false, error: '請先選單字，再點出句子裡要考的字' };
  if (words < 5 || words > 20) return { ok: false, error: '句子請寫 5 到 20 個英文字（現在 ' + words + ' 個）' };
  if (!/^[\x20-\x7e\u2018\u2019\u201c\u201d]+$/.test(s) || !/[A-Za-z]/.test(s)) return { ok: false, error: '句子只能用英文' };
  if (!new RegExp('(^|[^A-Za-z])' + h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^A-Za-z])', 'i').test(s)) return { ok: false, error: '句子裡找不到「' + h + '」' };
  if (!/[\u4e00-\u9fff]{3}/.test(z)) return { ok: false, error: '請寫上這句話的中文意思' };
  if (badWord_(s) || badWord_(z)) return { ok: false, error: '這句話好像不太友善，換個說法吧！' };
  return spend_(seat, '出題', function () {
    const mine = asks_().filter(function (a) { return a.seat === seat; });
    if (mine.filter(function (a) { return !a.st; }).length >= ASK_OPEN) return { error: '你有 ' + ASK_OPEN + ' 題還在審稿，等結果出來再出新的' };
    if (asks_().some(function (a) { return a.st !== '退回' && a.s.toLowerCase() === s.toLowerCase(); })) return { error: '這個句子已經有人出過了' };
    return { cost: ASK_COST, ref: w, done: function () {
      const ss = ss_();
      let sh = ss.getSheetByName(ASK_NAME);
      if (!sh) { sh = ss.insertSheet(ASK_NAME); sh.getRange(1, 1, 1, ASK_HEAD.length).setValues([ASK_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
      append_(sh, [["'" + fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss'), seat, "'" + (roster_()[seat] || ''), "'" + w, "'" + s, "'" + h, "'" + z, ASK_COST, '', '', '']]);
      ASKS_ = null;
    } };
  });
}

// ---------- 一個人的新玩法狀態 ----------
// 首頁（daily_ 幫全部的人算好放快取）和花完代幣之後的回應，都用這一支，兩邊才不會不一樣
function playOf_(seat, rows) {
  const today = fmt_(new Date(), 'yyyy-MM-dd'), W = weekStart_(today), days = {}, wk = [];
  rows.forEach(function (r) { days[r.d] = 1; if (r.d >= W) wk.push(r); });
  const s = streakOf_(days, today, tickets_()[seat]), mine = pledges_()[seat] || [];
  const at = function (w) { return mine.filter(function (p) { return p.w === w; })[0] || null; };
  const did = pledgeVal_('d5', wk);
  return { streak: s, done: !!days[today],
    play: { rest: { cur: s.cur, left: s.left, save: s.save, kept: s.kept.filter(function (d) { return d >= shift_(today, -6); }) },   // 最近一週用券保住的日子
      pledge: { cur: at(W), last: at(prevWeek_(W)), val: { d5: did, d7: did, fix30: pledgeVal_('fix30', wk), new60: pledgeVal_('new60', wk) }, today10: pledgeVal_('d5', wk.filter(function (r) { return r.d === today; })) },
      flame: flameOf_(mine, W),
      asks: asks_().filter(function (a) { return a.seat === seat; }).slice(-5).reverse().map(function (a) { return { w: a.w, s: a.s, st: a.st || '審稿中', note: a.note, d: a.d }; }) } };
}
// 規則和價錢由伺服器給，網頁不要自己寫死一份
function playRules_() {
  const u = weekday_(fmt_(new Date(), 'yyyy-MM-dd'));
  return { u: u, open: u <= PLEDGE_BY, pledges: PLEDGES, stakes: PLEDGE_STAKES, rest: { cost: REST_COST, late: REST_LATE, max: REST_MAX, keep: REST_KEEP }, beast: { give: BEAST_GIVE, day: BEAST_DAY, form: BEAST_FORM, heart: BEAST_HEART, round: BEAST_ROUND, rev: BEAST_REV, duel: beastRule_(fmt_(new Date(), 'yyyy-MM-dd')) }, ask: { cost: ASK_COST, open: ASK_OPEN }, cont: CONT_COST };
}
function playFull_(seat) {
  return Object.assign(playOf_(seat, readRows_().filter(function (r) { return r.seat === seat; })).play, beastPart_(seat), { authors: authors_(), rules: playRules_() });
}

// ---------- 接關（生存挑戰） ----------
// 三條命用完時花代幣補 1 條命、從下一題繼續：第 1 次 30，之後每次加倍。交卷時一起扣，答題途中不用等伺服器。
// 接了幾次從答錯的題數反推（一條命錯一題），網頁少報也沒用。紀錄、徽章、每日挑戰只看「一命到底」的題數，不然紀錄就能用買的。
const CONT_COST = 30;
const contCost_ = function (n) { return CONT_COST * (Math.pow(2, n) - 1); };
const survN_ = function (r) { const m = r.range.match(/一命到底 (\d+) 題/); return m ? Math.min(+m[1], r.raw) : r.raw; };


// ===================== 題目回報 =====================
// 學生作答後覺得答案或詳解怪怪的，按「這題有問題」就記在「題目回報」分頁，一則一列。
// 更新題庫前先看「處理狀態」空白的列；查完在最後兩欄填狀態和說明，填了就算處理完。
// 題目、選項、詳解存的是學生當下看到的內容：題庫會改版，只留題號以後會對不起來。
const REP_NAME = '題目回報', REP_MAX = 20;   // 每人每天最多回報幾題，避免亂按灌爆
const REP_WHY = { ans: '答案錯了', multi: '不只一個答案對', why: '詳解不對或看不懂', zh: '中文怪怪的', typo: '題目有錯字', other: '其他' };
const REP_HEAD = ['時間', '座號', '姓名', '題號', '位置', '題型', '哪裡有問題', '學生補充', '題目', '選項', '網頁上的答案', '學生選的', '詳解／翻譯', '和計分答案比對', '處理狀態', '處理說明'];
function report_(seat, b) {
  const id = parseInt(b.id, 10), why = REP_WHY[String(b.why)];
  if (!(id >= 0) || !why) return { ok: false, error: '回報內容不完整，請再試一次' };
  const txt = function (v, n) { return "'" + String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n); };   // 開頭的 ' 讓試算表一律當文字，不會變成公式
  const stamp = fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss');
  // 網頁上的答案和計分用的答案是兩份檔案，對不起來時學生選對也會被判錯（2026-12-19 發生過），所以順便比對
  let same = '';
  try {
    const k = loadKey_()[id];
    same = !k ? '計分用的答案檔沒有這一題' : k[0] === parseInt(b.c, 10) ? '一致' : '不一致！計分用的是第 ' + (k[0] + 1) + ' 個選項';
  } catch (e) {}
  const row = ["'" + stamp, seat, "'" + (roster_()[seat] || ''), id, txt(b.at, 60), txt(b.kind, 20), why, txt(b.note, 100), txt(b.q, 600),
    txt(b.o, 300), txt(b.ans, 80), txt(b.pick, 80), txt(b.ex, 800), same, '', ''];
  const lock = lk_();
  lock.waitLock(10000);
  try {
    const ss = ss_();
    let sh = ss.getSheetByName(REP_NAME);
    if (!sh) { sh = ss.insertSheet(REP_NAME); sh.getRange(1, 1, 1, REP_HEAD.length).setValues([REP_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
    const n = sh.getLastRow() - 1;
    let at = 0, today = 0;
    if (n > 0) sh.getRange(2, 1, n, 15).getValues().forEach(function (r, i) {
      if (parseInt(r[1], 10) !== seat) return;
      if (String(r[0]).replace(/^'/, '').slice(0, 10) === stamp.slice(0, 10)) today++;
      if (parseInt(r[3], 10) === id && !String(r[14]).trim()) at = i + 2;   // 同一題還沒處理：改原本那一列，不另外加
    });
    if (!at && today >= REP_MAX) return { ok: false, error: '你今天已經回報 ' + REP_MAX + ' 題了，明天再繼續，謝謝！' };
    if (at) sh.getRange(at, 1, 1, row.length).setValues([row]); else append_(sh, [row]);
  } finally { lock.releaseLock(); }
  return { ok: true };
}


// ===================== 可疑作答自動檢查 =====================
// 規則（每人每天）：
//   🚫 交卷被擋下（沒有憑證、太快、題目不符、重複交）
//   🤖 連續 5 次以上用時秒數一模一樣
//   ⏱ 任一小時內交卷 30 次以上
//   ⚡ 當天每題平均不到 2 秒、答對率 90% 以上（作答 30 題以上）
//   🔁 每日小考開始 3 次以上（重新整理／重開換題）
//   📈 最近 3 天答對率比之前高 20 個百分點以上，而且每題時間變成 1.5 倍以上（可能查答案或代寫）
//   🎲 當天答對率低於 35%、每題不到 4 秒（作答 20 題以上；接近亂猜，需要關心）
// 已標成無效的紀錄不再提醒；老師按「沒問題」的也不再提醒（記在「異常處理」分頁）
function teacherOk_(key) {
  const want = PropertiesService.getScriptProperties().getProperty('TEACHER_KEY');
  return !want || String(key || '') === want;
}
function blockedSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName('擋下紀錄');
  if (!sh) { sh = ss.insertSheet('擋下紀錄'); sh.getRange(1, 1, 1, 7).setValues([['時間', '座號', '姓名', '原因', '範圍', '題數', '秒數']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function anomalyDoneSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName('異常處理');
  if (!sh) { sh = ss.insertSheet('異常處理'); sh.getRange(1, 1, 1, 3).setValues([['代號', '處理', '時間']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function anomalies_(from, to) {
  const tz = 'Asia/Taipei', today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  to = to || today; from = from || shift_(to, -6);
  const ro = roster_(), stu = function (s) { return s && s !== TEST_SEAT && !isStaff_(s); };
  const fmt = function (t) { return Utilities.formatDate(new Date(t), tz, 'HH:mm'); };
  const items = [], add = function (type, seat, d, ev, range) {
    items.push({ k: type + '|' + seat + '|' + d, type: type, seat: seat, name: ro[seat] || '', cls: classOf_(seat) || '', d: d, ev: ev, range: range || '' });
  };
  // 成績（含時間、秒數；已無效的跳過）
  const sh = sheet_(), n = sh.getLastRow() - 1, by = {};
  if (n > 0) sh.getRange(2, 1, n, 14).getValues().forEach(function (r) {
    const seat = parseInt(r[2], 10); if (!stu(seat) || !(r[0] instanceof Date)) return;
    const d = Utilities.formatDate(r[0], tz, 'yyyy-MM-dd');
    if (d < shift_(from, -14) || d > to || invMatch_(seat, r[4], d)) return;
    (by[seat] = by[seat] || []).push({ t: r[0].getTime(), d: d, range: String(r[4]), ans: Number(r[7]) || 0, right: Number(r[8]) || 0,
      secs: Number(r[10]) || 0, redo: String(r[4]).indexOf('錯題重做') >= 0, timed: timed_(r[4]) });
  });
  Object.keys(by).forEach(function (k) {
    const seat = +k, L = by[k].sort(function (a, b) { return a.t - b.t; });
    const days = {};
    L.forEach(function (x) { if (x.d >= from) (days[x.d] = days[x.d] || []).push(x); });
    Object.keys(days).forEach(function (d) {
      const X = days[d];
      // 秒數一模一樣
      let run = 1, best = 1, bs = 0, br = '';
      for (let i = 1; i < X.length; i++) {
        if (X[i].secs > 0 && X[i].secs === X[i - 1].secs) { run++; if (run > best) { best = run; bs = X[i].secs; br = X[i].range; } } else run = 1;
      }
      if (best >= 5) add('same', seat, d, '連續 ' + best + ' 次交卷，每次用時都剛好 ' + bs + ' 秒（範圍「' + br + '」）', br);
      // 一小時內交卷次數
      let mx = 0, a = 0, at = 0;
      for (let i = 0; i < X.length; i++) { while (X[i].t - X[a].t > 3600000) a++; if (i - a + 1 > mx) { mx = i - a + 1; at = a; } }
      if (mx >= 30) {
        const rc = {}; X.slice(at, at + mx).forEach(function (x) { rc[x.range] = (rc[x.range] || 0) + 1; });
        const top = Object.keys(rc).sort(function (p, q) { return rc[q] - rc[p]; })[0];
        add('burst', seat, d, fmt(X[at].t) + '–' + fmt(X[at + mx - 1].t) + ' 一小時內交卷 ' + mx + ' 次（最多的範圍「' + top + '」）', rc[top] === mx ? top : '');
      }
      const N = X.filter(function (x) { return !x.redo && !x.timed && x.secs > 0 && x.secs < 3600; });
      const ans = N.reduce(function (s, x) { return s + x.ans; }, 0), right = N.reduce(function (s, x) { return s + x.right; }, 0), secs = N.reduce(function (s, x) { return s + x.secs; }, 0);
      if (ans >= 30 && secs / ans < 2 && right / ans >= 0.9) add('fast', seat, d, '當天 ' + ans + ' 題，每題平均 ' + (secs / ans).toFixed(1) + ' 秒，答對率 ' + Math.round(right / ans * 100) + '%');
      if (ans >= 20 && right / ans < 0.35 && secs / ans < 4) add('random', seat, d, '當天 ' + ans + ' 題，答對率只有 ' + Math.round(right / ans * 100) + '%，每題平均 ' + (secs / ans).toFixed(1) + ' 秒（接近亂猜，可能沒在看題目）');
    });
    // 成績突然暴增（以期間最後一天往前 3 天 vs 之前）
    const cut = shift_(to, -2), N2 = L.filter(function (x) { return !x.redo && !x.timed && x.secs > 0 && x.secs < 3600; });
    const sum = function (X) { return X.reduce(function (o, x) { o.a += x.ans; o.r += x.right; o.s += x.secs; return o; }, { a: 0, r: 0, s: 0 }); };
    const A = sum(N2.filter(function (x) { return x.d < cut; })), B = sum(N2.filter(function (x) { return x.d >= cut && x.d <= to; }));
    if (A.a >= 40 && B.a >= 40) {
      const ra = A.r / A.a, rb = B.r / B.a, sa = A.s / A.a, sb = B.s / B.a;
      if (rb - ra >= 0.2 && sb >= sa * 1.5) add('jump', seat, to, '最近 3 天答對率 ' + Math.round(ra * 100) + '% → ' + Math.round(rb * 100) + '%，每題時間 ' + sa.toFixed(1) + ' → ' + sb.toFixed(1) + ' 秒（可能查答案或別人代寫，也可能真的進步）');
    }
  });
  // 小考開始次數
  const qs = {};
  quizStarts_(from, to).forEach(function (x) { if (stu(x.seat)) { const k = x.seat + '|' + x.d; qs[k] = (qs[k] || 0) + 1; } });
  Object.keys(qs).forEach(function (k) { if (qs[k] >= 3) { const p = k.split('|'); add('quiz', +p[0], p[1], '每日小考開始了 ' + qs[k] + ' 次（第一份寫完的才算成績；一直重開可能是在偷看題目）'); } });
  // 被擋下的交卷
  const bsh = blockedSheet_(), bn = bsh.getLastRow() - 1, bl = {};
  if (bn > 0) bsh.getRange(2, 1, bn, 7).getValues().forEach(function (r) {
    if (!(r[0] instanceof Date)) return;
    const seat = parseInt(r[1], 10), d = Utilities.formatDate(r[0], tz, 'yyyy-MM-dd');
    if (!stu(seat) || d < from || d > to) return;
    const o = bl[seat + '|' + d] = bl[seat + '|' + d] || { n: 0, why: {} }; o.n++; o.why[String(r[3])] = (o.why[String(r[3])] || 0) + 1;
  });
  Object.keys(bl).forEach(function (k) {
    const p = k.split('|'), o = bl[k];
    add('blocked', +p[0], p[1], '交卷被系統擋下 ' + o.n + ' 次：' + Object.keys(o.why).map(function (w) { return w.replace(/[，。].*$/, '') + ' ×' + o.why[w]; }).join('、'));
  });
  // 作答行為：非真人點擊、每題秒數太平均、盲測題（讀網頁答案作弊的程式答不出來）
  const learn = {};
  const hsh = ss_().getSheetByName('作答行為');
  if (hsh && hsh.getLastRow() > 1) {
    const bot = {}, even = {}, cnS = {};
    hsh.getRange(2, 1, hsh.getLastRow() - 1, 14).getValues().forEach(function (r) {
      if (!(r[0] instanceof Date)) return;
      const seat = parseInt(r[1], 10), d = Utilities.formatDate(r[0], tz, 'yyyy-MM-dd');
      if (!stu(seat) || d < from || d > to || invMatch_(seat, r[2], d)) return;
      const n = Number(r[3]) || 0, ok = Number(r[4]) || 0, ut = Number(r[6]) || 0, mean = Number(r[7]), cv = Number(r[8]);
      if (r[13] !== '' && Number(r[11]) > 0) { const o = learn[seat] = learn[seat] || [0, 0, 0, 0]; o[0]++; o[1] += Number(r[11]); o[2] += Number(r[12]) || 0; o[3] += Number(r[13]) || 0; }   // 答錯之後有沒有弄懂（第 41 節）
      if (ut > 0) { const o = bot[seat + '|' + d] = bot[seat + '|' + d] || { ut: 0, ev: 0, k: 0, range: String(r[2]) }; o.ut += ut; o.ev += Number(r[5]) || 0; o.k++; }
      if (n >= 10 && r[8] !== '' && cv < 0.2 && mean > 0 && mean < 5 && ok / n >= 0.9) { const o = even[seat + '|' + d] = even[seat + '|' + d] || { k: 0, mean: mean, cv: cv, range: String(r[2]) }; o.k++; }
      if (r[9] !== '' && r[9] != null) { const o = cnS[seat] = cnS[seat] || { n: 0, ok: 0, a: 0, r: 0, d: d }; o.n++; o.ok += Number(r[10]) || 0; o.a += n; o.r += ok; if (d > o.d) o.d = d; }
    });
    Object.keys(bot).forEach(function (k) { const p = k.split('|'), o = bot[k]; add('bot', +p[0], p[1], o.k + ' 份測驗裡有 ' + o.ut + ' 次點選不是真人操作（共點 ' + o.ev + ' 次；可能用程式自動作答）', o.range); });
    Object.keys(even).forEach(function (k) { const p = k.split('|'), o = even[k]; add('even', +p[0], p[1], o.k + ' 份測驗每題作答時間幾乎一樣（平均 ' + o.mean + ' 秒、變異係數 ' + o.cv + '，真人通常 0.4 以上），而且答對率 90% 以上', o.range); });
    Object.keys(cnS).forEach(function (k) {
      const o = cnS[k];
      if (o.n >= 3 && o.ok / o.n <= 0.34 && o.a && o.r / o.a >= 0.85) add('canary', +k, o.d, '盲測題（答案不在網頁裡）' + o.n + ' 題只對 ' + o.ok + ' 題，但同一批測驗的一般題答對率 ' + Math.round(o.r / o.a * 100) + '%（可能是讓程式直接讀網頁裡的答案）');
    });
  }
  // 已處理的不再顯示
  const dsh = anomalyDoneSheet_(), dn = dsh.getLastRow() - 1, done = {};
  if (dn > 0) dsh.getRange(2, 1, dn, 2).getValues().forEach(function (r) { done[String(r[0])] = String(r[1]); });
  const order = { bot: 0, canary: 1, blocked: 2, same: 3, even: 4, burst: 5, fast: 6, quiz: 7, jump: 8, random: 9 };
  const list = items.filter(function (x) { return !done[x.k]; }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : order[a.type] - order[b.type]; });
  // learn：每個人幾份、答錯後再選一次幾題、第一次就選對幾題、看詳解平均幾秒
  return { ok: true, from: from, to: to, items: list, learn: Object.keys(learn).map(function (k) { const o = learn[k]; return { seat: +k, cls: classOf_(+k) || '', name: ro[+k] || '', n: o[0], again: o[1], got: o[2], sec: Math.round(o[3] / o[0] * 10) / 10 }; }) };
}
function anomalyAct_(k, act) {
  k = String(k || ''); const p = k.split('|');
  if (p.length !== 3) return { ok: false, error: '代號不正確' };
  const sh = anomalyDoneSheet_();
  if (act === 'invalid') {
    const it = (anomalies_(p[2], p[2]).items || []).filter(function (x) { return x.k === k; })[0];
    const range = it ? it.range : '';
    ss_().getSheetByName(INV_NAME) || ss_().insertSheet(INV_NAME).getRange(1, 1, 1, 5).setValues([['座號', '範圍（空白＝全部）', '起日', '迄日', '原因']]);
    ss_().getSheetByName(INV_NAME).appendRow([+p[1], range, "'" + p[2], "'" + p[2], '老師從可疑作答標記：' + (it ? it.ev : p[0])]);
    sh.appendRow([k, '標成無效', new Date()]);
    bump_();
  } else sh.appendRow([k, '沒問題', new Date()]);
  return { ok: true };
}

// ===== 每天寄異常摘要給老師（寄到部署這支程式的帳號信箱）=====
// 第一次使用：在 Apps Script 編輯器選 setupDailyMail 按「執行」，同意寄信權限；之後每天晚上 9 點半左右自動寄
const TEACHER_PAGE = 'https://nian-zu.github.io/904ENGVOC/t-lIYA4SOCIi1MNbuF3uKo2qGwB50uczwALry0VHWV.html';
function setupDailyMail() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'dailyAnomalyMail') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dailyAnomalyMail').timeBased().everyDays(1).atHour(21).nearMinute(30).inTimezone('Asia/Taipei').create();
  dailyAnomalyMail();   // 先寄一封確認收得到
}
function dailyAnomalyMail() {
  const tz = 'Asia/Taipei', today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const A = anomalies_(today, today), L = A.items || [];
  const icon = { bot: '🦾', canary: '🔒', even: '⏲', blocked: '🚫', same: '🤖', burst: '⏱', fast: '⚡', quiz: '🔁', jump: '📈', random: '🎲' };
  const name = { bot: '非真人點擊', canary: '盲測題露餡', even: '每題秒數太平均', blocked: '交卷被擋下', same: '秒數一模一樣', burst: '交卷太密', fast: '快到不合理', quiz: '小考一直重開', jump: '成績突然暴增', random: '接近亂猜' };
  const esc = function (t) { return String(t).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
  const subject = '【每日背英單】' + today.slice(5).replace('-', '/') + (L.length ? ' 可疑作答 ' + L.length + ' 筆' : ' 今天沒有可疑作答');
  let pets = '';
  try {
    const S = beasts_();
    pets = CLASSES.filter(function (c) { return S[c].stage; }).map(function (c) { const o = S[c]; return c + ' ' + BEASTS[c].name + '（' + BEAST_FORM[o.stage] + '）' + '❤️'.repeat(o.now) + '🤍'.repeat(BEAST_HEART - o.now) + (o.need ? '，今天 ' + o.k + ' 個人餵，' + (o.ate ? '吃飽了' : '還差 ' + (o.need - o.k) + ' 個人') : ''); }).join('<br>');
  } catch (e) {}
  const html = '<div style="font-family:sans-serif;font-size:15px;line-height:1.6">' +
    '<p>' + today + ' 自動檢查結果：' + (L.length ? '<b>' + L.length + ' 筆</b>需要看一下。' : '沒有發現異常 👍') + '</p>' +
    (L.length ? '<table cellpadding="6" style="border-collapse:collapse;border:1px solid #ddd">' + L.map(function (x) {
      return '<tr style="border-top:1px solid #ddd"><td>' + icon[x.type] + ' ' + name[x.type] + '</td><td><b>' + esc(x.cls) + ' ' + esc(x.name) + '</b>（' + x.seat + '）</td><td>' + esc(x.ev) + '</td></tr>';
    }).join('') + '</table>' : '') +
    '<p>這只是提醒，不代表一定作弊。到<a href="' + TEACHER_PAGE + '">老師儀表板</a>的「⚠️ 可疑作答」可以標成無效或按「沒問題」。</p>' + (pets ? '<p><b>班級聖獸</b><br>' + pets + '</p>' : '') + '</div>';
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: subject, htmlBody: html });
}
