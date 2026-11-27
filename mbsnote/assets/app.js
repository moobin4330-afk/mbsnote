/* =========================================================
   MB's Note — 구글 시트에서 노트를 읽어와 화면에 그립니다.
   시트 주소를 바꾸려면 아래 SHEET_CSV_URL만 수정하세요.
   ========================================================= */

// 구글 시트 > 파일 > 공유 > 웹에 게시 > 'notes' 시트 + '쉼표로 구분된 값(.csv)' 로 게시한 주소
// (notes 시트가 첫 번째 탭이 아니면, 게시 화면에서 notes 시트를 골라 나온 주소로 바꿔 주세요)
var SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSdJWD-ePjKzaN7AnBu-wR4YEANXYF2vEJpHW-FirOc5uH8wmxWg3E9oY_g-b6L4Q/pub?output=csv";

var KAKAOPAY_URL = "https://qr.kakaopay.com/FXhJR2Z8f";

/* ---------- CSV ---------- */
function parseCSV(text) {
  var rows = [], row = [], cell = "", q = false;
  for (var i = 0; i < text.length; i++) {
    var c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else { q = false; }
      } else { cell += c; }
    } else if (c === '"') { q = true; }
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") { cell += c; }
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// 헤더 이름이 조금 달라도 찾을 수 있도록 별칭을 둡니다.
var ALIASES = {
  date: ["date", "날짜"],
  no: ["no", "no.", "번호", "순서"],
  expression: ["expression", "word", "표현"],
  meaning: ["meaning", "뜻", "의미"],
  easy: ["easy", "explanation", "쉬운 설명", "설명"],
  sentence: ["sentence", "context", "문장", "비고", "예문"],
  highlight: ["highlight", "강조"],
  type: ["type", "종류"],
  source: ["source", "출처"],
  tag: ["tag", "분야", "태그"],
  publish: ["publish", "공개"]
};

function normDate(v) {
  var m = String(v || "").match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (!m) return "";
  return m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2);
}

function toNotes(rows) {
  if (!rows.length) return [];
  var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
  var idx = {};
  Object.keys(ALIASES).forEach(function (k) {
    idx[k] = -1;
    ALIASES[k].forEach(function (a) { if (idx[k] < 0) idx[k] = head.indexOf(a); });
  });
  return rows.slice(1).map(function (r) {
    function g(k) { return idx[k] >= 0 ? (r[idx[k]] || "").trim() : ""; }
    return {
      date: normDate(g("date")), no: parseInt(g("no"), 10) || 0,
      expression: g("expression"), meaning: g("meaning"), easy: g("easy"),
      sentence: g("sentence"), highlight: g("highlight") || g("expression"),
      type: g("type"), source: g("source"), tag: g("tag"),
      publish: (g("publish") || "Y").toUpperCase()
    };
  }).filter(function (n) {
    return n.date && n.expression && n.publish !== "N";
  });
}

function groupByDate(notes) {
  var map = {};
  notes.forEach(function (n) { (map[n.date] = map[n.date] || []).push(n); });
  Object.keys(map).forEach(function (d) { map[d].sort(function (a, b) { return a.no - b.no; }); });
  var dates = Object.keys(map).sort().reverse(); // 최신 날짜가 앞
  return { map: map, dates: dates };
}

function loadNotes() {
  return fetch(SHEET_CSV_URL, { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (t) { return groupByDate(toNotes(parseCSV(t))); });
}

/* ---------- Rendering helpers ---------- */
function esc(s) {
  return String(s || "").replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function highlighted(sentence, hit) {
  if (!sentence) return "";
  var i = hit ? sentence.toLowerCase().indexOf(hit.toLowerCase()) : -1;
  if (i < 0) return esc(sentence);
  return esc(sentence.slice(0, i)) + "<strong>" + esc(sentence.slice(i, i + hit.length)) + "</strong>" + esc(sentence.slice(i + hit.length));
}

var WEEK = ["일", "월", "화", "수", "목", "금", "토"];
function krDate(iso, withDay) {
  var p = iso.split("-").map(Number);
  var d = new Date(p[0], p[1] - 1, p[2]);
  return p[0] + "년 " + p[1] + "월 " + p[2] + "일" + (withDay ? " " + WEEK[d.getDay()] + "요일" : "");
}
function shortDate(iso) {
  var p = iso.split("-").map(Number);
  return p[1] + "월 " + p[2] + "일";
}

function ctxBlock(n) {
  if (!n.sentence) return "";
  var label = n.type === "예문" ? "예문" : "기사 속 문장";
  return '<div class="ctx"><p class="ctx-label">' + label + '</p>' +
    '<p class="ctx-text" lang="en">' + highlighted(n.sentence, n.highlight) + '</p>' +
    (n.source ? '<p class="ctx-source">' + esc(n.source) + '</p>' : "") + '</div>';
}

function noteItem(n, i) {
  var no = (i + 1 < 10 ? "0" : "") + (i + 1);
  return '<li class="note-item"><span class="note-no">' + no + '</span><div class="note-body">' +
    '<div class="note-head"><h2 class="expr" lang="en">' + esc(n.expression) + '</h2>' +
    (n.tag ? '<span class="tag">' + esc(n.tag) + '</span>' : "") + '</div>' +
    '<div class="meaning-wrap"><p class="meaning">' + esc(n.meaning) + '</p>' +
    (n.easy ? '<p class="easy">' + esc(n.easy) + '</p>' : "") + '</div>' +
    '<button type="button" class="reveal">뜻 보기</button>' +
    ctxBlock(n) + '</div></li>';
}

function sampleCard(n, date) {
  return '<article class="card">' +
    '<div class="card-top">' + (n.tag ? '<span class="tag">' + esc(n.tag) + '</span>' : "<span></span>") + '<span>' + shortDate(date) + '</span></div>' +
    '<p class="expr" lang="en">' + esc(n.expression) + '</p>' +
    '<p class="meaning">' + esc(n.meaning) + '</p>' +
    ctxBlock(n) +
    (n.easy ? '<p class="easy">' + esc(n.easy) + '</p>' : "") +
    '</article>';
}
