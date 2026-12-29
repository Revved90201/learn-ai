"use strict";
/* Quiz tab: up to 3 questions a day from finished lessons. Saved in state.quiz (see core.js).
   One question missed last time comes first, then new ones, then other missed ones, then the oldest. Missing a day loses nothing.
   A run has begun once picks[0] exists, even as an empty list, so a reload on question 1 stays there. */
{
const PER_DAY = 3;
let peek = false;    // Back from question 1 shows the start screen without losing the run
let changedAt = 0;   // when the screen last changed, to ignore the second tap of a double tap

const Z = () => state.quiz;
const today = () => { const d = new Date(), two = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };

/* ---------- choosing questions ---------- */
// Every question the user has reached: finished lessons. A lesson finished before its advanced part was included waits for that part.
const pool = () => LESSONS.flatMap(l => allScreens(l).flatMap((s, i) =>
  s.type === "quiz" && (i < l.screens.length ? prog(l).done : prog(l).deepDone) ? [`${l.id}/${i}`] : []));
const byNeed = (a, b) => { const x = Z().seen[a], y = Z().seen[b]; return x.right - y.right || (x.day < y.day ? -1 : x.day > y.day ? 1 : 0); };
function choose(extra) {
  const all = pool(), old = all.filter(id => Z().seen[id]).sort(byNeed);
  const fresh = extra ? [] : all.filter(id => !Z().seen[id]);   // extra practice doesn't use up new questions
  const missed = old.filter(id => !Z().seen[id].right).slice(0, 1);   // so a missed one never waits behind new lessons
  return [...new Set([...missed, ...fresh, ...old])].slice(0, PER_DAY);
}
// Forget a finished or unfinished run from an earlier day.
function newDay() { if (Z().ids.length && Z().day !== today()) { Object.assign(Z(), { ids: [], at: 0, picks: {}, extra: false }); return true; } }

/* ---------- where you are ---------- */
const items = () => Z().ids.map(questionById);
const count = () => Z().ids.length;
const picksFor = i => Z().picks[i] || [];
const solved = i => picksFor(i).includes(items()[i].q.answer);
const firstTry = i => picksFor(i)[0] === items()[i].q.answer;
const score = () => Z().ids.filter((_, i) => firstTry(i)).length;
const started = () => count() > 0 && !!Z().picks[0];
const doneToday = () => Z().doneDay === today();
// Never past a question that hasn't been solved, in case the saved data is damaged.
function place() {
  const open = Z().ids.findIndex((_, i) => !solved(i));
  return open < 0 ? Z().at : Math.min(Z().at, open);
}
const screen = () => !started() || peek ? "start" : place() === count() ? "result" : "question";
const mode = () => !pool().length ? "locked" : started() && place() < count() ? "running" : doneToday() ? "done" : "ready";

/* Steps made of blocks, one per question. on(i) = coral, label(i) = text on top. */
function steps(n, on, label) {
  const block = i => {
    const x = i * 50, h = 22 * (i + 1), y = 116 - i * 47, c = on(i);
    return `<g stroke="${c ? "#ff8a70" : "#4a4a4e"}"><path d="M${x + 50} ${y}l50 25-50 25-50-25z" fill="${c ? "#ff5f3d" : "#1a1a1c"}"/>
      <path d="M${x} ${y + 25}l50 25v${h}l-50-25z" fill="${c ? "#a8331c" : "#0f0f10"}"/><path d="M${x + 100} ${y + 25}l-50 25v${h}l50-25z" fill="${c ? "#d44524" : "#141416"}"/>
      <text x="${x + 50}" y="${y + 31}" text-anchor="middle" stroke="none" fill="${c ? "#170703" : "#f4f3f1"}" font-size="17" font-weight="600">${label(i)}</text></g>`;
  };
  const top = 116 - (n - 1) * 47 - 1;
  return `<svg class="steps" style="width:${(n * 50 + 52) * 1.28}px" viewBox="-1 ${top} ${n * 50 + 52} ${189 - top}" aria-hidden="true" stroke-width=".7" stroke-linejoin="round">${
    Array.from({ length: n }, (_, i) => block(i)).reverse().join("")}</svg>`;
}

/* ---------- the screens ---------- */
const plural = n => `${n} question${n === 1 ? "" : "s"}`;
const lastText = () => Z().last ? `Last daily score: ${Z().last.n} of ${Z().last.of}` : "";
const NO_RUSH = "Miss a day? Nothing is lost.";
function repeatText(ids) {
  const n = ids.filter(id => Z().seen[id]).length;
  if (!n) return "";
  return `${n === ids.length ? (n === 1 ? "You’ve seen this one before." : "You’ve seen these before.") : `${n} of these ${n === 1 ? "is a repeat" : "are repeats"}.`} Finish another lesson for new ones.`;
}
const scoreText = () => count() === 1 ? (score() ? "You got it right on the first try." : "You found the answer after another try.")
  : `You got ${score()} of ${count()} right on the first try.`;
function missedText() {
  const n = Z().ids.map((_, i) => i + 1).filter(i => !firstTry(i - 1));
  if (!n.length) return "Every block is lit.";
  const list = n.length === 1 ? n[0] : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`;
  return `Question${n.length > 1 ? "s" : ""} ${list} will come back another day.`;
}
// What the start screen says, shared by the page and Listen.
function startText() {
  const m = mode();
  if (m === "locked") return { title: "Finish lesson 1 first", lines: ["Your daily quiz uses questions from lessons you’ve finished."] };
  if (m === "running") return { title: Z().extra ? "Extra practice" : "Today’s quiz", lines: [`You’re on question ${place() + 1} of ${count()}`] };
  if (m === "done") return { title: "Done for today", lines: [lastText(), "New quiz tomorrow."] };
  const ids = choose(false);
  return { title: "Today’s quiz", lines: [`${plural(ids.length)} from lessons you’ve finished`, repeatText(ids), lastText()].filter(Boolean) };
}
function startScreen() {
  const m = mode(), t = startText(), n = m === "running" ? count() : m === "ready" ? choose(false).length : PER_DAY;
  const button = m === "locked" ? `<a class="btn go" href="#lesson-1">Go to lesson 1</a>` : m === "done" ? `<button class="btn" id="extra">Extra practice</button>`
    : `<button class="btn go" id="start">${m === "running" ? "Continue" : "Start"}</button>`;
  return `<main><header><h1 tabindex="-1">Daily <span>quiz.</span></h1></header>
  <section class="c main"><div class="info"><h2>${t.title}</h2>${t.lines.map(x => `<p class="m">${x}</p>`).join("")}</div>
    <div class="art">${steps(n, i => m === "done" || (m !== "locked" && i === 0), () => m === "done" ? "✓" : "?")}</div>${button}</section>
  ${m === "ready" ? `<p class="m note">${NO_RUSH}</p>` : ""}</main>`;
}

function questionScreen() {
  const at = place(), ok = solved(at), { q, l } = items()[at];
  return `<main class="ask"><div class="track" aria-hidden="true">${Z().ids.map((_, i) =>
      `<span${i === at ? ' class="now"' : ""}>${cube(solved(i))}</span>`).join("")}</div>
    ${question(q, picksFor(at), at + 1, count(), `Question ${at + 1} of ${count()}, from ${lessonName(l).replace("Lesson", "lesson")}`)}</main>
    <div class="acts"><button class="btn" id="back">Back</button>${listenButton()}
      <button class="btn go" id="next" ${ok ? "" : "disabled"}>${!ok ? "Pick one" : at === count() - 1 ? "See score" : "Next"}</button></div>`;
}

const resultScreen = () => `<main><header><h1 tabindex="-1">${Z().extra ? "Practice" : "Quiz"} <span>complete.</span></h1></header>
  <section class="c main"><div class="info"><h2>${scoreText()}</h2><p class="m">${missedText()}</p>${Z().extra ? "" : `<p class="m">New quiz tomorrow.</p>`}</div>
    <div class="art">${steps(count(), firstTry, i => i + 1)}</div>
    <button class="btn" id="extra">Extra practice</button></section>
  <a class="link" href="#learn">Back to Learn</a></main>`;

/* ---------- moving around ---------- */
function redraw() { changedAt = Date.now(); save(); show(); }
function begin(extra) { Object.assign(Z(), { day: today(), ids: choose(extra), at: 0, picks: { 0: [] }, extra }); peek = false; redraw(); }
function next(at) {
  Z().at = at + 1;
  if (at + 1 === count()) {
    Z().ids.forEach((id, i) => { Z().seen[id] = { day: today(), right: firstTry(i) }; });
    if (!Z().extra) Object.assign(Z(), { doneDay: today(), last: { n: score(), of: count() } });
  }
  redraw();
}

TABS.quiz = {
  // For the home page: "locked", "ready", "running" or "done", and how many questions.
  today: () => ({ mode: started() && Z().day !== today() ? "ready" : Z().extra && doneToday() ? "done" : mode(), n: choose(false).length }),
  render: () => ({ start: startScreen, question: questionScreen, result: resultScreen })[screen()](),
  lines() {
    const now = screen();
    if (now === "question") return questionLines(items()[place()].q, picksFor(place()));
    if (now === "result") return ["Quiz complete.", scoreText(), missedText()];
    return ["Daily quiz.", startText().title, ...startText().lines];
  },
  open() { peek = false; if (newDay()) save(); },
  // The app was in the background overnight: show the new day, unless a question is on screen.
  wake() { if (screen() !== "question" && newDay()) { save(); show(false); } },
  click(b) {
    if (Date.now() - changedAt < 400) return;
    const at = place();
    if (b.dataset.pick) {
      const i = +b.dataset.pick;
      (Z().picks[at] ||= []).push(i);
      save(); return afterPick(items()[at].q, i);
    }
    switch (b.id) {
      case "start": if (newDay() || !started() || place() === count()) return begin(false); peek = false; return redraw();
      case "extra": return begin(true);
      case "back": if (at) Z().at = at - 1; else peek = true; return redraw();
      case "next": return next(at);
    }
  }
};
}
