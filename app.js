/* HA Monthly Audit — list UI, selectable 10 / 50 / 70 / 100 rows per page. */
(function () {
  "use strict";

  var PAGE_SIZE = 10;
  var PAGE_SIZES = [10, 50, 70, 100];
  var DB_NAME = "ha-monthly-audit";
  var DB_VERSION = 1;
  var STORE = "records";
  var PREFS_KEY = "ha-monthly-audit-prefs";
  var APP_VER = "15";

  var CHANGELOG = [
    { ver: "15", text: "工具列加入「顯示：全部／TY／TNS」，可只顯示 TY 或只顯示 TNS 屋邨嘅記錄，選擇會記住。分類按 TY／TNS 工作簿 Estate 表（天平邨屬 TNS）；晉昇工廠大廈、業旺邨未分區，只喺「全部」顯示。篩選只影響顯示，唔會刪除或更改記錄；搜尋、排序、分頁、「最新頁」同匯出 Excel 都跟篩選後嘅列表，JSON 備份仍然包括全部記錄。" },
    { ver: "14", text: "分頁工具列加入「最新頁」掣，撳一下跳到目前列表（包括搜尋或排序結果）嘅最後一頁，唔會新增空白頁。每次打開仍然由第一頁開始。" },
    { ver: "13", text: "TY／TNS 匯入會帶埋日期：TY、TNS 工作表嘅 AS 行用 Date Received；「TY_TPC & Non-TPC1」、「TNS_TPC & Non-TPC」用 TPC/Non TPC 左邊側欄嘅日期，側欄有兩個日期就拆成兩行。Remarks 保留 TPC／Non-TPC，並加上 AS Reply 日期同 Approval date（#REF! 唔會寫入）。只有日期＋屋邨＋號碼都相同先合併；同一屋邨同一號碼但日期唔同會分開幾行。再匯入時，v12 匯入而日期空白嘅記錄會補上日期，唔會重複新增。" },
    { ver: "12", text: "加入 Remarks 欄，可直接輸入，搜尋、匯出同匯入 Excel 都會包括。「匯入 Excel」可讀 TY／TNS 工作簿：TY、TNS 工作表只匯入 Source of Referral 係 AS 嘅屋邨同樹號碼；「TY_TPC & Non-TPC1」、「TNS_TPC & Non-TPC」工作表匯入邨名、Tree No.，並將 TPC／Non-TPC 寫入 Remarks。同一屋邨同一號碼會合併成一行，日期留空。" },
    { ver: "11", text: "揀選屋邨時，視窗頂部會顯示「上一個屋邨」快捷鍵，撳一下即可用於目前呢行（包括名單以外嘅屋邨），樹號碼會跟返該屋邨代碼；會記住呢個選擇，空白行唔會自動填入。" },
    { ver: "10", text: "樹木號碼開頭跟屋邨代碼（例如新圍苑 SWA-T；AT／TG 變成 SWA-AT／SWA-TG）；加入晉昇工廠大廈，可用代碼搜尋屋邨；空白行唔再自動填上一個屋邨；撳欄位標題可按日期、屋邨、號碼、樹種排序。" },
    { ver: "9", text: "每頁棵數可選 10、50、70 或 100 棵，選擇會記住。" },
    { ver: "8", text: "可以匯入 Excel：預設會加入新記錄，同一日期＋屋邨＋號碼會更新；取代全部要再確認。樹種欄可直接輸入，iPad 亦可用 Apple Pencil 手寫。" },
    { ver: "7", text: "加入可選樹種欄；可喺清單揀或搜尋中文／學名，名單冇嘅都可以手寫。" },
    { ver: "6", text: "加入呢份版本改版說明。" },
    { ver: "5", text: "選完號碼後唔會自動彈去 Defect；「完成」只收起九宮格，「下一個」去下一行號碼。" },
    { ver: "4", text: "標題顯示版本號；刪走 lynn、davy、Felix 負責人標記同篩選。" },
    { ver: "3", text: "日期不再預先填上；屋邨加上官方英文名，打中文或英文都可以搜尋到。" },
    { ver: "2", text: "改成列表，一頁 10 棵；欄位：日期、屋邨、號碼、Defect、Recommendation；號碼用九宮格；Defect 快捷鍵（dead branch, broken branch, hanger, leaning, BRRD, sparse foliage, dead tree, imbalanced crown, overgrown, Root plate movement, dead fronds）；Recommendation 選項。" },
    { ver: "1", text: "初版離線記錄（屋邨、日期、樹號碼、defect），可匯出 Excel，Android / iPad 可加入主畫面離線用。" }
  ];

  var RECOMMENDATIONS = [
    "Crown cleaning",
    "Crown reduction",
    "Crown thinning",
    "Crown raising",
    "Staking",
    "Cabling",
    "Cobra",
    "Re-inspection within 6 months",
    "Re-inspection within 3 months",
    "Removal",
    "Resis/tomo"
  ];

  function $(id) { return document.getElementById(id); }

  function pad2(n) { return String(n).padStart(2, "0"); }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function formatDateTimeHK(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    try {
      var parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Hong_Kong",
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit",
        hour12: false
      }).formatToParts(d);
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      return map.year + "-" + map.month + "-" + map.day + " " + map.hour + ":" + map.minute + ":" + map.second;
    } catch (err) {
      return d.toISOString();
    }
  }

  function uid() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
    var buf = new Uint8Array(16);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(buf);
    else for (var i = 0; i < 16; i++) buf[i] = Math.floor(Math.random() * 256);
    buf[6] = (buf[6] & 0x0f) | 0x40;
    buf[8] = (buf[8] & 0x3f) | 0x80;
    var hex = Array.prototype.map.call(buf, function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
  }

  function norm(s) { return String(s || "").trim(); }

  function normTree(s) { return norm(s).replace(/\s+/g, "").toUpperCase(); }

  function sameText(a, b) {
    return norm(a).toLowerCase() === norm(b).toLowerCase();
  }

  function parseList(text) {
    return String(text || "")
      .split(/\s*[,;／]\s*|\n+/)
      .map(function (x) { return x.trim(); })
      .filter(Boolean);
  }

  function joinList(arr) {
    var seen = {};
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var t = String(arr[i] || "").trim();
      if (!t) continue;
      var key = t.toLowerCase();
      if (seen[key]) continue;
      seen[key] = true;
      out.push(t);
    }
    return out.join(", ");
  }

  function listHas(arr, name) {
    for (var i = 0; i < arr.length; i++) if (sameText(arr[i], name)) return true;
    return false;
  }

  function toggleList(arr, name, exactLabel) {
    var found = -1;
    for (var i = 0; i < arr.length; i++) {
      if (sameText(arr[i], name)) { found = i; break; }
    }
    if (found >= 0) arr.splice(found, 1);
    else arr.push(exactLabel || name);
    return arr;
  }

  function estateMeta(name) {
    for (var i = 0; i < ESTATES.length; i++) {
      if (ESTATES[i].name === name) return ESTATES[i];
    }
    return { name: name };
  }

  function englishOf(name) {
    return estateMeta(name).english || "";
  }

  function normSearch(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[()（）]/g, " ")
      .replace(/\b(estate|court|factory|building)\b/g, " ")
      .replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function searchTokens(s) {
    return normSearch(s).split(" ").filter(Boolean);
  }

  function isRomanToken(t) {
    return /^(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/.test(t);
  }

  function tokensMatch(hayTokens, qTokens) {
    return qTokens.every(function (qt) {
      return hayTokens.some(function (ht) {
        if (isRomanToken(qt) || isRomanToken(ht)) return ht === qt;
        return ht.indexOf(qt) === 0;
      });
    });
  }

  function estateMatchesQuery(e, raw) {
    var q = norm(raw);
    if (!q) return true;
    if ((e.name || "").indexOf(q) !== -1) return true;
    if (e.code && e.code.toLowerCase().indexOf(q.toLowerCase()) === 0) return true;
    var nq = searchTokens(q);
    if (!nq.length) return true;
    var hay = (e.name || "") + " " + (e.english || "") + " " + (e.code || "") + " " + ((e.aliases || []).join(" "));
    return tokensMatch(searchTokens(hay), nq);
  }

  function estateCodeOf(name) {
    var meta = estateMeta(norm(name));
    return meta && meta.code ? String(meta.code).toUpperCase() : "";
  }

  /* ---- 樹木號碼前綴：{屋邨代碼}-T（或 -AT／-TG） ---- */
  var ESTATE_CODES_LONGEST = null;
  function estateCodesLongest() {
    if (ESTATE_CODES_LONGEST) return ESTATE_CODES_LONGEST;
    var seen = {};
    ESTATE_CODES_LONGEST = [];
    ESTATES.forEach(function (e) {
      var c = String(e.code || "").toUpperCase();
      if (c && !seen[c]) { seen[c] = true; ESTATE_CODES_LONGEST.push(c); }
    });
    ESTATE_CODES_LONGEST.sort(function (a, b) { return b.length - a.length || (a < b ? -1 : 1); });
    return ESTATE_CODES_LONGEST;
  }

  /* 拆開號碼：code（已有屋邨代碼先有）、kind（T／AT／TG）、rest（其餘）。 */
  function splitTreeNo(v) {
    var s = normTree(v);
    var codes = estateCodesLongest();
    for (var i = 0; i < codes.length; i++) {
      var c = codes[i];
      if (s.indexOf(c + "-") === 0) {
        var rest = s.slice(c.length + 1);
        var m = /^(AT|TG|T)(.*)$/.exec(rest);
        if (m) return { code: c, kind: m[1], rest: m[2], raw: s };
        return { code: c, kind: "", rest: rest, raw: s };
      }
    }
    var m2 = /^(AT|TG|T)(.*)$/.exec(s);
    if (m2) return { code: "", kind: m2[1], rest: m2[2], raw: s };
    return { code: "", kind: "", rest: s, raw: s };
  }

  function defaultTreePrefix(row) {
    var code = row ? estateCodeOf(row.estate) : "";
    return code ? code + "-T" : "";
  }

  /* 將號碼改成跟屋邨代碼。冇代碼（未揀屋邨或名單以外）就保持原樣。 */
  function withEstateCode(treeNo, estate) {
    var code = estateCodeOf(estate);
    var s = normTree(treeNo);
    if (!code) return s;
    if (!s) return code + "-T";
    var p = splitTreeNo(s);
    if (p.code) {
      if (p.code === code) return s;
      return code + "-" + s.slice(p.code.length + 1);
    }
    if (p.kind) return code + "-" + s;
    if (/^\d/.test(s)) return code + "-T" + s;
    return s;
  }

  function isPrefixOnly(v) {
    var s = normTree(v);
    if (!s) return true;
    var p = splitTreeNo(s);
    return !!p.kind && !p.rest;
  }

  function zhLine(sp) {
    return ((sp && sp.zh) || []).join("／");
  }

  function normSpeciesSearch(s) {
    return String(s || "")
      .replace(/[×]/g, "x")
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function speciesNameList(sp) {
    return [sp.sci].concat(sp.zh || []).concat(sp.aliases || []);
  }

  function findSpecies(text) {
    var n = normSpeciesSearch(text);
    if (!n || typeof SPECIES === "undefined") return null;
    var i, sp, names, j;
    for (i = 0; i < SPECIES.length; i++) {
      sp = SPECIES[i];
      names = speciesNameList(sp);
      for (j = 0; j < names.length; j++) {
        if (normSpeciesSearch(names[j]) === n) return sp;
      }
    }
    return null;
  }

  function matchSpecies(q) {
    if (typeof SPECIES === "undefined") return [];
    var n = normSpeciesSearch(q);
    if (!n) return SPECIES.slice();
    return SPECIES.filter(function (sp) {
      return speciesNameList(sp).some(function (x) {
        return normSpeciesSearch(x).indexOf(n) !== -1;
      });
    });
  }

  function resolveSpeciesStored(text) {
    var raw = norm(text);
    if (!raw) return "";
    var sp = findSpecies(raw);
    if (sp && sp.zh && sp.zh[0]) return sp.zh[0];
    return raw;
  }

  function speciesSciOf(name) {
    var sp = findSpecies(name);
    return sp ? sp.sci : "";
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 2000);
  }

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") || {}; }
    catch (e) { return {}; }
  }

  function savePrefs(p) {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) {}
  }

  var dbp = null;
  function openDb() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          var os = db.createObjectStore(STORE, { keyPath: "id" });
          os.createIndex("date", "date", { unique: false });
          os.createIndex("estate", "estate", { unique: false });
          os.createIndex("updatedAt", "updatedAt", { unique: false });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbp;
  }

  function txDone(tx, value) {
    return new Promise(function (resolve, reject) {
      tx.oncomplete = function () { resolve(value); };
      tx.onerror = function () { reject(tx.error); };
      tx.onabort = function () { reject(tx.error || new Error("aborted")); };
    });
  }

  async function allRecords() {
    var db = await openDb();
    return new Promise(function (resolve, reject) {
      var req = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
      req.onsuccess = function () { resolve(req.result || []); };
      req.onerror = function () { reject(req.error); };
    });
  }

  async function putRecord(rec) {
    var db = await openDb();
    var tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(rec);
    return txDone(tx, rec);
  }

  async function deleteRecord(id) {
    var db = await openDb();
    var tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    return txDone(tx);
  }

  async function clearAllRecords() {
    var db = await openDb();
    var tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).clear();
    return txDone(tx);
  }

  var state = {
    rows: [],
    page: 0,
    query: "",
    estateTargetId: null,
    speciesTargetId: null,
    defectTargetId: null,
    recTargetId: null,
    numTargetId: null,
    confirmResolver: null,
    deferredInstall: null,
    sortKey: "",
    region: "all",
    sortDir: "asc",
    saveTimer: 0
  };

  var toastTimer = 0;
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  function openDlg(el) {
    if (typeof el.showModal === "function") { if (!el.open) el.showModal(); }
    else el.setAttribute("open", "");
  }

  function closeDlg(el) {
    if (typeof el.close === "function" && el.open) el.close();
    else el.removeAttribute("open");
  }

  function confirmDialog(title, msg, okLabel, danger) {
    return new Promise(function (resolve) {
      $("confirmTitle").textContent = title;
      $("confirmMsg").textContent = msg;
      var ok = $("confirmOk");
      ok.textContent = okLabel || "確定";
      ok.classList.toggle("danger", !!danger);
      ok.classList.toggle("solid", !!danger);
      state.confirmResolver = resolve;
      openDlg($("confirmDlg"));
    });
  }

  function finishConfirm(yes) {
    var fn = state.confirmResolver;
    state.confirmResolver = null;
    closeDlg($("confirmDlg"));
    if (fn) fn(!!yes);
  }

  function emptyRow(seq) {
    return {
      id: uid(),
      seq: seq || 0,
      date: "",
      estate: "",
      treeNo: "",
      species: "",
      defect: "",
      recommendation: "",
      remarks: "",
      createdAt: "",
      updatedAt: "",
      persisted: false
    };
  }

  function isFilled(row) {
    return !!(norm(row.treeNo) || norm(row.defect) || norm(row.recommendation) || norm(row.remarks));
  }

  function toPersistable(row) {
    var now = new Date().toISOString();
    return {
      id: row.id,
      date: row.date || "",
      estate: norm(row.estate),
      treeNo: norm(row.treeNo),
      species: resolveSpeciesStored(row.species),
      defect: norm(row.defect),
      recommendation: norm(row.recommendation),
      remarks: norm(row.remarks),
      seq: row.seq || 0,
      createdAt: row.createdAt || now,
      updatedAt: now
    };
  }

  function fromStored(rec, index) {
    return {
      id: rec.id || uid(),
      seq: typeof rec.seq === "number" ? rec.seq : index + 1,
      date: rec.date || "",
      estate: rec.estate || "",
      treeNo: rec.treeNo || "",
      species: rec.species || "",
      defect: rec.defect || "",
      recommendation: rec.recommendation || "",
      remarks: rec.remarks || "",
      createdAt: rec.createdAt || "",
      updatedAt: rec.updatedAt || "",
      persisted: true
    };
  }

  /* v10：唔再預設屋邨。空白行嘅屋邨保持空白，直到用家自己揀。 */

  function isPaddingRow(row) {
    return !isFilled(row) && !norm(row.date) && !norm(row.species) && !norm(row.remarks) && !row.persisted;
  }

  function padToPageMultiple(trimTrailing) {
    if (trimTrailing) {
      while (state.rows.length && isPaddingRow(state.rows[state.rows.length - 1])) {
        state.rows.pop();
      }
    }
    if (!state.rows.length) {
      for (var i = 0; i < PAGE_SIZE; i++) state.rows.push(emptyRow(i + 1));
      return;
    }
    var rem = state.rows.length % PAGE_SIZE;
    if (rem === 0) return;
    var base = maxSeq();
    for (var j = 0; j < PAGE_SIZE - rem; j++) {
      var r = emptyRow(base + j + 1);
      state.rows.push(r);
    }
  }

  function normalizePageSize(value) {
    var n = parseInt(value, 10);
    return PAGE_SIZES.indexOf(n) === -1 ? 10 : n;
  }

  function syncPageSizeSelect() {
    var sel = $("pageSize");
    if (sel) sel.value = String(PAGE_SIZE);
  }

  function setPageSize(value) {
    var next = normalizePageSize(value);
    var oldStart = state.page * PAGE_SIZE;
    PAGE_SIZE = next;
    var prefs = loadPrefs();
    prefs.pageSize = PAGE_SIZE;
    savePrefs(prefs);
    padToPageMultiple(true);
    state.page = Math.floor(oldStart / PAGE_SIZE);
    syncPageSizeSelect();
    render();
  }

  function maxSeq() {
    var m = 0;
    state.rows.forEach(function (r) { if (r.seq > m) m = r.seq; });
    return m;
  }

  /* ---- v15：TY／TNS 顯示篩選（只影響顯示，唔改記錄） ----
   * 分區按 TY／TNS 工作簿 Estate 表：左欄 TY，右欄 TNS。天平邨喺右欄，屬 TNS。
   * 晉昇工廠大廈、業旺邨唔喺 Estate 表，未分區：只喺「全部」顯示。 */
  var REGION_TY = ["開泰工廠大廈", "蝴蝶邨", "菁田邨", "富泰邨", "建生邨", "良景邨", "龍逸邨", "安定邨", "寶田邨", "三聖邨", "大興邨", "田景邨", "和田邨", "湖景邨", "友愛邨", "欣田邨", "洪福邨", "朗晴邨", "朗善邨", "水邊圍邨", "天澤邨", "天晴邨", "天恒邨", "天瑞(一)邨", "天瑞(二)邨", "天慈邨", "天華邨", "天恩邨", "天逸邨", "天耀(一)邨", "天耀(二)邨", "天悅邨", "新圍苑"];
  var REGION_TNS = ["祥龍圍邨", "祥華邨", "清河邨", "彩蒲苑", "彩園邨", "暉明邨", "嘉福邨", "寶石湖邨", "天平邨", "華心邨", "雍盛苑", "皇后山邨", "秦石邨", "駿洋邨", "頌安邨", "豐和邨", "恆安邨", "顯耀邨", "錦豐苑", "利安邨", "瀝源邨", "隆亨邨", "美林邨", "美田邨", "博康邨", "沙角邨", "碩門邨", "水泉澳邨", "穗禾苑", "新翠邨", "新田圍邨", "禾輋邨", "欣安邨", "富亨邨", "富善邨", "富蝶邨", "廣福邨", "寶鄉邨", "太和邨", "大元邨", "運頭塘邨"];
  /* 匯入時配對唔到、照原字保存嘅寫法 */
  var REGION_SPELLINGS = { "KWONG FUKESTATE": "廣福邨", "CHUNG ONESTATE": "頌安邨", "BUTTERLY ESTATE": "蝴蝶邨", "TIN SHUI 1 ESTATE": "天瑞(一)邨", "TIN SHUI 2 ESTATE": "天瑞(二)邨", "TIN YIU 1 ESTATE": "天耀(一)邨", "TIN YIU 2 ESTATE": "天耀(二)邨" };
  var REGIONS = ["all", "TY", "TNS"];
  var REGION_LOOKUP = null;

  function regionKey(s) {
    return String(s || "").toLowerCase().replace(/[\s'’()（）.\-_,，、]/g, "");
  }

  function regionLookup() {
    if (REGION_LOOKUP) return REGION_LOOKUP;
    REGION_LOOKUP = {};
    function add(key, region) {
      var k = regionKey(key);
      if (k && !REGION_LOOKUP[k]) REGION_LOOKUP[k] = region;
    }
    [["TY", REGION_TY], ["TNS", REGION_TNS]].forEach(function (pair) {
      pair[1].forEach(function (name) {
        add(name, pair[0]);
        var meta = estateMeta(name);
        if (meta.english) add(meta.english, pair[0]);
        (meta.aliases || []).forEach(function (al) { add(al, pair[0]); });
      });
    });
    Object.keys(REGION_SPELLINGS).forEach(function (sp) {
      var target = REGION_SPELLINGS[sp];
      var reg = REGION_TY.indexOf(target) !== -1 ? "TY" : (REGION_TNS.indexOf(target) !== -1 ? "TNS" : "");
      if (reg) add(sp, reg);
    });
    return REGION_LOOKUP;
  }

  /* 回傳 "TY"、"TNS" 或 ""（空白、未分區、名單以外）。 */
  function regionOfEstate(name) {
    var q = norm(name);
    if (!q) return "";
    var look = regionLookup();
    var k = regionKey(q);
    if (look[k]) return look[k];
    var res = resolveImportedEstate(q);
    if (res && res.matched && res.name) {
      var k2 = regionKey(res.name);
      if (look[k2]) return look[k2];
    }
    return "";
  }

  function normalizeRegion(v) {
    return REGIONS.indexOf(v) === -1 ? "all" : v;
  }

  function regionAllows(row) {
    var reg = state.region || "all";
    if (reg === "all") return true;
    return regionOfEstate(row.estate) === reg;
  }

  function paintRegionFilter() {
    var box = $("regionFilter");
    if (!box) return;
    var reg = state.region || "all";
    box.querySelectorAll("button[data-region]").forEach(function (b) {
      var on = b.getAttribute("data-region") === reg;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var st = $("regionStatus");
    if (st) {
      if (reg === "all") { st.textContent = ""; return; }
      var n = 0;
      state.rows.forEach(function (r) { if (isFilled(r) && regionAllows(r)) n += 1; });
      st.textContent = "只顯示 " + reg + "：" + n + " 項";
    }
  }

  function setRegion(v) {
    var next = normalizeRegion(v);
    if (next === (state.region || "all")) return;
    hideKeypad();
    hideSpeciesSuggest();
    flushSaves();
    state.region = next;
    state.page = 0;
    var p = loadPrefs();
    p.region = next;
    savePrefs(p);
    render();
  }

  function filteredIndexes() {
    var q = norm(state.query).toLowerCase();
    var idxs = [];
    for (var i = 0; i < state.rows.length; i++) {
      var r = state.rows[i];
      if (!regionAllows(r)) continue;
      if (!q) { idxs.push(i); continue; }
      if (!isFilled(r) && !norm(r.estate) && !norm(r.date) && !norm(r.species) && !norm(r.remarks)) continue;
      var meta = { name: r.estate, english: englishOf(r.estate) };
      var blob = [r.date, r.treeNo, r.species, speciesSciOf(r.species), r.defect, r.recommendation, r.remarks].join(" ").toLowerCase();
      var nq = normSpeciesSearch(state.query);
      var hay = normSpeciesSearch(blob);
      if (blob.indexOf(q) !== -1 || (nq && hay.indexOf(nq) !== -1) || estateMatchesQuery(meta, state.query)) idxs.push(i);
    }
    return idxs;
  }

  function isViewLimited() { return !!norm(state.query) || (state.region || "all") !== "all"; }

  /* ---- 排序（只影響顯示次序，唔改 seq／原本次序） ---- */
  var SORT_KEYS = ["date", "estate", "treeNo", "species"];
  var SORT_LABELS = { date: "日期", estate: "屋邨", treeNo: "號碼", species: "樹種" };

  function naturalCompare(a, b) {
    var ax = String(a || "").toUpperCase().match(/\d+|\D+/g) || [];
    var bx = String(b || "").toUpperCase().match(/\d+|\D+/g) || [];
    var n = Math.min(ax.length, bx.length);
    for (var i = 0; i < n; i++) {
      var x = ax[i], y = bx[i];
      var xd = /^\d/.test(x), yd = /^\d/.test(y);
      if (xd && yd) {
        var dx = parseInt(x, 10), dy = parseInt(y, 10);
        if (dx !== dy) return dx < dy ? -1 : 1;
      } else if (x !== y) {
        return x < y ? -1 : 1;
      }
    }
    return ax.length === bx.length ? 0 : (ax.length < bx.length ? -1 : 1);
  }

  function zhCompare(a, b) {
    try { return String(a).localeCompare(String(b), "zh-HK"); } catch (e) { return a < b ? -1 : (a > b ? 1 : 0); }
  }

  /* 號碼：先按代碼，再按 T／AT／TG，再按數字（自然排序）。冇代碼嘅排喺有代碼之後。 */
  function compareTreeNo(a, b) {
    var pa = splitTreeNo(a), pb = splitTreeNo(b);
    if (pa.code !== pb.code) {
      if (!pa.code) return 1;
      if (!pb.code) return -1;
      return pa.code < pb.code ? -1 : 1;
    }
    var order = { T: 0, AT: 1, TG: 2 };
    var ka = pa.kind ? order[pa.kind] : 3, kb = pb.kind ? order[pb.kind] : 3;
    if (ka !== kb) return ka < kb ? -1 : 1;
    var ra = pa.kind || pa.code ? pa.rest : pa.raw;
    var rb = pb.kind || pb.code ? pb.rest : pb.raw;
    return naturalCompare(ra, rb);
  }

  function compareRowsBy(key, a, b) {
    if (key === "date") return (a.date || "") < (b.date || "") ? -1 : ((a.date || "") > (b.date || "") ? 1 : 0);
    if (key === "estate") return zhCompare(norm(a.estate), norm(b.estate));
    if (key === "species") return zhCompare(norm(a.species), norm(b.species));
    if (key === "treeNo") return compareTreeNo(a.treeNo, b.treeNo);
    return 0;
  }

  function sortValueBlank(key, r) {
    if (key === "date") return !norm(r.date);
    if (key === "estate") return !norm(r.estate);
    if (key === "species") return !norm(r.species);
    if (key === "treeNo") return !norm(r.treeNo);
    return false;
  }

  function viewIndexes() {
    var idxs = filteredIndexes();
    var key = state.sortKey;
    if (!key || SORT_KEYS.indexOf(key) === -1) return idxs;
    var filled = [], rest = [];
    idxs.forEach(function (i) {
      if (isFilled(state.rows[i])) filled.push(i); else rest.push(i);
    });
    var dir = state.sortDir === "desc" ? -1 : 1;
    filled.sort(function (ia, ib) {
      var a = state.rows[ia], b = state.rows[ib];
      var ba = sortValueBlank(key, a), bb = sortValueBlank(key, b);
      if (ba !== bb) return ba ? 1 : -1; /* 空白永遠排後面 */
      var c = ba ? 0 : compareRowsBy(key, a, b);
      if (c !== 0) return c * dir;
      return (a.seq || 0) - (b.seq || 0) || ia - ib;
    });
    return filled.concat(rest);
  }

  function saveSortPref() {
    var p = loadPrefs();
    p.sortKey = state.sortKey || "";
    p.sortDir = state.sortDir || "asc";
    savePrefs(p);
  }

  function cycleSort(key) {
    if (SORT_KEYS.indexOf(key) === -1) return;
    hideKeypad();
    hideSpeciesSuggest();
    if (state.sortKey !== key) { state.sortKey = key; state.sortDir = "asc"; }
    else if (state.sortDir === "asc") { state.sortDir = "desc"; }
    else { state.sortKey = ""; state.sortDir = "asc"; }
    state.page = 0;
    saveSortPref();
    render();
  }

  function resetSort() {
    state.sortKey = "";
    state.sortDir = "asc";
    state.page = 0;
    saveSortPref();
    render();
  }

  function paintSortHeaders() {
    var ths = document.querySelectorAll("table.sheet thead th[data-sort]");
    for (var i = 0; i < ths.length; i++) {
      var th = ths[i];
      var key = th.getAttribute("data-sort");
      var active = state.sortKey === key;
      th.classList.toggle("sorted", active);
      th.setAttribute("aria-sort", active ? (state.sortDir === "desc" ? "descending" : "ascending") : "none");
      var ind = th.querySelector(".sort-ind");
      if (ind) ind.textContent = active ? (state.sortDir === "desc" ? "▼" : "▲") : "↕";
    }
    var bar = $("sortBar");
    if (bar) {
      var on = !!state.sortKey;
      bar.hidden = !on;
      var lab = $("sortLabel");
      if (lab && on) lab.textContent = "排序：" + SORT_LABELS[state.sortKey] + (state.sortDir === "desc" ? "（大 → 細）" : "（細 → 大）");
    }
  }

  function pageCount() {
    return Math.max(1, Math.ceil(viewIndexes().length / PAGE_SIZE));
  }

  function filledCount() {
    var n = 0;
    state.rows.forEach(function (r) { if (isFilled(r)) n += 1; });
    return n;
  }

  function rowById(id) {
    for (var i = 0; i < state.rows.length; i++) if (state.rows[i].id === id) return state.rows[i];
    return null;
  }

  function scheduleSave(row) {
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(function () { persistRow(row); }, 280);
  }

  async function persistRow(row) {
    if (!isFilled(row)) {
      if (row.persisted) {
        await deleteRecord(row.id);
        row.persisted = false;
        row.createdAt = "";
        row.updatedAt = "";
        updateCount();
      }
      return;
    }
    var rec = toPersistable(row);
    await putRecord(rec);
    row.persisted = true;
    row.createdAt = rec.createdAt;
    row.updatedAt = rec.updatedAt;
    updateCount();
  }

  async function persistRowNow(row) {
    clearTimeout(state.saveTimer);
    await persistRow(row);
  }

  async function flushSaves() {
    clearTimeout(state.saveTimer);
    var rows = state.rows.slice();
    for (var i = 0; i < rows.length; i++) {
      if (isFilled(rows[i]) || rows[i].persisted) await persistRow(rows[i]);
    }
  }

  function updateCount() {
    $("countBadge").textContent = "已記錄 " + filledCount() + " 項";
  }

  function render() {
    hideSpeciesSuggest();
    if (state.page > pageCount() - 1) state.page = pageCount() - 1;
    if (state.page < 0) state.page = 0;
    $("pageLabel").textContent = "第 " + (state.page + 1) + " / " + pageCount() + " 頁";
    $("btnPrev").disabled = state.page <= 0;
    $("btnNext").disabled = isViewLimited() && state.page >= pageCount() - 1;
    updateCount();
    paintRegionFilter();

    paintSortHeaders();
    var indexes = viewIndexes();
    var start = state.page * PAGE_SIZE;
    var slice = indexes.slice(start, start + PAGE_SIZE);
    var tbody = $("tbody");
    tbody.textContent = "";
    for (var i = 0; i < PAGE_SIZE; i++) {
      if (i < slice.length) tbody.appendChild(renderRow(state.rows[slice[i]], start + i + 1));
    }
  }

  function renderRow(row, number) {
    var tr = document.createElement("tr");
    tr.dataset.id = row.id;
    if (isFilled(row)) tr.classList.add("filled");

    var tdNum = document.createElement("td");
    tdNum.className = "num";
    tdNum.textContent = String(number);
    tr.appendChild(tdNum);

    var tdDate = document.createElement("td");
    tdDate.className = "date-col";
    var date = document.createElement("input");
    date.type = "date";
    date.value = row.date || "";
    date.setAttribute("aria-label", "日期");
    date.addEventListener("focus", function () { hideKeypad(); setActive(tr); });
    date.addEventListener("change", function () {
      row.date = date.value;
      scheduleSave(row);
      maybeWarnDup(row);
    });
    tdDate.appendChild(date);
    tr.appendChild(tdDate);

    var tdEst = document.createElement("td");
    var estBtn = document.createElement("button");
    estBtn.type = "button";
    estBtn.className = "cell";
    estBtn.setAttribute("aria-label", "屋邨");
    var estNames = document.createElement("span");
    estNames.className = "names";
    var estVal = document.createElement("span");
    estVal.className = "val" + (row.estate ? "" : " placeholder");
    estVal.textContent = row.estate || "揀選屋邨";
    estNames.appendChild(estVal);
    if (row.estate && englishOf(row.estate)) {
      var estEn = document.createElement("span");
      estEn.className = "en";
      estEn.textContent = englishOf(row.estate);
      estNames.appendChild(estEn);
    }
    estBtn.appendChild(estNames);
    estBtn.addEventListener("click", function () {
      hideKeypad();
      setActive(tr);
      openEstatePicker(row.id);
    });
    tdEst.appendChild(estBtn);
    tr.appendChild(tdEst);

    var tdTree = document.createElement("td");
    tdTree.className = "tree-col";
    var tree = document.createElement("input");
    tree.type = "text";
    tree.inputMode = "none";
    tree.autocomplete = "off";
    tree.spellcheck = false;
    tree.setAttribute("aria-label", "號碼");
    tree.value = row.treeNo || "";
    tree.addEventListener("focus", function () {
      setActive(tr);
      openNumpad(row.id);
    });
    tree.addEventListener("input", function () {
      row.treeNo = tree.value;
      scheduleSave(row);
    });
    tree.addEventListener("blur", function () {
      if (estateCodeOf(row.estate) && norm(row.treeNo)) {
        var fixed = withEstateCode(row.treeNo, row.estate);
        if (fixed !== row.treeNo) {
          row.treeNo = fixed;
          tree.value = fixed;
          scheduleSave(row);
        }
      }
      maybeWarnDup(row);
    });
    tree.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        ev.stopPropagation();
        finishNumpadOnRow();
      }
    });
    tdTree.appendChild(tree);
    tr.appendChild(tdTree);

    var tdSp = document.createElement("td");
    tdSp.className = "species-cell";
    var spWrap = document.createElement("div");
    spWrap.className = "species-edit";
    var spInput = document.createElement("input");
    spInput.type = "text";
    spInput.inputMode = "text";
    spInput.autocomplete = "off";
    spInput.autocorrect = "off";
    spInput.spellcheck = false;
    spInput.lang = "zh-HK";
    spInput.setAttribute("aria-label", "樹種");
    spInput.setAttribute("enterkeyhint", "done");
    spInput.placeholder = "可選手寫或輸入";
    spInput.value = row.species || "";
    spInput.addEventListener("focus", function () {
      hideKeypad();
      setActive(tr);
      showSpeciesSuggest(spInput, row);
    });
    spInput.addEventListener("input", function () {
      row.species = spInput.value;
      scheduleSave(row);
      showSpeciesSuggest(spInput, row);
    });
    spInput.addEventListener("blur", function () {
      setTimeout(function () {
        if (speciesSuggestHasFocus()) return;
        commitSpeciesInput(row, spInput);
        hideSpeciesSuggest();
      }, 180);
    });
    spInput.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        commitSpeciesInput(row, spInput);
        hideSpeciesSuggest();
        spInput.blur();
      } else if (ev.key === "Escape") {
        hideSpeciesSuggest();
      }
    });
    var spListBtn = document.createElement("button");
    spListBtn.type = "button";
    spListBtn.className = "species-list-btn";
    spListBtn.setAttribute("aria-label", "從清單揀樹種");
    spListBtn.textContent = "清單";
    function openListPicker(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      hideSpeciesSuggest();
      hideKeypad();
      setActive(tr);
      openSpeciesPicker(row.id);
    }
    spListBtn.addEventListener("pointerdown", openListPicker);
    spListBtn.addEventListener("click", openListPicker);
    spWrap.appendChild(spInput);
    spWrap.appendChild(spListBtn);
    tdSp.appendChild(spWrap);
    tr.appendChild(tdSp);

    var tdDef = document.createElement("td");
    tdDef.className = "def-cell";
    tdDef.appendChild(valueCell(row.defect, "Defect", function () {
      hideKeypad();
      setActive(tr);
      openDefectPicker(row.id);
    }));
    tr.appendChild(tdDef);

    var tdRec = document.createElement("td");
    tdRec.className = "rec-cell";
    tdRec.appendChild(valueCell(row.recommendation, "Recommendation", function () {
      hideKeypad();
      setActive(tr);
      openRecPicker(row.id);
    }));
    tr.appendChild(tdRec);

    var tdRem = document.createElement("td");
    tdRem.className = "remarks-cell";
    var rem = document.createElement("input");
    rem.type = "text";
    rem.inputMode = "text";
    rem.autocomplete = "off";
    rem.spellcheck = false;
    rem.lang = "zh-HK";
    rem.setAttribute("aria-label", "Remarks");
    rem.setAttribute("enterkeyhint", "done");
    rem.placeholder = "Remarks";
    rem.value = row.remarks || "";
    rem.addEventListener("focus", function () {
      hideKeypad();
      setActive(tr);
    });
    rem.addEventListener("input", function () {
      row.remarks = rem.value;
      scheduleSave(row);
    });
    rem.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        rem.blur();
      }
    });
    tdRem.appendChild(rem);
    tr.appendChild(tdRem);

    var tdAct = document.createElement("td");
    tdAct.className = "act";
    var del = document.createElement("button");
    del.type = "button";
    del.className = "danger";
    del.setAttribute("aria-label", "刪除呢行");
    del.textContent = "×";
    del.addEventListener("click", function () { askClearRow(row); });
    tdAct.appendChild(del);
    tr.appendChild(tdAct);

    return tr;
  }

  function valueCell(text, label, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "cell";
    b.setAttribute("aria-label", label);
    var span = document.createElement("span");
    span.className = "val" + (norm(text) ? "" : " placeholder");
    span.textContent = norm(text) || "選";
    b.appendChild(span);
    b.addEventListener("click", function (ev) {
      if (blockSyntheticCellClick) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      onClick();
    });
    return b;
  }

  function setActive(tr) {
    var rows = $("tbody").querySelectorAll("tr");
    for (var i = 0; i < rows.length; i++) rows[i].classList.toggle("active", rows[i] === tr);
  }

  function findDuplicate(row) {
    if (!norm(row.estate) || !row.date || !norm(row.treeNo)) return null;
    var key = normTree(row.treeNo);
    for (var i = 0; i < state.rows.length; i++) {
      var r = state.rows[i];
      if (r.id === row.id) continue;
      if (!isFilled(r)) continue;
      if (r.estate === row.estate && r.date === row.date && normTree(r.treeNo) === key) return r;
    }
    return null;
  }

  var dupLock = false;
  async function maybeWarnDup(row) {
    if (dupLock) return;
    var other = findDuplicate(row);
    if (!other) return;
    dupLock = true;
    $("dupMsg").textContent = row.date + "　" + row.estate + "　" + row.treeNo + " 已有另一行記錄。";
    openDlg($("dupDlg"));
  }

  function goPage(delta) {
    hideKeypad();
    hideSpeciesSuggest();
    flushSaves();
    var pages = pageCount();
    if (delta > 0 && state.page >= pages - 1) {
      if (isViewLimited()) return;
      var base = maxSeq();
      for (var i = 0; i < PAGE_SIZE; i++) {
        var r = emptyRow(base + i + 1);
        state.rows.push(r);
      }
      state.page += 1;
      render();
      var first = document.querySelector("#tbody tr input[aria-label='號碼']");
      if (first) first.focus();
      return;
    }
    state.page = Math.max(0, Math.min(pages - 1, state.page + delta));
    render();
  }

  /* v14：只跳到目前列表已有的最後一頁，不會新增空白行。 */
  function goLastPage() {
    hideKeypad();
    hideSpeciesSuggest();
    var last = pageCount() - 1;
    if (state.page === last) return;
    flushSaves();
    state.page = last;
    render();
    window.scrollTo(0, 0);
  }

  /* ---- Estate picker ---- */
  /* v11：「上一個屋邨」只係揀選視窗入面嘅快捷鍵，撳咗先會填入目前呢行。 */
  var recentEstateMemory = "";
  var recentEstateUnsaved = false;
  var estateFocusTimer = 0;

  function getRecentEstate() {
    if (recentEstateUnsaved) return recentEstateMemory;
    var v = loadPrefs().recentEstateShortcut;
    return typeof v === "string" ? v : "";
  }

  function chooseEstate(current, name) {
    if (current) {
      recentEstateMemory = name;
      try {
        var p = loadPrefs();
        p.recentEstateShortcut = name;
        localStorage.setItem(PREFS_KEY, JSON.stringify(p));
        recentEstateUnsaved = false;
      } catch (e) {
        recentEstateUnsaved = true;
      }
      setRowEstate(current, name);
    }
    closeDlg($("estateDlg"));
  }

  function renderRecentEstate() {
    var box = $("estateRecent");
    var btn = $("estateRecentBtn");
    var name = getRecentEstate();
    box.hidden = !name;
    btn.textContent = "";
    btn.className = "";
    btn.removeAttribute("aria-pressed");
    if (!name) return;
    var e = estateMeta(name);
    var current = rowById(state.estateTargetId);
    var selected = !!(current && current.estate === name);

    var names = document.createElement("span");
    names.className = "estate-recent-names";
    var top = document.createElement("span");
    top.className = "estate-recent-top";
    var label = document.createElement("span");
    label.className = "estate-recent-label";
    label.textContent = "上一個屋邨";
    top.appendChild(label);
    var zh = document.createElement("span");
    zh.className = "estate-recent-name";
    zh.textContent = e.name || name;
    top.appendChild(zh);
    names.appendChild(top);
    var detail = (e.english || "") + (e.code ? (e.english ? " · " : "") + e.code : "");
    if (!e.english && !e.code) detail = "名單以外";
    if (detail) {
      var en = document.createElement("span");
      en.className = "estate-recent-en";
      en.textContent = detail;
      names.appendChild(en);
    }
    btn.appendChild(names);
    var action = document.createElement("span");
    action.className = "estate-recent-action";
    action.textContent = selected ? "✓ 目前已選" : "使用";
    btn.appendChild(action);
    if (selected) btn.className = "on";
    btn.setAttribute("aria-pressed", selected ? "true" : "false");
  }

  function isTouchScreen() {
    try {
      return !!((window.matchMedia && window.matchMedia("(any-pointer: coarse)").matches) ||
        (navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) ||
        (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)));
    } catch (e) { return false; }
  }

  function openEstatePicker(rowId) {
    state.estateTargetId = rowId;
    $("estateSearch").value = "";
    renderEstateList();
    openDlg($("estateDlg"));
    $("estateDlg").scrollTop = 0;
    clearTimeout(estateFocusTimer);
    estateFocusTimer = setTimeout(function () {
      if (!$("estateDlg").open) return;
      /* 有快捷鍵時，觸控裝置唔自動彈出鍵盤，方便直接撳「上一個屋邨」。 */
      if (getRecentEstate() && isTouchScreen()) return;
      try { $("estateSearch").focus({ preventScroll: true }); }
      catch (e) { $("estateSearch").focus(); }
    }, 50);
  }

  function setRowEstate(row, name) {
    row.estate = name || "";
    /* 揀或改屋邨：號碼跟新屋邨代碼。空白 → {CODE}-T；T12 → {CODE}-T12；舊代碼換成新代碼。 */
    if (estateCodeOf(row.estate)) {
      var next = withEstateCode(row.treeNo, row.estate);
      if (next !== normTree(row.treeNo) || next !== row.treeNo) row.treeNo = next;
    }
    scheduleSave(row);
    render();
  }

  function renderEstateList() {
    var typedQ = $("estateSearch").value;
    var list = $("estateList");
    list.textContent = "";
    var n = 0;
    var current = rowById(state.estateTargetId);
    renderRecentEstate();
    ESTATES.forEach(function (e) {
      if (typedQ && !estateMatchesQuery(e, typedQ)) return;
      n += 1;
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      if (current && current.estate === e.name) b.className = "on";
      var names = document.createElement("span");
      names.className = "names";
      var zh = document.createElement("span");
      zh.className = "zh";
      zh.textContent = e.name;
      names.appendChild(zh);
      if (e.english || e.code) {
        var en = document.createElement("span");
        en.className = "en";
        en.textContent = (e.english || "") + (e.code ? (e.english ? " · " : "") + e.code : "");
        names.appendChild(en);
      }
      b.appendChild(names);
      b.addEventListener("click", function () {
        chooseEstate(current, e.name);
      });
      li.appendChild(b);
      list.appendChild(li);
    });
    var typed = norm($("estateSearch").value);
    if (typed && n === 0) {
      var li2 = document.createElement("li");
      var b2 = document.createElement("button");
      b2.type = "button";
      b2.textContent = "使用「" + typed + "」（名單以外）";
      b2.addEventListener("click", function () {
        chooseEstate(current, typed);
      });
      li2.appendChild(b2);
      list.appendChild(li2);
    }
    $("estatePickCount").textContent = n + " / " + ESTATES.length + " 個屋邨";
  }

  /* ---- Species in-cell input + suggestions (Scribble-friendly) ---- */
  var speciesSuggestHideTimer = 0;

  function speciesSuggestPop() {
    var el = $("speciesSuggestPop");
    if (el) return el;
    el = document.createElement("div");
    el.id = "speciesSuggestPop";
    el.hidden = true;
    el.setAttribute("role", "listbox");
    el.setAttribute("aria-label", "樹種建議");
    document.body.appendChild(el);
    return el;
  }

  function speciesSuggestHasFocus() {
    var ae = document.activeElement;
    if (!ae) return false;
    if (ae.closest && ae.closest("#speciesSuggestPop")) return true;
    if (ae.getAttribute && ae.getAttribute("aria-label") === "樹種") return true;
    return false;
  }

  function positionSpeciesSuggest(input) {
    var pop = speciesSuggestPop();
    var r = input.getBoundingClientRect();
    var vw = window.innerWidth || 360;
    var vh = window.innerHeight || 640;
    var width = Math.min(Math.max(r.width + 44, 220), vw - 16);
    var left = Math.min(Math.max(8, r.left), vw - width - 8);
    var spaceBelow = vh - r.bottom - 8;
    var spaceAbove = r.top - 8;
    var maxH = Math.min(280, Math.max(spaceBelow, spaceAbove, 120));
    pop.style.width = width + "px";
    pop.style.maxHeight = maxH + "px";
    pop.style.left = left + "px";
    if (spaceBelow >= 140 || spaceBelow >= spaceAbove) {
      pop.style.top = (r.bottom + 4) + "px";
      pop.style.bottom = "auto";
    } else {
      pop.style.top = "auto";
      pop.style.bottom = (vh - r.top + 4) + "px";
    }
  }

  function showSpeciesSuggest(input, row) {
    var pop = speciesSuggestPop();
    if (speciesSuggestHideTimer) { clearTimeout(speciesSuggestHideTimer); speciesSuggestHideTimer = 0; }
    var typed = input.value;
    var matches = matchSpecies(typed);
    pop.textContent = "";
    var q = norm(typed);
    if (!q) {
      var hint = document.createElement("div");
      hint.className = "species-empty";
      hint.textContent = "可用 Apple Pencil 手寫，或輸入中文／學名。撳「清單」可瀏覽全部樹種。";
      pop.appendChild(hint);
    } else {
      matches.slice(0, 30).forEach(function (sp) {
        var b = document.createElement("button");
        b.type = "button";
        var primary = (sp.zh && sp.zh[0]) || sp.sci;
        if (row && row.species && (row.species === primary || findSpecies(row.species) === sp)) b.className = "on";
        var zh = document.createElement("span");
        zh.className = "zh";
        zh.textContent = zhLine(sp);
        var sci = document.createElement("span");
        sci.className = "sci";
        sci.textContent = sp.sci;
        b.appendChild(zh);
        b.appendChild(sci);
        b.addEventListener("pointerdown", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
        });
        b.addEventListener("click", function (ev) {
          ev.preventDefault();
          input.value = primary;
          commitSpeciesInput(row, input);
          hideSpeciesSuggest();
        });
        pop.appendChild(b);
      });
      var exact = findSpecies(q);
      if (!exact) {
        var custom = document.createElement("button");
        custom.type = "button";
        custom.textContent = "使用「" + q + "」（名單以外）";
        custom.addEventListener("pointerdown", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
        });
        custom.addEventListener("click", function (ev) {
          ev.preventDefault();
          input.value = q;
          commitSpeciesInput(row, input);
          hideSpeciesSuggest();
        });
        pop.appendChild(custom);
      }
      if (!matches.length && exact) {
        /* exact match already in list */
      } else if (!matches.length && !exact) {
        /* custom button already added */
      }
    }
    pop.hidden = false;
    positionSpeciesSuggest(input);
  }

  function hideSpeciesSuggest() {
    var pop = $("speciesSuggestPop");
    if (pop) {
      pop.hidden = true;
      pop.textContent = "";
    }
  }

  function commitSpeciesInput(row, input) {
    if (!row || !input) return;
    var resolved = resolveSpeciesStored(input.value);
    row.species = resolved;
    input.value = resolved;
    persistRowNow(row);
  }

  /* ---- Species picker ---- */
  function openSpeciesPicker(rowId) {
    state.speciesTargetId = rowId;
    var row = rowById(rowId);
    $("speciesSearch").value = row && row.species ? row.species : "";
    renderSpeciesList();
    openDlg($("speciesDlg"));
    setTimeout(function () {
      try { $("speciesSearch").focus(); } catch (e) {}
    }, 50);
  }

  function applySpeciesToRow(value) {
    var row = rowById(state.speciesTargetId);
    if (!row) return;
    row.species = resolveSpeciesStored(value);
    persistRowNow(row);
    render();
  }

  function renderSpeciesList() {
    var typed = $("speciesSearch").value;
    var list = $("speciesList");
    list.textContent = "";
    var matches = matchSpecies(typed);
    var n = 0;
    var current = rowById(state.speciesTargetId);
    var currentStored = current ? current.species : "";
    matches.forEach(function (sp) {
      n += 1;
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      var primary = (sp.zh && sp.zh[0]) || sp.sci;
      if (currentStored && (currentStored === primary || findSpecies(currentStored) === sp)) b.className = "on";
      var names = document.createElement("span");
      names.className = "names";
      var zh = document.createElement("span");
      zh.className = "zh";
      zh.textContent = zhLine(sp);
      names.appendChild(zh);
      var sci = document.createElement("span");
      sci.className = "en";
      sci.textContent = sp.sci;
      names.appendChild(sci);
      b.appendChild(names);
      b.addEventListener("click", function () {
        applySpeciesToRow(primary);
        closeDlg($("speciesDlg"));
      });
      li.appendChild(b);
      list.appendChild(li);
    });
    var q = norm(typed);
    var exact = q ? findSpecies(q) : null;
    if (q && !exact) {
      var li2 = document.createElement("li");
      var b2 = document.createElement("button");
      b2.type = "button";
      b2.textContent = "使用「" + q + "」（名單以外）";
      b2.addEventListener("click", function () {
        applySpeciesToRow(q);
        closeDlg($("speciesDlg"));
      });
      li2.appendChild(b2);
      list.appendChild(li2);
    }
    var total = typeof SPECIES !== "undefined" ? SPECIES.length : 0;
    $("speciesPickCount").textContent = (q ? n + " 個配對 · " : "") + total + " 個樹種";
  }

  /* ---- Defect picker ---- */
  function openDefectPicker(rowId) {
    state.defectTargetId = rowId;
    $("defectSearch").value = "";
    renderDefectPicker();
    openDlg($("defectDlg"));
  }

  function currentDefects() {
    var row = rowById(state.defectTargetId);
    return parseList(row ? row.defect : "");
  }

  function setCurrentDefects(arr) {
    var row = rowById(state.defectTargetId);
    if (!row) return;
    row.defect = joinList(arr);
    scheduleSave(row);
    renderDefectPicker();
    var btn = document.querySelector('tr[data-id="' + row.id + '"] td.def-cell button .val');
    if (btn) {
      btn.textContent = row.defect || "選";
      btn.classList.toggle("placeholder", !row.defect);
    }
  }

  function renderDefectPicker() {
    var selected = currentDefects();
    var box = $("defectShortcuts");
    box.textContent = "";
    DEFECT_SHORTCUTS.forEach(function (name) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = name;
      if (listHas(selected, name)) b.className = "on";
      b.addEventListener("click", function () {
        setCurrentDefects(toggleList(currentDefects(), name, name));
      });
      box.appendChild(b);
    });

    var q = norm($("defectSearch").value);
    var ql = q.toLowerCase();
    var list = $("defectChoices");
    list.textContent = "";
    var n = 0;
    DEFECTS.forEach(function (name) {
      if (ql && name.toLowerCase().indexOf(ql) === -1) return;
      n += 1;
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = name;
      if (listHas(selected, name)) b.className = "on";
      b.addEventListener("click", function () {
        setCurrentDefects(toggleList(currentDefects(), name, name));
      });
      li.appendChild(b);
      list.appendChild(li);
    });
    if (!n && q) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = "加入自訂「" + q + "」";
      b.addEventListener("click", function () {
        setCurrentDefects(toggleList(currentDefects(), q, q));
        $("defectSearch").value = "";
        renderDefectPicker();
      });
      li.appendChild(b);
      list.appendChild(li);
    }
  }

  /* ---- Recommendation picker (multi-select checkboxes) ---- */
  function openRecPicker(rowId) {
    state.recTargetId = rowId;
    renderRecPicker();
    openDlg($("recDlg"));
  }

  function renderRecPicker() {
    var row = rowById(state.recTargetId);
    var selected = parseList(row ? row.recommendation : "");
    var box = $("recChoices");
    box.textContent = "";
    RECOMMENDATIONS.forEach(function (d) {
      var on = listHas(selected, d);
      var b = document.createElement("button");
      b.type = "button";
      b.className = on ? "on" : "";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      var mark = document.createElement("span");
      mark.className = "rec-box";
      mark.setAttribute("aria-hidden", "true");
      var lab = document.createElement("span");
      lab.textContent = d;
      b.appendChild(mark);
      b.appendChild(lab);
      b.addEventListener("click", function () {
        if (!row) return;
        row.recommendation = joinList(toggleList(parseList(row.recommendation), d, d));
        scheduleSave(row);
        renderRecPicker();
        var cell = document.querySelector('tr[data-id="' + row.id + '"] td.rec-cell button .val');
        if (cell) {
          cell.textContent = row.recommendation || "選";
          cell.classList.toggle("placeholder", !row.recommendation);
        }
      });
      box.appendChild(b);
    });
  }

  /* ---- Numpad ---- */
  function openNumpad(rowId) {
    state.numTargetId = rowId;
    $("numpad").hidden = false;
    document.body.classList.add("numpad-open");
    var row = rowById(rowId);
    $("numpadLabel").textContent = "號碼" + (row && row.estate ? " · " + row.estate : "");
    /* 有屋邨代碼而號碼係空白：顯示 {CODE}-T。舊號碼（例如 T12）打開時唔改，開始輸入先跟代碼。 */
    if (row && estateCodeOf(row.estate) && !norm(row.treeNo)) {
      row.treeNo = defaultTreePrefix(row);
      var inp = document.querySelector('tr[data-id="' + row.id + '"] input[aria-label="號碼"]');
      if (inp) inp.value = row.treeNo;
      scheduleSave(row);
    }
    renderNumpadKeys();
    syncPrefixButtons();
  }

  function hideKeypad() {
    state.numTargetId = null;
    document.body.classList.remove("numpad-open");
    $("numpad").hidden = true;
  }

  /* 九宮格喺畫面底部。完成／下一個若喺 pointerdown 就收起鍵盤，
   * 之後嘅 click 可能會打中下面嘅 Defect 格。用呢個開關擋呢下殘留 click；
   * 之後用家自己再撳 Defect 會有新嘅 pointerdown，會取消阻擋。 */
  var blockSyntheticCellClick = false;
  var ghostClickTimer = 0;

  function armGhostClickGuard() {
    blockSyntheticCellClick = true;
    if (ghostClickTimer) clearTimeout(ghostClickTimer);
    ghostClickTimer = setTimeout(function () {
      blockSyntheticCellClick = false;
      ghostClickTimer = 0;
    }, 400);
  }

  function finishNumpadOnRow() {
    var row = rowById(state.numTargetId);
    hideKeypad();
    armGhostClickGuard();
    if (!row) return;
    persistRowNow(row);
    maybeWarnDup(row);
    var tr = document.querySelector('tr[data-id="' + row.id + '"]');
    if (tr) setActive(tr);
  }

  function treeInput() {
    if (!state.numTargetId) return null;
    return document.querySelector('tr[data-id="' + state.numTargetId + '"] input[aria-label="號碼"]');
  }

  function treePrefix(v) {
    var m = /^(AT|TG|T)/i.exec(String(v || ""));
    return m ? m[1].toUpperCase() : "";
  }

  /* 號碼開頭要保留嘅前綴（包括屋邨代碼）。 */
  function protectedPrefix(v, row) {
    var s = normTree(v);
    var p = splitTreeNo(s);
    if (p.code) {
      var full = p.code + "-" + p.kind;
      return s.indexOf(full) === 0 ? full : p.code + "-";
    }
    if (row && estateCodeOf(row.estate) && p.kind) return p.kind;
    return treePrefix(s);
  }

  /* 編輯號碼時，如該行有屋邨代碼，將舊式 T／AT／TG 號碼加上代碼。 */
  function normalizeEditedTreeNo(row, v) {
    if (!row || !estateCodeOf(row.estate)) return v;
    return withEstateCode(v, row.estate);
  }

  function refreshTreeCell(row) {
    var inp = document.querySelector('tr[data-id="' + row.id + '"] input[aria-label="號碼"]');
    if (inp && inp.value !== (row.treeNo || "")) inp.value = row.treeNo || "";
  }

  function applyTreeValue(v) {
    var input = treeInput();
    var row = rowById(state.numTargetId);
    if (!input || !row) return;
    input.value = v;
    row.treeNo = v;
    scheduleSave(row);
    syncPrefixButtons();
  }

  function renderNumpadKeys() {
    var grid = $("numpadGrid");
    grid.textContent = "";
    ["1","2","3","4","5","6","7","8","9","清空","0","⌫"].forEach(function (k) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = k;
      if (k === "清空" || k === "⌫") b.className = "fn";
      b.addEventListener("pointerdown", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        numpadPress(k);
      });
      grid.appendChild(b);
    });
  }

  function numpadPress(key) {
    var input = treeInput();
    var row = rowById(state.numTargetId);
    if (!input || !row) return;
    var code = estateCodeOf(row.estate);
    var v = String(input.value || "");
    if (key === "⌫") {
      if (code) {
        v = normalizeEditedTreeNo(row, v);
        var keep = protectedPrefix(v, row);
        if (!v || (keep && v === keep)) v = keep || "";
        else {
          v = v.slice(0, -1);
          if (keep && v.length < keep.length) v = keep;
        }
      } else {
        var p = treePrefix(v);
        v = (p && v === p) ? "" : v.slice(0, -1);
      }
    } else if (key === "清空") {
      if (code) {
        v = code + "-T";
      } else {
        v = treePrefix(v);
      }
    } else {
      if (code && !norm(v)) v = defaultTreePrefix(row);
      v = v + key;
      v = normalizeEditedTreeNo(row, v);
    }
    applyTreeValue(v);
  }

  function applyPrefix(prefix) {
    var input = treeInput();
    var row = rowById(state.numTargetId);
    if (!input) return;
    var code = row ? estateCodeOf(row.estate) : "";
    var v = String(input.value || "");
    var parts = splitTreeNo(v);
    var rest = parts.kind ? parts.rest : (parts.code ? parts.rest : normTree(v));
    if (code) applyTreeValue(code + "-" + prefix + rest);
    else applyTreeValue(prefix + rest.replace(/^(AT|TG|T)/i, ""));
  }

  function syncPrefixButtons() {
    var input = treeInput();
    var row = rowById(state.numTargetId);
    var code = row ? estateCodeOf(row.estate) : "";
    var cur = "";
    if (input) {
      var parts = splitTreeNo(input.value);
      cur = parts.kind || "";
    }
    var btns = $("numpadPrefixes").querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var kind = btns[i].getAttribute("data-prefix");
      btns[i].textContent = code ? code + "-" + kind : kind;
      btns[i].classList.toggle("on", kind === cur);
    }
  }

  function numpadAdvance() {
    var row = rowById(state.numTargetId);
    if (row) {
      persistRowNow(row);
      maybeWarnDup(row);
    }
    var input = treeInput();
    var tr = input && input.closest("tr");
    var next = tr && tr.nextElementSibling;
    if (next) {
      var nxt = next.querySelector('input[aria-label="號碼"]');
      if (nxt) {
        armGhostClickGuard();
        nxt.focus();
        return;
      }
    }
    if (!isViewLimited() || state.page < pageCount() - 1) {
      armGhostClickGuard();
      goPage(1);
      var first = document.querySelector("#tbody tr input[aria-label='號碼']");
      if (first) first.focus();
      return;
    }
    hideKeypad();
    armGhostClickGuard();
    if (row) {
      var stay = document.querySelector('tr[data-id="' + row.id + '"]');
      if (stay) setActive(stay);
    }
  }

  async function askClearRow(row) {
    hideKeypad();
    if (!isFilled(row) && !norm(row.estate)) {
      row.date = "";
      row.estate = "";
      row.treeNo = "";
      row.species = "";
      row.defect = "";
      row.recommendation = "";
      row.remarks = "";
      render();
      return;
    }
    var ok = await confirmDialog(
      "刪除呢行？",
      "確定清除 " + (row.estate || "（未選屋邨）") + " " + (row.treeNo || "（未有號碼）") + " 呢行？",
      "刪除",
      true
    );
    if (!ok) return;
    if (row.persisted) await deleteRecord(row.id);
    row.date = "";
    row.estate = "";
    row.treeNo = "";
    row.species = "";
    row.defect = "";
    row.recommendation = "";
    row.remarks = "";
    row.createdAt = "";
    row.updatedAt = "";
    row.persisted = false;
    render();
    toast("已刪除呢行");
  }

  function exportXlsx(records, filename) {
    if (typeof XLSX === "undefined") { toast("Excel 元件未能載入"); return; }
    var rows = records.map(function (r) {
      return {
        "日期": r.date,
        "屋邨": r.estate,
        "屋邨英文": englishOf(r.estate),
        "號碼": r.treeNo,
        "樹種": r.species || "",
        "Defect": r.defect,
        "Recommendation": r.recommendation || "",
        "Remarks": r.remarks || "",
        "建立時間": formatDateTimeHK(r.createdAt),
        "更新時間": formatDateTimeHK(r.updatedAt)
      };
    });
    if (!rows.length) {
      rows = [{ "日期": "", "屋邨": "", "屋邨英文": "", "號碼": "", "樹種": "", "Defect": "", "Recommendation": "", "Remarks": "", "建立時間": "", "更新時間": "" }];
    }
    var ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [
      { wch: 12 }, { wch: 16 }, { wch: 22 }, { wch: 12 }, { wch: 16 }, { wch: 40 }, { wch: 36 }, { wch: 16 },
      { wch: 20 }, { wch: 20 }
    ];
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "記錄");
    var out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    downloadBlob(new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), filename);
    toast("已匯出 " + records.length + " 項");
  }

  var pendingImport = null;

  function normHeader(h) {
    return String(h == null ? "" : h)
      .replace(/^\uFEFF/, "")
      .replace(/[（(][^)）]*[)）]/g, " ")
      .replace(/[_.／/]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  var IMPORT_HEADERS = {
    date: ["日期", "date", "dates", "inspection date", "稽核日期"],
    estate: ["屋邨", "estate", "estate name", "housing estate", "estate names"],
    estateEn: ["屋邨英文", "english estate", "estate english", "estate en", "english name"],
    treeNo: ["號碼", "樹號碼", "tree no", "tree no.", "tree number", "treeno", "tree id", "tree_id", "tree no"],
    species: ["樹種", "species", "species name", "scientific name", "中文名", "品種", "種名"],
    defect: ["defect", "defects", "缺陷"],
    recommendation: ["recommendation", "recommendations", "rec", "建議"],
    remarks: ["remarks", "remark", "備註", "備注"]
  };

  function headerIndexMap(headers) {
    var normed = headers.map(normHeader);
    function find(names) {
      var want = names.map(normHeader);
      var i;
      for (i = 0; i < normed.length; i++) if (want.indexOf(normed[i]) !== -1) return i;
      return -1;
    }
    return {
      date: find(IMPORT_HEADERS.date),
      estate: find(IMPORT_HEADERS.estate),
      estateEn: find(IMPORT_HEADERS.estateEn),
      treeNo: find(IMPORT_HEADERS.treeNo),
      species: find(IMPORT_HEADERS.species),
      defect: find(IMPORT_HEADERS.defect),
      recommendation: find(IMPORT_HEADERS.recommendation),
      remarks: find(IMPORT_HEADERS.remarks)
    };
  }

  function headerRowLooksValid(idx) {
    return idx.date >= 0 || idx.estate >= 0 || idx.treeNo >= 0 || idx.species >= 0 || idx.defect >= 0;
  }

  function excelSerialToISO(n) {
    var days = Math.floor(Number(n));
    var utc = Date.UTC(1899, 11, 30) + days * 86400000;
    var d = new Date(utc);
    return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate());
  }

  function isoYMD(y, m, d) {
    if (!y || m < 1 || m > 12 || d < 1 || d > 31) return "";
    return String(y) + "-" + pad2(m) + "-" + pad2(d);
  }

  function parseImportDate(val) {
    if (val == null || val === "") return "";
    if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
      if (val.getUTCHours() === 0 && val.getUTCMinutes() === 0 && val.getUTCSeconds() === 0 && val.getUTCMilliseconds() === 0) {
        return isoYMD(val.getUTCFullYear(), val.getUTCMonth() + 1, val.getUTCDate());
      }
      try {
        var parts = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Hong_Kong",
          year: "numeric", month: "2-digit", day: "2-digit"
        }).formatToParts(val);
        var map = {};
        parts.forEach(function (p) { map[p.type] = p.value; });
        return map.year + "-" + map.month + "-" + map.day;
      } catch (err) {
        return isoYMD(val.getFullYear(), val.getMonth() + 1, val.getDate());
      }
    }
    if (typeof val === "number" && isFinite(val)) {
      if (val >= 10000000 && val <= 20991231) {
        var s8 = String(Math.floor(val));
        if (s8.length === 8) return isoYMD(+s8.slice(0, 4), +s8.slice(4, 6), +s8.slice(6, 8));
      }
      if (val >= 60 && val < 100000) return excelSerialToISO(val);
      return "";
    }
    var s = String(val).trim();
    if (!s || s === "-" || s.toLowerCase() === "n/a") return "";
    var m = s.match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
    if (m) return isoYMD(+m[1], +m[2], +m[3]);
    m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
    if (m) {
      var a = +m[1], b = +m[2], y = +m[3];
      if (a > 12 && b <= 12) return isoYMD(y, b, a);
      if (b > 12 && a <= 12) return isoYMD(y, a, b);
      return isoYMD(y, b, a);
    }
    return "";
  }

  function cellText(val) {
    if (val == null || val === "") return "";
    if (Object.prototype.toString.call(val) === "[object Date]") return parseImportDate(val);
    return String(val).trim();
  }

  function resolveImportedEstate(text) {
    var q = norm(text);
    if (!q) return { name: "", matched: true };
    var i, e;
    for (i = 0; i < ESTATES.length; i++) {
      if (ESTATES[i].name === q) return { name: ESTATES[i].name, matched: true };
    }
    var nq = q.toLowerCase();
    var exactEn = [];
    for (i = 0; i < ESTATES.length; i++) {
      e = ESTATES[i];
      if ((e.english || "").toLowerCase() === nq) exactEn.push(e);
      else if ((e.aliases || []).some(function (a) { return a.toLowerCase() === nq; })) exactEn.push(e);
    }
    if (exactEn.length === 1) return { name: exactEn[0].name, matched: true };
    var codeHits = [];
    for (i = 0; i < ESTATES.length; i++) {
      if (ESTATES[i].code && ESTATES[i].code.toLowerCase() === nq) codeHits.push(ESTATES[i]);
    }
    if (codeHits.length === 1) return { name: codeHits[0].name, matched: true };
    var hits = [];
    for (i = 0; i < ESTATES.length; i++) {
      if (estateMatchesQuery(ESTATES[i], q)) hits.push(ESTATES[i]);
    }
    if (hits.length === 1) return { name: hits[0].name, matched: true };
    return { name: q, matched: false };
  }

  function recordKey(rec) {
    return (rec.date || "") + "|" + (rec.estate || "") + "|" + normTree(rec.treeNo);
  }

  function normalizeImportedList(text) {
    return joinList(parseList(text));
  }

  function parseExcelTable(table) {
    var result = {
      rows: [],
      skippedEmpty: 0,
      skippedUnfilled: 0,
      unmatchedEstates: {},
      unparsedDates: 0,
      hasHeaders: false
    };
    if (!table || !table.length) return result;
    var headerAt = -1;
    var idx = null;
    var r, i;
    for (i = 0; i < Math.min(table.length, 15); i++) {
      var trial = headerIndexMap(table[i] || []);
      if (headerRowLooksValid(trial)) { headerAt = i; idx = trial; break; }
    }
    if (headerAt < 0) return result;
    result.hasHeaders = true;
    for (i = headerAt + 1; i < table.length; i++) {
      r = table[i] || [];
      var rawDate = idx.date >= 0 ? r[idx.date] : "";
      var dateStr = parseImportDate(rawDate);
      if (rawDate != null && String(rawDate).trim() !== "" && !dateStr && cellText(rawDate) !== "") {
        result.unparsedDates += 1;
      }
      var estateRaw = idx.estate >= 0 ? cellText(r[idx.estate]) : "";
      var estateEn = idx.estateEn >= 0 ? cellText(r[idx.estateEn]) : "";
      var resolved = resolveImportedEstate(estateRaw || estateEn);
      var treeNo = idx.treeNo >= 0 ? cellText(r[idx.treeNo]) : "";
      var species = idx.species >= 0 ? resolveSpeciesStored(cellText(r[idx.species])) : "";
      var defect = idx.defect >= 0 ? normalizeImportedList(cellText(r[idx.defect])) : "";
      var recommendation = idx.recommendation >= 0 ? normalizeImportedList(cellText(r[idx.recommendation])) : "";
      var remarks = idx.remarks >= 0 ? cellText(r[idx.remarks]) : "";
      var allBlank = !dateStr && !resolved.name && !treeNo && !species && !defect && !recommendation && !remarks;
      if (allBlank) { result.skippedEmpty += 1; continue; }
      if (!treeNo && !defect && !recommendation && !remarks) { result.skippedUnfilled += 1; continue; }
      if (resolved.name && !resolved.matched) {
        result.unmatchedEstates[resolved.name] = (result.unmatchedEstates[resolved.name] || 0) + 1;
      }
      result.rows.push({
        date: dateStr,
        estate: resolved.name,
        treeNo: treeNo,
        species: species,
        defect: defect,
        recommendation: recommendation,
        remarks: remarks,
        hasRemarks: idx.remarks >= 0
      });
    }
    return result;
  }

  /* ---- v13：TY／TNS 工作簿 ----
   * TY、TNS：只取 Source of Referral 係 AS 嘅行（屋邨 + Tree ID），日期 = Date Received。
   * 「TY_TPC & Non-TPC1」、「TNS_TPC & Non-TPC」：屋邨 + Tree No.，日期 = TPC/Non TPC 左邊側欄（A 欄），
   *   Remarks = TPC／Non-TPC，加上 AS Reply（W 欄；TNS 標題寫 AS Comment，但內容係日期）同 Approval date（X 欄）。
   * 分開嘅 TY_TPC、TY_Non-TPC、TNS_TPC、TNS_Non-TPC 同 Estate 工作表唔讀。
   * 只有日期＋屋邨＋號碼都相同先合併。側欄空白嘅 TPC 行：同一屋邨＋號碼只有一行 AS 就併入該 AS 行；否則自成一行，日期留空。
   * 側欄有兩個日期就拆成兩行。號碼照原文（保留零、A、LL、FH）。
   */
  var TYTNS_REFERRAL_SHEETS = ["TY", "TNS"];
  var TYTNS_TPC_SHEETS = ["TY_TPC & Non-TPC1", "TNS_TPC & Non-TPC"];

  function sheetNameKey(n) { return String(n || "").replace(/\s+/g, " ").trim().toLowerCase(); }

  function findSheetName(wb, want) {
    var k = sheetNameKey(want);
    var names = wb.SheetNames || [];
    for (var i = 0; i < names.length; i++) if (sheetNameKey(names[i]) === k) return names[i];
    return "";
  }

  function sheetTable(wb, name) {
    return XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: "" });
  }

  function isTyTnsWorkbook(wb) {
    var refs = TYTNS_REFERRAL_SHEETS.filter(function (n) { return !!findSheetName(wb, n); });
    if (!refs.length) return false;
    var hasTpc = TYTNS_TPC_SHEETS.some(function (n) { return !!findSheetName(wb, n); });
    var hasSource = refs.some(function (n) {
      var t = sheetTable(wb, findSheetName(wb, n));
      for (var i = 0; i < Math.min(t.length, 15); i++) {
        if ((t[i] || []).some(function (c) { return normHeader(c) === "source of referral"; })) return true;
      }
      return false;
    });
    return hasSource || hasTpc;
  }

  function tpcLabel(v) {
    if (typeof v !== "string") return "";
    var c = v.replace(/[\s\-_‐-―]/g, "").toUpperCase();
    if (c === "TPC") return "TPC";
    if (c === "NONTPC") return "Non-TPC";
    return "";
  }

  function treeKeyText(v) { return norm(v).replace(/\s+/g, " ").toUpperCase(); }

  /* 一個儲存格入面嘅日期：可以係日期、Excel 序號，或者文字（例如「28/10/2026\n2/11/2026」）。
   * #REF! 等錯誤唔當日期。文字日期按 日/月/年 解讀。 */
  function cellDateList(val) {
    if (val == null || val === "") return [];
    if (typeof val === "object" && Object.prototype.toString.call(val) !== "[object Date]") return [];
    if (typeof val !== "string") {
      var one = parseImportDate(val);
      return one ? [one] : [];
    }
    var s = val.trim();
    if (!s || s.charAt(0) === "#") return [];
    var parts = s.split(/[\n\r;,、]+|\s+(?=\d{1,4}[-/.]\d{1,2}[-/.]\d{2,4})/).map(function (p) { return p.trim(); }).filter(Boolean);
    var out = [];
    parts.forEach(function (p) {
      if (p.charAt(0) === "#") return;
      var d = parseImportDate(p);
      if (!d) {
        var m = p.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})$/);
        if (m) d = isoYMD(2000 + +m[3], +m[2], +m[1]);
      }
      if (d && out.indexOf(d) === -1) out.push(d);
    });
    return out;
  }

  function pushUnique(list, items) {
    (items || []).forEach(function (x) { if (x && list.indexOf(x) === -1) list.push(x); });
  }

  function buildTyTnsRemarks(rec) {
    var parts = [];
    if (rec._labels.length) parts.push(rec._labels.join(", "));
    if (rec._replies.length) parts.push("AS Reply: " + rec._replies.join(", "));
    if (rec._approvals.length) parts.push("Approval: " + rec._approvals.join(", "));
    return parts.join("；");
  }

  function parseTyTnsWorkbook(wb) {
    var result = {
      kind: "tytns",
      rows: [],
      asRows: 0,
      asEmpty: 0,
      skippedNotAs: 0,
      tpcRows: 0,
      tpcNoLabel: 0,
      merged: 0,
      splitRows: 0,
      attachedBlank: 0,
      missingSheets: [],
      unmatchedEstates: {},
      skippedEmpty: 0,
      skippedUnfilled: 0,
      unparsedDates: 0,
      hasHeaders: true
    };
    var byKey = {};
    var asByET = {};
    var blankTpc = [];

    function etKey(estate, treeNo) { return estate.toLowerCase() + "|" + normTree(treeNo); }

    function newRec(date, resolved, treeNo) {
      if (resolved.name && !resolved.matched) {
        result.unmatchedEstates[resolved.name] = (result.unmatchedEstates[resolved.name] || 0) + 1;
      }
      var rec = {
        date: date || "",
        estate: resolved.name,
        treeNo: treeNo,
        species: "",
        defect: "",
        recommendation: "",
        remarks: "",
        tytns: true,
        _labels: [],
        _replies: [],
        _approvals: [],
        _as: false
      };
      result.rows.push(rec);
      byKey[(date || "") + "|" + etKey(resolved.name, treeNo)] = rec;
      return rec;
    }

    function mergeInto(rec, labels, replies, approvals) {
      pushUnique(rec._labels, labels);
      pushUnique(rec._replies, replies);
      pushUnique(rec._approvals, approvals);
    }

    function addDated(date, estateRaw, treeRaw, labels, replies, approvals, fromAs) {
      var resolved = resolveImportedEstate(estateRaw);
      var treeNo = norm(treeRaw);
      if (!resolved.name && !treeNo) return null;
      var key = (date || "") + "|" + etKey(resolved.name, treeNo);
      var rec = byKey[key];
      if (rec) {
        result.merged += 1;
        mergeInto(rec, labels, replies, approvals);
      } else {
        rec = newRec(date, resolved, treeNo);
        mergeInto(rec, labels, replies, approvals);
      }
      if (fromAs && !rec._as) {
        rec._as = true;
        var ek = etKey(resolved.name, treeNo);
        (asByET[ek] = asByET[ek] || []).push(rec);
      }
      return rec;
    }

    TYTNS_REFERRAL_SHEETS.forEach(function (want) {
      var name = findSheetName(wb, want);
      if (!name) { result.missingSheets.push(want); return; }
      var t = sheetTable(wb, name);
      var headerAt = -1, cols = null;
      for (var i = 0; i < Math.min(t.length, 15) && headerAt < 0; i++) {
        var hs = (t[i] || []).map(normHeader);
        var si = hs.indexOf("source of referral");
        if (si < 0) continue;
        headerAt = i;
        cols = { source: si, estate: hs.indexOf("estate"), tree: -1, received: hs.indexOf("date received") };
        for (var j = 0; j < hs.length; j++) {
          if (hs[j] === "tree id" || hs[j] === "tree no" || hs[j] === "tree no." || hs[j] === "tree number") { cols.tree = j; break; }
        }
      }
      if (headerAt < 0) { result.missingSheets.push(want + "（冇 Source of Referral 標題）"); return; }
      for (var r = headerAt + 1; r < t.length; r++) {
        var row = t[r] || [];
        var src = cellText(row[cols.source]);
        var est = cols.estate >= 0 ? cellText(row[cols.estate]) : "";
        var tree = cols.tree >= 0 ? cellText(row[cols.tree]) : "";
        if (src.toUpperCase() === "AS") {
          result.asRows += 1;
          var dates = cols.received >= 0 ? cellDateList(row[cols.received]) : [];
          if (!addDated(dates[0] || "", est, tree, [], [], [], true)) result.asEmpty += 1;
        } else if (est || tree) {
          result.skippedNotAs += 1;
        }
      }
    });

    TYTNS_TPC_SHEETS.forEach(function (want) {
      var name = findSheetName(wb, want);
      if (!name) { result.missingSheets.push(want); return; }
      var t = sheetTable(wb, name);
      var cols = { tpc: -1, estate: -1, tree: -1, reply: 22, approval: 23 };
      var headerAt = -1;
      for (var i = 0; i < Math.min(t.length, 15); i++) {
        var hs = (t[i] || []).map(normHeader);
        var ei = -1, ti = -1, pi = -1;
        for (var j = 0; j < hs.length; j++) {
          var h = hs[j];
          if (ei < 0 && (h === "estate project" || h === "estate" || h === "estate name" || h === "project")) ei = j;
          if (ti < 0 && (h === "tree no" || h === "tree no." || h === "tree number" || h === "tree id")) ti = j;
          if (pi < 0 && /^tpc\s*non\s*tpc$/.test(h)) pi = j;
        }
        if (ei >= 0 && ti >= 0) {
          headerAt = i;
          cols.estate = ei;
          cols.tree = ti;
          cols.tpc = pi >= 0 ? pi : 1;
          break;
        }
      }
      if (headerAt < 0) {
        /* 冇標題：按已知位置，B = TPC/Non TPC，D = 邨名，E = Tree No. */
        cols.tpc = 1; cols.estate = 3; cols.tree = 4;
      }
      /* 側欄日期：TPC/Non TPC 左邊嗰欄 */
      cols.side = Math.max(0, cols.tpc - 1);
      for (var k = 0; k < Math.min(t.length, 15); k++) {
        var hh = (t[k] || []).map(normHeader);
        for (var q = 0; q < hh.length; q++) {
          if (hh[q] === "as reply date" || hh[q] === "as comment" || hh[q] === "as reply") cols.reply = q;
          if (hh[q] === "approval date") cols.approval = q;
        }
      }
      for (var r = headerAt + 1; r < t.length; r++) {
        var row = t[r] || [];
        var label = tpcLabel(row[cols.tpc]);
        var est = cellText(row[cols.estate]);
        var tree = cellText(row[cols.tree]);
        if (!est && !tree) continue;
        if (/^estate/i.test(est) || /^tree/i.test(tree)) continue;
        if (!label && !tree) continue;
        result.tpcRows += 1;
        if (!label) result.tpcNoLabel += 1;
        var sideDates = cellDateList(row[cols.side]);
        var replies = cellDateList(row[cols.reply]);
        var approvals = cellDateList(row[cols.approval]);
        var labels = label ? [label] : [];
        if (!sideDates.length) {
          blankTpc.push({ estateRaw: est, treeRaw: tree, labels: labels, replies: replies, approvals: approvals });
          continue;
        }
        if (sideDates.length > 1) result.splitRows += sideDates.length - 1;
        var pair = replies.length === sideDates.length;
        sideDates.forEach(function (d, n) {
          addDated(d, est, tree, labels, pair ? [replies[n]] : replies, approvals, false);
        });
      }
    });

    /* 側欄空白嘅 TPC 行 */
    blankTpc.forEach(function (b) {
      var resolved = resolveImportedEstate(b.estateRaw);
      var treeNo = norm(b.treeRaw);
      if (!resolved.name && !treeNo) return;
      var ek = etKey(resolved.name, treeNo);
      var asList = asByET[ek] || [];
      if (asList.length === 1) {
        result.attachedBlank += 1;
        result.merged += 1;
        mergeInto(asList[0], b.labels, b.replies, b.approvals);
        return;
      }
      var key = "|" + ek;
      var rec = byKey[key];
      if (rec) {
        result.merged += 1;
        mergeInto(rec, b.labels, b.replies, b.approvals);
        if (!rec.treeNo && treeNo) rec.treeNo = treeNo;
        return;
      }
      rec = newRec("", resolved, treeNo);
      mergeInto(rec, b.labels, b.replies, b.approvals);
    });

    result.rows.forEach(function (rec) {
      rec.remarks = buildTyTnsRemarks(rec);
      delete rec._labels;
      delete rec._replies;
      delete rec._approvals;
      delete rec._as;
    });
    return result;
  }

  function readWorkbook(buffer) {
    if (typeof XLSX === "undefined") throw new Error("Excel 元件未能載入");
    var wb = XLSX.read(buffer, { type: "array", cellDates: true });
    if (!wb.SheetNames || !wb.SheetNames.length) throw new Error("檔案裏面未見到工作表");
    return wb;
  }

  function readWorkbookTable(buffer) {
    var wb = readWorkbook(buffer);
    var name = wb.SheetNames.indexOf("記錄") >= 0 ? "記錄" : wb.SheetNames[0];
    var ws = wb.Sheets[name];
    if (!ws) throw new Error("檔案裏面未見到工作表");
    return XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: "" });
  }

  function estateTreeKey(rec) {
    return norm(rec.estate).toLowerCase() + "|" + normTree(rec.treeNo);
  }

  /* v13 TY／TNS 再匯入：
   * 1. 日期＋屋邨＋號碼相同 → 更新該行。
   * 2. 否則，匯入行有日期，而同一屋邨＋號碼只有一行日期空白（例如 v12 匯入嘅記錄）→ 更新嗰行，填入日期。
   * 3. 否則新增一行；唔會覆蓋同一屋邨＋號碼但日期唔同嘅記錄。
   * 更新時保留已填嘅樹種、Defect、Recommendation。 */
  function findTyTnsTarget(src, records, used) {
    var et = estateTreeKey(src);
    var exact = null;
    var blanks = [];
    records.forEach(function (r) {
      if (used[r.id]) return;
      if (!norm(r.treeNo) && !norm(r.estate) && !norm(r.date)) return;
      if (estateTreeKey(r) !== et) return;
      if (norm(r.date) === norm(src.date)) { if (!exact) exact = r; return; }
      if (!norm(r.date)) blanks.push(r);
    });
    if (exact) return exact;
    if (norm(src.date) && blanks.length === 1) return blanks[0];
    return null;
  }

  function existingFilledKeyMap() {
    var map = {};
    state.rows.forEach(function (r) {
      if (!isFilled(r)) return;
      map[recordKey(r)] = r;
    });
    return map;
  }

  function classifyImportRows(rows) {
    var map = existingFilledKeyMap();
    var pool = state.rows.filter(isFilled).slice();
    var used = {};
    var seen = {};
    var toAdd = 0, toUpdate = 0;
    var fake = 0;
    rows.forEach(function (src) {
      var key = recordKey(src);
      if (src.tytns) {
        var hit = findTyTnsTarget(src, pool, used);
        if (hit) {
          toUpdate += 1;
          used[hit.id] = true;
          hit = Object.assign({}, hit, { date: src.date || hit.date || "" });
          pool = pool.map(function (r) { return r.id === hit.id ? hit : r; });
        } else if (seen[key]) {
          toUpdate += 1;
        } else {
          toAdd += 1;
          fake += 1;
          pool.push({ id: "__new" + fake, date: src.date || "", estate: src.estate, treeNo: src.treeNo });
        }
        seen[key] = true;
        return;
      }
      var h = !!map[key] || !!seen[key];
      if (h) toUpdate += 1;
      else toAdd += 1;
      seen[key] = true;
    });
    return { toAdd: toAdd, toUpdate: toUpdate };
  }

  function formatImportSummary(parsed, cls) {
    if (parsed.kind === "tytns") return formatTyTnsSummary(parsed, cls);
    var lines = [];
    var skipParts = [];
    if (parsed.skippedEmpty) skipParts.push(parsed.skippedEmpty + " 行完全空白");
    if (parsed.skippedUnfilled) skipParts.push(parsed.skippedUnfilled + " 行冇號碼、Defect 同 Recommendation");
    var skipText = skipParts.length ? "（略過 " + (parsed.skippedEmpty + parsed.skippedUnfilled) + " 行：" + skipParts.join("，") + "）" : "";
    lines.push("讀到 " + parsed.rows.length + " 行有效記錄" + skipText + "。");
    lines.push("");
    lines.push("「匯入（加入／更新）」會新增 " + cls.toAdd + " 項，更新 " + cls.toUpdate + " 項（同一日期＋屋邨＋號碼）。現有其他記錄會保留。");
    lines.push("「取代全部記錄」會刪除而家所有記錄，再用呢個檔取代（要再確認）。");
    if (parsed.unparsedDates) {
      lines.push("");
      lines.push("有 " + parsed.unparsedDates + " 行嘅日期睇唔明，已留空，冇改成今日。");
    }
    var names = Object.keys(parsed.unmatchedEstates);
    if (names.length) {
      lines.push("");
      var shown = names.slice(0, 8).map(function (n) {
        return n + "（" + parsed.unmatchedEstates[n] + " 行）";
      });
      var more = names.length > 8 ? " 等 " + names.length + " 個" : "";
      lines.push("未配對到名單嘅屋邨（會照原字存）：" + shown.join("、") + more + "。");
    }
    return lines.join("\n");
  }

  function formatTyTnsSummary(parsed, cls) {
    var lines = [];
    lines.push("呢個係 TY／TNS 工作簿。");
    lines.push("TY、TNS 工作表：讀到 Source of Referral 係 AS 嘅行 " + parsed.asRows + " 行" + (parsed.asEmpty ? "（其中 " + parsed.asEmpty + " 行冇屋邨同號碼，冇匯入）" : "") + "。");
    lines.push("TPC & Non-TPC 合併工作表：讀到 " + parsed.tpcRows + " 行" + (parsed.tpcNoLabel ? "（其中 " + parsed.tpcNoLabel + " 行冇寫 TPC／Non-TPC，Remarks 留空）" : "") + "。");
    lines.push("因為 Source of Referral 唔係 AS 而略過：" + parsed.skippedNotAs + " 行。");
    lines.push("日期：TY、TNS 嘅 AS 行用 Date Received；TPC & Non-TPC 合併工作表用 TPC/Non TPC 左邊側欄嘅日期。");
    if (parsed.splitRows) lines.push("側欄有兩個日期嘅行已拆開，多咗 " + parsed.splitRows + " 項。");
    lines.push("只有日期＋屋邨＋號碼都相同先合併" + (parsed.attachedBlank ? "；側欄冇日期嘅 TPC 行有 " + parsed.attachedBlank + " 行併入同一屋邨＋號碼唯一嘅 AS 行" : "") + "。合併後會匯入 " + parsed.rows.length + " 項記錄。");
    if (parsed.missingSheets.length) lines.push("搵唔到工作表：" + parsed.missingSheets.join("、") + "。");
    lines.push("");
    lines.push("「匯入（加入／更新）」會新增 " + cls.toAdd + " 項，更新 " + cls.toUpdate + " 項（同一日期＋屋邨＋號碼；或者同一屋邨＋號碼而現有記錄日期空白）。現有其他記錄會保留。");
    lines.push("「取代全部記錄」會刪除而家所有記錄，再用呢個檔取代（要再確認）。");
    var names = Object.keys(parsed.unmatchedEstates);
    lines.push("");
    if (names.length) {
      var shown = names.slice(0, 8).map(function (n) {
        return n + "（" + parsed.unmatchedEstates[n] + " 項）";
      });
      var more = names.length > 8 ? " 等 " + names.length + " 個" : "";
      lines.push("未配對到名單嘅屋邨（會照原字存）：" + shown.join("、") + more + "。");
    } else {
      lines.push("所有屋邨都配對到名單。");
    }
    return lines.join("\n");
  }

  async function handleExcelFile(file) {
    try {
      if (typeof XLSX === "undefined") { toast("Excel 元件未能載入"); return; }
      var buf = await file.arrayBuffer();
      var wb = readWorkbook(buf);
      var parsed;
      if (isTyTnsWorkbook(wb)) {
        parsed = parseTyTnsWorkbook(wb);
      } else {
        var sheetName = wb.SheetNames.indexOf("記錄") >= 0 ? "記錄" : wb.SheetNames[0];
        parsed = parseExcelTable(sheetTable(wb, sheetName));
      }
      if (!parsed.hasHeaders) {
        toast("檔案搵唔到可識別嘅欄位。請用本 app 匯出嘅 Excel，或包含「日期／屋邨／號碼」等標題。");
        return;
      }
      var cls = classifyImportRows(parsed.rows);
      pendingImport = { rows: parsed.rows, parsed: parsed, cls: cls };
      $("importMsg").textContent = formatImportSummary(parsed, cls);
      $("importMerge").disabled = !parsed.rows.length;
      $("importReplace").disabled = !parsed.rows.length;
      openDlg($("importDlg"));
    } catch (err) {
      console.error(err);
      toast("匯入失敗：請用 Excel（.xlsx 或 .xls），並確保檔案未損壞。");
    }
  }

  async function applyExcelImport(mode) {
    var pending = pendingImport;
    pendingImport = null;
    closeDlg($("importDlg"));
    if (!pending || !pending.rows.length) return;
    if (mode === "replace") await clearAllRecords();
    var existing = mode === "replace" ? [] : await allRecords();
    var byKey = {};
    existing.forEach(function (r) {
      byKey[recordKey(r)] = r;
    });
    var pool = existing.slice();
    var usedTy = {};
    var now = new Date().toISOString();
    var max = 0;
    existing.forEach(function (r) { if (r.seq > max) max = r.seq || 0; });
    var added = 0, updated = 0;
    for (var i = 0; i < pending.rows.length; i++) {
      var src = pending.rows[i];
      var key = recordKey(src);
      var rec;
      var old = src.tytns ? findTyTnsTarget(src, pool, usedTy) : byKey[key];
      if (old && src.tytns) usedTy[old.id] = true;
      if (old) {
        if (src.tytns) {
          /* 補日期、屋邨、號碼同 Remarks；保留已填嘅樹種、Defect、Recommendation。匯入冇日期就保留原日期。 */
          rec = {
            id: old.id,
            date: src.date || old.date || "",
            estate: src.estate || old.estate || "",
            treeNo: src.treeNo || old.treeNo || "",
            species: old.species || "",
            defect: old.defect || "",
            recommendation: old.recommendation || "",
            /* v12 匯入嘅空白日期記錄：Remarks 改用今次匯入嘅內容（舊合併可能將另一日期嘅 TPC 寫咗入 AS 行）。 */
            remarks: (!old.date && src.date) ? (src.remarks || "") : (src.remarks ? src.remarks : (old.remarks || "")),
            seq: old.seq || ++max,
            createdAt: old.createdAt || now,
            updatedAt: now
          };
        } else {
          rec = {
            id: old.id,
            date: src.date,
            estate: src.estate,
            treeNo: src.treeNo,
            species: src.species,
            defect: src.defect,
            recommendation: src.recommendation,
            remarks: src.hasRemarks ? (src.remarks || "") : (old.remarks || ""),
            seq: old.seq || ++max,
            createdAt: old.createdAt || now,
            updatedAt: now
          };
        }
        updated += 1;
      } else {
        rec = {
          id: uid(),
          date: src.date,
          estate: src.estate,
          treeNo: src.treeNo,
          species: src.species,
          defect: src.defect,
          recommendation: src.recommendation,
          remarks: src.remarks || "",
          seq: ++max,
          createdAt: now,
          updatedAt: now
        };
        added += 1;
      }
      byKey[recordKey(rec)] = rec;
      pool = pool.filter(function (r) { return r.id !== rec.id; });
      pool.push(rec);
      await putRecord(rec);
    }
    await loadRows();
    state.page = 0;
    render();
    if (mode === "replace") toast("已用檔案取代，共 " + pending.rows.length + " 項");
    else toast("已匯入：新增 " + added + " 項，更新 " + updated + " 項");
  }


  function filledRowsFiltered() {
    var idxs = filteredIndexes();
    var out = [];
    idxs.forEach(function (i) {
      if (isFilled(state.rows[i])) out.push(state.rows[i]);
    });
    return out;
  }

  function backupJson() {
    var records = state.rows.filter(isFilled).map(toPersistable);
    var payload = { app: "ha-monthly-audit", version: 2, exportedAt: new Date().toISOString(), records: records };
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), "HA-Monthly-Audit-backup-" + todayISO() + ".json");
    toast("已下載 JSON 備份");
  }

  function readJsonFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        try { resolve(JSON.parse(String(reader.result || ""))); }
        catch (e) { reject(e); }
      };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsText(file, "utf-8");
    });
  }

  async function restoreJson(file, mode) {
    var data = await readJsonFile(file);
    var incoming = [];
    if (data && Array.isArray(data.records)) incoming = data.records;
    else if (Array.isArray(data)) incoming = data;
    if (!incoming.length) { toast("備份檔冇記錄"); return; }
    if (mode === "replace") await clearAllRecords();
    var existing = await allRecords();
    var byKey = {};
    existing.forEach(function (r) {
      byKey[(r.date || "") + "|" + (r.estate || "") + "|" + normTree(r.treeNo)] = r;
    });
    var byId = {};
    existing.forEach(function (r) { byId[r.id] = r; });
    var now = new Date().toISOString();
    var n = 0;
    var max = 0;
    existing.forEach(function (r) { if (r.seq > max) max = r.seq || 0; });
    for (var i = 0; i < incoming.length; i++) {
      var src = incoming[i] || {};
      var rec = {
        id: src.id && !(mode === "merge" && byId[src.id]) ? (src.id || uid()) : uid(),
        date: norm(src.date),
        estate: norm(src.estate),
        treeNo: norm(src.treeNo),
        species: resolveSpeciesStored(src.species),
        defect: norm(src.defect),
        recommendation: norm(src.recommendation),
        remarks: norm(src.remarks),
        seq: typeof src.seq === "number" ? src.seq : ++max,
        createdAt: src.createdAt || now,
        updatedAt: src.updatedAt || now
      };
      if (mode === "merge") {
        var key = rec.date + "|" + rec.estate + "|" + normTree(rec.treeNo);
        if (byKey[key]) {
          rec.id = byKey[key].id;
          rec.createdAt = byKey[key].createdAt || rec.createdAt;
          rec.seq = byKey[key].seq || rec.seq;
          rec.updatedAt = now;
        } else if (src.id && byId[src.id]) rec.id = src.id;
      }
      if (!rec.date && !rec.estate && !rec.treeNo && !rec.defect && !rec.recommendation && !rec.remarks) continue;
      if (!rec.treeNo && !rec.defect && !rec.recommendation && !rec.remarks) continue;
      await putRecord(rec);
      n += 1;
    }
    await loadRows();
    toast("已還原 " + n + " 項（" + (mode === "replace" ? "取代" : "合併") + "）");
  }

  async function loadRows() {
    var recs = await allRecords();
    recs.sort(function (a, b) {
      var sa = typeof a.seq === "number" ? a.seq : 0;
      var sb = typeof b.seq === "number" ? b.seq : 0;
      if (sa && sb && sa !== sb) return sa - sb;
      var ca = a.createdAt || "";
      var cb = b.createdAt || "";
      if (ca !== cb) return ca < cb ? -1 : 1;
      if (a.date !== b.date) return (a.date || "") < (b.date || "") ? -1 : 1;
      return 0;
    });
    state.rows = recs.map(function (r, i) { return fromStored(r, i); });
    padToPageMultiple();
    render();
  }

  function bind() {
    $("btnPrev").addEventListener("click", function () { goPage(-1); });
    $("btnNext").addEventListener("click", function () { goPage(1); });
    $("btnLast").addEventListener("click", goLastPage);
    $("pageSize").addEventListener("change", function () { setPageSize($("pageSize").value); });
    document.querySelectorAll("table.sheet thead .sort-btn").forEach(function (b) {
      b.addEventListener("click", function () { cycleSort(b.getAttribute("data-sort")); });
    });
    $("btnSortReset").addEventListener("click", function () { resetSort(); });
    var regionBox = $("regionFilter");
    if (regionBox) regionBox.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-region]");
      if (b) setRegion(b.getAttribute("data-region"));
    });
    $("q").addEventListener("input", function () {
      state.query = $("q").value;
      state.page = 0;
      render();
    });
    $("btnExport").addEventListener("click", async function () {
      await flushSaves();
      var rows = filledRowsFiltered();
      if (!rows.length) { toast("未有記錄可匯出"); return; }
      var reg = state.region || "all";
      var name = "HA-Monthly-Audit-" + todayISO() + (reg !== "all" ? "-" + reg : "") + (norm(state.query) ? "-篩選" : "") + ".xlsx";
      exportXlsx(rows, name);
    });
    $("btnImport").addEventListener("click", function () {
      hideKeypad();
      $("importFile").click();
    });
    $("importFile").addEventListener("change", function () {
      var file = $("importFile").files && $("importFile").files[0];
      $("importFile").value = "";
      if (!file) return;
      handleExcelFile(file);
    });
    $("importCancel").addEventListener("click", function () {
      pendingImport = null;
      closeDlg($("importDlg"));
    });
    $("importMerge").addEventListener("click", async function () {
      await applyExcelImport("merge");
    });
    $("importReplace").addEventListener("click", async function () {
      var n = pendingImport && pendingImport.rows ? pendingImport.rows.length : 0;
      closeDlg($("importDlg"));
      var ok = await confirmDialog(
        "取代全部記錄？",
        "現有記錄會被刪除，再用呢個 Excel 嘅 " + n + " 項取代。確定繼續？",
        "取代全部記錄",
        true
      );
      if (!ok) {
        if (pendingImport) openDlg($("importDlg"));
        return;
      }
      await applyExcelImport("replace");
    });

    $("estateDlgClose").addEventListener("click", function () { closeDlg($("estateDlg")); });
    $("estateSearch").addEventListener("input", renderEstateList);
    $("estateRecentBtn").addEventListener("click", function () {
      var name = getRecentEstate();
      if (name) chooseEstate(rowById(state.estateTargetId), name);
    });

    window.addEventListener("resize", function () {
      var pop = $("speciesSuggestPop");
      var input = document.activeElement;
      if (pop && !pop.hidden && input && input.getAttribute("aria-label") === "樹種") positionSpeciesSuggest(input);
    });
    document.addEventListener("scroll", function (ev) {
      var pop = $("speciesSuggestPop");
      if (!pop || pop.hidden) return;
      if (ev.target && ev.target.id === "speciesSuggestPop") return;
      var input = document.activeElement;
      if (input && input.getAttribute("aria-label") === "樹種") positionSpeciesSuggest(input);
      else hideSpeciesSuggest();
    }, true);

    $("speciesDlgClose").addEventListener("click", function () { closeDlg($("speciesDlg")); });
    $("speciesDone").addEventListener("click", function () {
      applySpeciesToRow($("speciesSearch").value);
      closeDlg($("speciesDlg"));
    });
    $("speciesClear").addEventListener("click", function () {
      $("speciesSearch").value = "";
      applySpeciesToRow("");
      renderSpeciesList();
      try { $("speciesSearch").focus(); } catch (e) {}
    });
    $("speciesSearch").addEventListener("input", renderSpeciesList);
    $("speciesSearch").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        applySpeciesToRow($("speciesSearch").value);
        closeDlg($("speciesDlg"));
      }
    });

    $("defectDlgClose").addEventListener("click", function () { closeDlg($("defectDlg")); var r = rowById(state.defectTargetId); if (r) persistRowNow(r); render(); });
    $("defectDone").addEventListener("click", function () { closeDlg($("defectDlg")); var r = rowById(state.defectTargetId); if (r) persistRowNow(r); render(); });
    $("defectClear").addEventListener("click", function () { setCurrentDefects([]); });
    $("defectSearch").addEventListener("input", renderDefectPicker);

    $("recDlgClose").addEventListener("click", function () { closeDlg($("recDlg")); var r = rowById(state.recTargetId); if (r) persistRowNow(r); render(); });
    $("recDone").addEventListener("click", function () { closeDlg($("recDlg")); var r = rowById(state.recTargetId); if (r) persistRowNow(r); render(); });
    $("recClear").addEventListener("click", function () {
      var row = rowById(state.recTargetId);
      if (!row) return;
      row.recommendation = "";
      scheduleSave(row);
      renderRecPicker();
    });

    $("numpadPrefixes").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("pointerdown", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        applyPrefix(b.getAttribute("data-prefix"));
      });
    });
    $("numpadDone").addEventListener("pointerdown", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      finishNumpadOnRow();
    });
    $("numpadDone").addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
    });
    $("numpadClear").addEventListener("pointerdown", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      numpadPress("清空");
    });
    $("numpadNext").addEventListener("pointerdown", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      numpadAdvance();
    });
    $("numpadNext").addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
    });
    document.addEventListener("pointerdown", function (ev) {
      if (blockSyntheticCellClick && ev.target.closest("table.sheet") && !ev.target.closest("#numpad")) {
        blockSyntheticCellClick = false;
      }
      if (!document.body.classList.contains("numpad-open")) return;
      if (ev.target.closest("#numpad") || ev.target.closest('input[aria-label="號碼"]')) return;
      hideKeypad();
    });
    document.addEventListener("click", function (ev) {
      if (!blockSyntheticCellClick) return;
      if (ev.target.closest("table.sheet button, table.sheet input")) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    }, true);

    $("appVerMark").addEventListener("click", function () { openChangelog(); });
    $("changelogClose").addEventListener("click", function () { closeDlg($("changelogDlg")); });
    $("changelogDlg").addEventListener("cancel", function (ev) { ev.preventDefault(); closeDlg($("changelogDlg")); });

    $("btnMore").addEventListener("click", function () { hideKeypad(); openDlg($("moreDlg")); });
    $("moreClose").addEventListener("click", function () { closeDlg($("moreDlg")); });
    $("btnBackup").addEventListener("click", function () {
      if (!filledCount()) { toast("未有記錄可備份"); return; }
      backupJson();
    });
    var pendingRestoreFile = null;
    $("btnRestore").addEventListener("click", function () { $("restoreFile").click(); });
    $("restoreFile").addEventListener("change", function () {
      var file = $("restoreFile").files && $("restoreFile").files[0];
      $("restoreFile").value = "";
      if (!file) return;
      pendingRestoreFile = file;
      closeDlg($("moreDlg"));
      openDlg($("restoreDlg"));
    });
    $("restoreCancel").addEventListener("click", function () { pendingRestoreFile = null; closeDlg($("restoreDlg")); });
    $("restoreMerge").addEventListener("click", async function () {
      var file = pendingRestoreFile;
      pendingRestoreFile = null;
      closeDlg($("restoreDlg"));
      if (file) await restoreJson(file, "merge");
    });
    $("restoreReplace").addEventListener("click", async function () {
      var file = pendingRestoreFile;
      closeDlg($("restoreDlg"));
      var ok = await confirmDialog("全部取代？", "現有記錄會被刪除，再用備份檔取代。確定繼續？", "全部取代", true);
      if (!ok) { pendingRestoreFile = null; return; }
      pendingRestoreFile = null;
      if (file) await restoreJson(file, "replace");
    });
    $("btnClearAll").addEventListener("click", async function () {
      closeDlg($("moreDlg"));
      var n = filledCount();
      if (!n) { toast("未有記錄"); return; }
      var ok = await confirmDialog("清除全部記錄", "確定刪除全部 " + n + " 條記錄？刪除後唔可復原，請確定已匯出或備份。", "全部刪除", true);
      if (!ok) return;
      await clearAllRecords();
      state.rows = [];
      state.page = 0;
      padToPageMultiple();
      render();
      toast("已清除全部記錄");
    });

    $("dupCancel").addEventListener("click", function () { closeDlg($("dupDlg")); dupLock = false; });
    $("dupOk").addEventListener("click", function () { closeDlg($("dupDlg")); dupLock = false; });

    $("confirmCancel").addEventListener("click", function () { finishConfirm(false); });
    $("confirmOk").addEventListener("click", function () { finishConfirm(true); });
    $("confirmDlg").addEventListener("cancel", function (ev) { ev.preventDefault(); finishConfirm(false); });

    $("btnInstall").addEventListener("click", function () {
      if (!state.deferredInstall) return;
      var ev = state.deferredInstall;
      state.deferredInstall = null;
      $("btnInstall").hidden = true;
      ev.prompt();
    });
    window.addEventListener("beforeinstallprompt", function (ev) {
      ev.preventDefault();
      state.deferredInstall = ev;
      $("btnInstall").hidden = false;
    });
  }

  function registerSW() {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
    navigator.serviceWorker.register("./sw.js?v=" + APP_VER).catch(function () {});
  }

  function requestPersist() {
    if (navigator.storage && typeof navigator.storage.persist === "function") {
      navigator.storage.persist().catch(function () {});
    }
  }

  function renderChangelog() {
    var cur = $("changelogCurrent");
    if (cur) cur.textContent = "呢個係 version " + APP_VER + " 改版";
    var list = $("changelogList");
    if (!list) return;
    list.textContent = "";
    CHANGELOG.forEach(function (item) {
      var li = document.createElement("li");
      if (String(item.ver) === String(APP_VER)) li.className = "current";
      var v = document.createElement("strong");
      v.className = "ver";
      v.textContent = "v" + item.ver;
      var p = document.createElement("p");
      p.textContent = item.text;
      li.appendChild(v);
      li.appendChild(p);
      list.appendChild(li);
    });
  }

  function paintVersion() {
    var el = $("appVerMark");
    if (el) el.textContent = "v" + APP_VER + " 改版";
    renderChangelog();
  }

  function openChangelog() {
    hideKeypad();
    paintVersion();
    openDlg($("changelogDlg"));
  }

  async function init() {
    paintVersion();
    var prefs = loadPrefs();
    PAGE_SIZE = normalizePageSize(prefs.pageSize);
    if (SORT_KEYS.indexOf(prefs.sortKey) !== -1) {
      state.sortKey = prefs.sortKey;
      state.sortDir = prefs.sortDir === "desc" ? "desc" : "asc";
    }
    state.region = normalizeRegion(prefs.region);
    syncPageSizeSelect();
    bind();
    renderNumpadKeys();
    try {
      await openDb();
      await loadRows();
    } catch (err) {
      padToPageMultiple();
      render();
      toast("無法開啟本機資料庫");
    }
    registerSW();
    requestPersist();
    window.addEventListener("pagehide", function () { flushSaves(); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flushSaves(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
