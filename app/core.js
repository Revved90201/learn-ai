"use strict";
/* Shared by every tab: saved progress, router, Listen, pop-up, building blocks.
   Each tab lives in tabs/<name>.js and tabs/<name>.css and registers itself:
     TABS.quiz = { render() -> html, lines() -> [text for Listen], click(button) } */
const $ = (s, el = document) => el.querySelector(s);
const view = $("#view"), sheet = $("#sheet");
// Every screen of a lesson in order: the main part, then the advanced part.
// The saved step number counts through both, so the main part must stay first.
// The "complete" screen that ends the main part is never shown. It only keeps older saved step numbers right.
const allScreens = l => [...l.screens, ...l.deep];
// #lesson-2 is lesson 2, #lesson-G1 is the first GitHub guide. #lesson, and every other page, means lesson 1.
const lessonNow = () => LESSONS.find(l => location.hash === "#lesson-" + l.number) || LESSONS[0];
const isGuide = l => String(l.number)[0] === "G";
const lessonName = l => isGuide(l) ? `GitHub guide ${l.number.slice(1)}` : `Lesson ${l.number}`;
const TABS = {};

/* ---------- saved progress (stays on this device) ---------- */
const KEY = "learn-ai-v1";
const SIZES = [100, 112.5, 125];
let canSave = true;
let state = load();

function freshLesson() { return { step: 0, started: false, done: false, deepDone: false, tried: false, answers: {} }; }
/* Daily quiz. `ids` are today's questions ("lesson-id/screen"), `at` the question number,
   `picks[i]` the options tried, `extra` true for extra practice, `doneDay` the last day finished,
   `last` the last daily score, `seen` when each question was last asked and if it was right first time. */
function freshQuiz() { return { day: "", ids: [], at: 0, picks: {}, extra: false, doneDay: "", last: null, seen: {} }; }
function questionById(id) {
  const cutAt = String(id).lastIndexOf("/"), l = LESSONS.find(x => x.id === String(id).slice(0, cutAt));
  const q = l && allScreens(l)[+String(id).slice(cutAt + 1)];
  return q && q.type === "quiz" ? { q, l } : null;
}
function load() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* damaged or blocked: start fresh */ }
  const lessons = {};
  LESSONS.forEach(l => { lessons[l.id] = loadLesson(l, (s.lessons || {})[l.id]); });
  return { size: Number.isInteger(s.size) && SIZES[s.size] ? s.size : 0, lessons, quiz: loadQuiz(s.quiz) };
}
function loadQuiz(saved) {
  const z = { ...freshQuiz(), ...(saved || {}) }, quiz = freshQuiz(), text = t => typeof t === "string" ? t : "";
  if (Array.isArray(z.ids) && z.ids.every(questionById)) {
    Object.assign(quiz, { ids: z.ids, day: text(z.day), extra: z.extra === true });
    if (Number.isInteger(z.at)) quiz.at = Math.min(Math.max(z.at, 0), z.ids.length);
    z.ids.forEach((id, i) => { const a = cleanPicks(z.picks && z.picks[i], questionById(id).q); if (a) quiz.picks[i] = a; });
  }
  quiz.doneDay = text(z.doneDay);
  // Before the daily quiz, `last` was a plain number out of 3.
  const last = Number.isInteger(z.last) ? { n: z.last, of: 3 } : z.last;
  if (last && Number.isInteger(last.n) && Number.isInteger(last.of) && last.n >= 0 && last.n <= last.of && last.of > 0) quiz.last = { n: last.n, of: last.of };
  for (const [id, x] of Object.entries(z.seen || {})) if (questionById(id) && x) quiz.seen[id] = { day: text(x.day), right: x.right === true };
  return quiz;
}
function loadLesson(l, saved) {
  const all = allScreens(l), p = { ...freshLesson(), ...(saved || {}) };
  p.step = Number.isInteger(p.step) ? Math.min(Math.max(p.step, 0), all.length - 1) : 0;
  if (p.step === l.screens.length - 1) p.step++;   // progress from before the advanced part was included
  const answers = {};
  all.forEach((q, i) => {
    if (q.type === "quiz") { const a = cleanPicks(p.answers && p.answers[i], q); if (a) answers[i] = a; }
  });
  p.answers = answers;
  return p;
}
function cleanPicks(a, q) { return Array.isArray(a) ? a.filter(n => Number.isInteger(n) && q.options[n]) : null; }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); canSave = true; } catch { canSave = false; }
}
const prog = (l = lessonNow()) => state.lessons[l.id];

/* ---------- text and building blocks ---------- */
const esc = t => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Punctuation right after a tappable word stays on the same line as the word.
const rich = t => esc(t).replace(/\{([^}|]+)(?:\|([^}]+))?\}([.,;:?!’”)][^\s{]*)?/g, (_, w, shown, after) => {
  const b = `<button class="w" data-word="${w}" aria-haspopup="dialog">${shown || w}</button>`;
  return after ? `<span class="nb">${b}${after}</span>` : b;
});
const plain = t => t.replace(/\{([^}|]+)(?:\|([^}]+))?\}/g, (_, w, shown) => shown || w);
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  back: '<path d="m15 5-7 7 7 7"/>',
  listen: '<path d="M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 0 1 0 6"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="1.500"/>',
  chat: '<path d="M5 5h14a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 19 16h-7l-4.500 4v-4H5a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 5 5z"/>',
  dots: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="m7.500 7.500 3 3m3 3 3 3m0-9-3 3m-3 3-3 3"/>',
  loop: '<path d="M4 11a8 8 0 0 1 14-4.500L20 9m0-5v5h-5M20 13a8 8 0 0 1-14 4.500L4 15m0 5v-5h5"/>'
};
const say = t => { $("#live").textContent = t; };

// A 3D block. on = coral, off = dark. label is a short text on top, such as "1".
const cube = (on, label = "") => `<svg class="cube" viewBox="-1 -1 102 76" aria-hidden="true" stroke="${on ? "#ff8a70" : "#4a4a4e"}" stroke-width=".7" stroke-linejoin="round">
  <path d="M50 0 100 25 50 50 0 25z" fill="${on ? "#ff5f3d" : "#1a1a1c"}"/><path d="M0 25 50 50v22L0 47z" fill="${on ? "#a8331c" : "#0f0f10"}"/><path d="M100 25 50 50v22L100 47z" fill="${on ? "#d44524" : "#141416"}"/>
  ${label ? `<text x="50" y="31" text-anchor="middle" stroke="none" fill="${on ? "#170703" : "#f4f3f1"}" font-size="17" font-weight="600">${esc(label)}</text>` : ""}</svg>`;

// One multiple-choice question. picks = option numbers tried so far.
// Buttons carry data-pick="0", "1"...; used by the lesson and the Quiz tab.
function question(q, picks, number, total, label = `Question ${number} of ${total}`) {
  const solved = picks.includes(q.answer);
  return `<p class="m">${label}</p><h1 class="q" tabindex="-1">${rich(q.question)}</h1>
    <div class="opts">${q.options.map((o, i) => {
      const hit = picks.includes(i), good = hit && i === q.answer;
      return `<button class="r${good ? " on" : hit ? " no" : ""}" data-pick="${i}" ${solved || hit ? "disabled" : ""}>${good ? "✓ " : hit ? "✗ " : ""}${esc(o)}</button>`;
    }).join("")}</div>
    <p class="fb" tabindex="-1">${solved ? rich(q.right) : picks.length ? rich(q.wrong) + " Try again." : ""}</p>`;
}
// Call after saving a pick: redraws, reads the result aloud to screen readers, moves focus.
function afterPick(q, i) {
  show(false);
  const right = i === q.answer;
  say(right ? plain(q.right) : plain(q.wrong) + " Try again.");
  (right ? $("#next") : $(".fb")).focus({ preventScroll: true });
  $(".fb").scrollIntoView({ block: "nearest" });
}
function questionLines(q, picks) {
  return [plain(q.question), ...q.options, ...(picks.length ? [plain(picks.includes(q.answer) ? q.right : q.wrong)] : [])];
}
const listenButton = () => voiceOK ? `<button class="btn" id="listen">${icon(ICONS.listen)}Listen</button>` : "";

/* ---------- Listen: the device's own voice ---------- */
const voiceOK = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
let talk = 0;
function stopTalking() { talk++; if (voiceOK) speechSynthesis.cancel(); setListen(false); }
function setListen(on) {
  const b = $("#listen");
  if (b) b.innerHTML = icon(on ? ICONS.stop : ICONS.listen) + (on ? "Stop" : "Listen");
}
function speak(lines) {
  stopTalking();
  const id = talk;
  const voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
  const voice = voices.find(v => v.default) || voices.find(v => v.localService && v.lang === "en-US");
  let heard = false; // some browsers "finish" at once without making a sound
  const failed = () => openSheet("Listen didn’t work", "<p>No voice played. Check your sound, or open this app in Safari.</p>");
  setListen(true);
  lines.forEach((line, i) => {
    const u = new SpeechSynthesisUtterance(line);
    u.lang = "en-US"; u.rate = 0.95;
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    u.onstart = () => { heard = true; };
    if (i === lines.length - 1) u.onend = () => {
      if (id !== talk) return;
      setListen(false);
      if (!heard) failed();
    };
    u.onerror = e => {
      if (id !== talk) return;
      stopTalking();
      if (e.error !== "interrupted" && e.error !== "canceled") failed();
    };
    speechSynthesis.speak(u);
  });
}
/* ---------- pop-up sheet ---------- */
function openSheet(title, html) {
  $("#sheet-title").textContent = title;
  $("#sheet-body").innerHTML = html;
  if (!sheet.open) sheet.showModal();
}
$("#sheet-close").onclick = () => sheet.close();
sheet.onclick = e => {
  const r = sheet.getBoundingClientRect();
  const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  if (e.target === sheet && outside) sheet.close();
};

/* ---------- router ---------- */
// #lesson-1, #lesson-2... are part of the Learn tab, so both are registered by tabs/learn.js.
const route = () => { const h = location.hash.slice(1), r = LESSONS.some(l => h === "lesson-" + l.number) ? "lesson" : h; return Object.hasOwn(TABS, r) ? r : "learn"; };
function show(moveFocus = true) {
  stopTalking();
  const r = route();
  view.innerHTML = TABS[r].render();
  view.dataset.tab = r;
  // Lessons have their own "Aa" button. Every other page gets one at the end.
  if (!$("#size")) $("main", view).insertAdjacentHTML("beforeend", `<button class="link size" id="size">Text size</button>`);
  document.querySelectorAll("nav a").forEach(a => {
    const here = a.hash === "#" + (r === "lesson" ? "learn" : r);
    here ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
  if (moveFocus) $("h1", view)?.focus({ preventScroll: true });
}
// Pick up progress made in another browser tab instead of overwriting it.
function syncTabs() {
  const before = JSON.stringify(state);
  state = load();
  if (JSON.stringify(state) !== before) { applySize(); show(false); }
}
function applySize() { document.documentElement.style.fontSize = SIZES[state.size] + "%"; }

view.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.word) return openSheet(b.dataset.word, `<p>${esc(WORDS[b.dataset.word])}</p>`);
  const tab = TABS[route()];
  if (b.id === "listen") return b.textContent.includes("Stop") ? stopTalking() : speak(tab.lines());
  if (b.id === "size") {
    state.size = (state.size + 1) % SIZES.length; save(); applySize();
    return say(["Normal text", "Large text", "Largest text"][state.size]);
  }
  tab.click?.(b);
});
view.addEventListener("input", e => TABS[route()].input?.(e.target));

// Lessons whose source pages have changed since they were checked (see collector/update.py).
const STALE = new Set();
async function loadStale() {
  try {
    const d = await (await fetch("data/stale.json", { cache: "no-cache" })).json();
    d.stale.forEach(id => STALE.add(id));
    if (STALE.size && route() === "learn" && $("main").scrollTop < 5) show(false);
  } catch { /* no labels this time */ }
}

// Runs last, from start.js, once every tab has registered.
function start() {
  addEventListener("hashchange", () => { if (sheet.open) sheet.close(); TABS[route()].open?.(true); show(); });
  addEventListener("storage", syncTabs);
  addEventListener("pageshow", e => { if (e.persisted) syncTabs(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (canSave) syncTabs(); TABS[route()].wake?.(); });
  addEventListener("pagehide", stopTalking);
  applySize(); TABS[route()].open?.(false); save(); show(false); loadStale();
}
