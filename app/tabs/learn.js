"use strict";
/* Learn tab: the home page (#learn) and the lessons (#lesson-1, #lesson-2...). */
{
const heading = ([a, b]) => `<h1 tabindex="-1">${a} <span>${b}</span></h1>`;
const skipped = l => l.screens.length - 1;            // step number of the screen that's never shown (see core.js)
const lastStep = l => allScreens(l).length - 1;       // step number of "Lesson complete"
const inDeep = (l, p) => p.step > skipped(l) && p.step < lastStep(l);
const total = l => lastStep(l);                       // screens you see, without the skipped one
const place = (l, p) => p.step > skipped(l) ? p.step : p.step + 1;   // the one you're on, from 1
const checkedLine = lesson => `<p class="m">${STALE.has(lesson.id) ? "May be out of date: a page it came from has changed.<br>" : ""}Last checked ${lesson.checked}<br><button class="link" id="sources" aria-haspopup="dialog">See the sources</button></p>`;

// First-try score for the whole lesson.
function scoreText(l, p) {
  const qs = allScreens(l).map((s, i) => [s, i]).filter(([s]) => s.type === "quiz");
  const n = qs.filter(([s, i]) => (p.answers[i] || [])[0] === s.answer).length;
  if (qs.length === 1) return n ? "You got the question right on the first try." : "You found the answer after another try.";
  return `You got ${n} of ${qs.length} right on the first try.`;
}
/* ---------- pictures ---------- */
// One 3D block at x,y. w = width, d = thickness, kind = "on" (coral), "off" (dark) or "gap" (dashed outline).
function block(x, y, w, d, kind) {
  const h = w / 2, q = w / 4, l = `M${x} ${y + q}`, r = `M${x + w} ${y + q}`;
  const [line, top, left, right] = { on: ["#ff8a70", "#ff5f3d", "#a8331c", "#d44524"], off: ["#4a4a4e", "#1a1a1c", "#0f0f10", "#141416"],
    gap: ["#ff5f3d", "none", "none", "none"] }[kind];
  return `<g stroke="${line}"${kind === "gap" ? ' stroke-dasharray="4 4"' : ""}><path d="${l}l${h} ${q}v${d}l${-h} ${-q}z" fill="${left}"/><path d="${r}l${-h} ${q}v${d}l${h} ${-q}z" fill="${right}"/><path d="${l}l${h} ${-q} ${h} ${q} ${-h} ${q}z" fill="${top}"/></g>`;
}
// Small picture above the text on a lesson screen, picked by name in content.js. Decoration only.
const PICTURES = {
  steps: block(20, 40, 56, 10, "off") + block(62, 22, 56, 10, "off") + block(104, 4, 56, 10, "on"),
  pair: block(18, 8, 68, 18, "off") + block(94, 24, 68, 18, "on"),
  pile: block(50, 28, 80, 8, "off") + block(50, 16, 80, 8, "off") + block(50, 4, 80, 8, "on"),
  missing: block(8, 32, 52, 14, "off") + block(64, 32, 52, 14, "gap") + block(120, 32, 52, 14, "off"),
  pieces: block(8, 28, 34, 10, "off") + block(51, 28, 34, 10, "off") + block(94, 28, 34, 10, "on") + block(137, 28, 34, 10, "off"),
  tool: block(44, 34, 92, 12, "off") + block(66, 14, 48, 12, "on"),
  one: block(46, 8, 88, 16, "on")
};
const picture = name => PICTURES[name] ? `<svg class="pic" viewBox="0 0 180 78" aria-hidden="true" stroke-width="1" stroke-linejoin="round">${PICTURES[name]}</svg>` : "";

// The course levels, bottom to top (see plan.md). A lesson's `level` is its place in this list.
const LEVELS = ["Start here", "Beginner", "Intermediate", "Advanced"];
const stack = now => `<svg class="stack" width="300" height="223" viewBox="-12 13 324 241" role="img" aria-label="Course levels, first to last: ${LEVELS.join(", ")}. You’re in ${LEVELS[now]}." fill="none" stroke-linejoin="round">${
  LEVELS.map((name, i) => {
    const y = 54 + (3 - i) * 46, on = i === now, line = on ? "#ff8a70" : "#4a4a4e";
    // Levels below the current one are solid dark blocks; levels above are outlines.
    const side = i <= now ? `<path d="M78 ${y}v14l72 36v-14z" fill="${on ? "#a8331c" : "#0f0f10"}"/><path d="M222 ${y}v14l-72 36v-14z" fill="${on ? "#d44524" : "#141416"}"/>` : `<path d="M78 ${y}v14l72 36 72-36v-14"/>`;
    return `<g stroke="${line}"><path d="M150 ${y - 36}l72 36-72 36-72-36z" fill="${on ? "#ff5f3d" : "#161617"}"/>${side}</g>`
      + `<text x="232" y="${y + 5}" fill="${on ? "#f4f3f1" : "#a19e9b"}">${name}</text>`;
  }).reverse().join("")}</svg>`;

// Score ring: a question mark until a daily quiz is finished.
function ring() {
  const last = state.quiz.last, round = 2 * Math.PI * 68;
  return `<svg width="170" height="170" viewBox="0 0 170 170" fill="none" role="img" aria-label="${last ? `Last score: ${last.n} of ${last.of}` : "Not taken yet"}">
    <circle cx="85" cy="85" r="68" stroke="#232325" stroke-width="10"/>
    ${last && last.n ? `<circle cx="85" cy="85" r="68" stroke="#ff5f3d" stroke-width="10" stroke-linecap="${last.n < last.of ? "round" : "butt"}" stroke-dasharray="${round * last.n / last.of} ${round}" transform="rotate(-90 85 85)"/>` : ""}
    <text x="85" y="95.5" text-anchor="middle" fill="#f4f3f1" font-size="30">${last ? `${last.n} / ${last.of}` : "?"}</text></svg>`;
}
const newsPicture = `<svg width="180" height="150" viewBox="0 0 180 150" fill="none" aria-hidden="true"><g stroke="#232325"><rect x="30" y="14" width="120" height="30" rx="8"/><rect x="14" y="56" width="152" height="38" rx="10" stroke="#3a3a3d"/><rect x="30" y="106" width="120" height="30" rx="8"/></g><circle cx="34" cy="75" r="5" fill="#ff5f3d"/><g stroke="#4a4a4e" stroke-width="5" stroke-linecap="round"><path d="M50 70h92M50 81h58"/></g></svg>`;

/* ---------- home ---------- */
function status(l) {
  const p = prog(l);
  if (midway(l)) return p.done && !p.deepDone && inDeep(l, p) ? "✓ Finished. Advanced part added"
    : `${p.done ? "✓ Finished before. Now on" : "On"} screen ${place(l, p)} of ${total(l)}`;
  return p.done ? "✓ Finished" : "Not started";
}
const midway = l => { const p = prog(l); return p.started && p.step !== lastStep(l); };
const action = l => midway(l) ? "Continue" : prog(l).done ? "Review" : "Start";
const lessonCard = l => `<li class="c">${cube(prog(l).done, String(l.number))}<h3>${esc(l.title)}</h3><p class="m">${status(l)}${STALE.has(l.id) ? "<br>May be out of date" : ""}</p>
  <div class="links"><a class="link" href="#lesson-${l.number}" aria-label="${action(l)}: ${lessonName(l)}, ${esc(l.title)}">${action(l)}</a></div></li>`;

// One fold-out list per level. The level you're in starts open.
function group(title, lessons, open) {
  // When the page redraws by itself, lists stay as you left them.
  const now = [...document.querySelectorAll(".all details")].find(d => $("h3", d).textContent === title);
  if (now) open = now.open;
  if (!lessons.length) return "";
  const n = lessons.filter(l => prog(l).done).length;
  return `<details${open ? " open" : ""}><summary><h3>${title}</h3><span class="m">${n} of ${lessons.length} finished</span></summary>
    <ul role="list">${lessons.map(lessonCard).join("")}</ul></details>`;
}
const QUIZ_CARD = {
  locked: () => ["Opens when you finish lesson 1", "See the quiz"],
  ready: n => [`${n} question${n === 1 ? "" : "s"} for today`, "Take today’s quiz"],
  running: () => ["You’ve started today’s quiz", "Continue the quiz"],
  done: () => ["Done for today", "Open the quiz"]
};
function home() {
  // The big card shows the first lesson that isn't finished. Guides can be done any time, so they never go there.
  const course = LESSONS.filter(l => !isGuide(l)), l = course.find(x => !prog(x).done) || course.at(-1);
  const label = midway(l) ? "Continue lesson" : prog(l).done ? `Review lesson ${l.number}` : l.number === 1 ? "Start here" : `Start lesson ${l.number}`;
  const today = TABS.quiz.today(), [quizText, quizButton] = QUIZ_CARD[today.mode](today.n);
  // The lesson card comes first in the page; on a Mac the CSS puts it in the middle.
  return `<main><header><h1 tabindex="-1">Understand AI, <span>one step at a time.</span></h1></header>
    ${canSave ? "" : `<p class="m warn">This browser isn’t saving your progress.</p>`}
    <div class="bento">
      <section class="c main"><h2>${esc(l.title)}</h2><p class="m">Lesson ${l.number}. ${status(l)}</p><div class="art">${stack(l.level)}</div>
        <a class="btn go" href="#lesson-${l.number}">${label}</a></section>
      <section class="c quiz"><h2>Daily quiz</h2><p class="m">${quizText}</p><div class="art">${ring()}</div>
        <a class="btn" href="#quiz">${quizButton}</a></section>
      <section class="c news"><h2>AI news</h2><p class="m">${TABS.news.summary()}</p><div class="art">${newsPicture}</div>
        <a class="btn" href="#news">Open news</a></section>
    </div>
    <section class="all"><h2>All lessons</h2><p class="m">Each one starts simple and ends with an advanced part.</p>
      ${LEVELS.map((name, i) => group(name, course.filter(x => x.level === i), i === l.level)).join("")}
      ${group("GitHub guide", LESSONS.filter(isGuide), false)}</section></main>`;
}

/* ---------- lesson ---------- */
function body(s, l, p) {
  const deep = inDeep(l, p), tag = deep ? `<p class="tag">Going deeper</p>` : "";
  if (s.type === "text") return tag + picture(s.pic) + heading(s.title)
    // What to type comes right after the first line, before what happens next.
    + s.body.map((t, i) => `<p>${rich(t)}</p>` + (i === 0 && s.code ? `<p class="code">${esc(s.code)}</p>` : "")).join("")
    + (s.hint ? `<p class="m">${s.hint}</p>` : "") + (s.showChecked ? checkedLine(l) : "");
  if (s.type === "flow") return heading(s.title) + `<ol class="flow">${s.steps.map(([, t], i) =>
    `<li>${cube(i === s.steps.length - 1, String(i + 1))}<span>${rich(t)}</span></li>`).join("")}</ol>`;
  if (s.type === "try") return heading(s.title) + s.body.map(t => `<p>${rich(t)}</p>`).join("")
    + (s.steps ? `<ol class="c main todo">${s.steps.map((t, i) => `<li><b>${i + 1}</b>${rich(t)}</li>`).join("")}</ol>` : "")
    + (s.prompt ? `<div class="c main"><p id="prompt"${s.code ? ' class="code"' : ""}>${esc(s.prompt)}</p><div class="links"><button class="link" id="copy">Copy</button>${
        s.code || s.local ? "" : `<a class="link" href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Open Claude</a>`}</div></div>` : "")
    + `<p class="m">${s.note}</p>${s.after ? `<p>${s.after}</p>` : ""}
      <button class="r${p.tried ? " on" : ""}" id="tried" aria-pressed="${p.tried}">${p.tried ? "✓ I tried it" : "I tried it"}</button>`;
  if (s.type === "quiz") {
    const qs = allScreens(l).filter(x => x.type === "quiz");
    return question(s, p.answers[p.step] || [], qs.indexOf(s) + 1, qs.length);
  }
  const next = LESSONS[LESSONS.indexOf(l) + 1], sameKind = next && isGuide(next) === isGuide(l);
  return cube(true) + heading(s.title) + `<p>${scoreText(l, p)}</p>`
    + (sameKind ? `<a class="link" href="#lesson-${next.number}">Next: ${esc(next.title)}</a>` : `<p>That’s the last one here. Well done.</p>`)
    + checkedLine(l);
}
function lessonPage() {
  const l = lessonNow(), p = prog(l), s = allScreens(l)[p.step];
  const waiting = s.type === "quiz" && !(p.answers[p.step] || []).includes(s.answer);
  return `<div class="top"><div class="bar" role="progressbar" aria-label="Lesson progress" aria-valuemin="1" aria-valuemax="${total(l)}" aria-valuenow="${place(l, p)}">${
      Array.from({ length: total(l) }, (_, i) => `<i${i < place(l, p) ? ' class="f"' : ""}></i>`).join("")}</div>
      <button class="ib" id="size" aria-label="Change text size">Aa</button></div>
    <main class="lesson ${s.type}-screen">${body(s, l, p)}</main>
    <div class="acts"><button class="btn" id="back">Back</button>${listenButton()}
      <button class="btn go" id="next" ${waiting ? "disabled" : ""}>${waiting ? "Pick one" : s.type === "done" ? "Finish" : "Next"}</button></div>`;
}

let changedAt = 0;   // when the screen last changed, to ignore the second tap of a double tap
function go(move) {
  changedAt = Date.now();
  const l = lessonNow(), p = prog(l);
  let step = p.step + move;
  if (step === skipped(l)) step += move;
  p.step = step;
  if (step === lastStep(l)) p.done = p.deepDone = true;
  save(); show();
}
function linesFor(s, l, p) {
  const title = s.title ? [s.title.join(" ")] : [];
  if (s.type === "flow") return [...title, ...s.steps.map(x => plain(x[1]))];
  if (s.type === "try") return [...title, ...s.body.map(plain), ...(s.steps || []).map(plain), ...(s.prompt ? [s.prompt] : []), s.note, s.after];
  if (s.type === "quiz") return questionLines(s, p.answers[p.step] || []);
  if (s.type === "done") return [...title, scoreText(l, p)];
  return [...title, ...s.body.map(plain).flatMap((t, i) => i === 0 && s.code ? [t, s.code] : [t]), ...(s.hint ? [s.hint] : [])];
}

function copyPrompt(btn) {
  const text = $("#prompt").textContent;
  const ok = () => { btn.textContent = "Copied"; say("Copied"); };
  const fail = () => {
    getSelection().selectAllChildren($("#prompt"));
    let worked = false;
    try { worked = document.execCommand("copy"); } catch { /* text stays selected */ }
    worked ? ok() : btn.textContent = "Press and hold the text to copy";
  };
  navigator.clipboard ? navigator.clipboard.writeText(text).then(ok, fail) : fail();
}


TABS.learn = {
  render: home
};
TABS.lesson = {
  render: lessonPage,
  lines() { const l = lessonNow(), p = prog(l); return linesFor(allScreens(l)[p.step], l, p); },
  // Begin the lesson, or begin again if it was finished. fromLink is false on a page reload.
  open(fromLink) {
    const l = lessonNow(), p = prog(l);
    if (p.started && !(fromLink && p.step === lastStep(l))) return;
    Object.assign(p, { started: true, step: 0, answers: {}, tried: false });
    save();
  },
  click(b) {
    if (Date.now() - changedAt < 400) return;
    const l = lessonNow(), p = prog(l), s = allScreens(l)[p.step];
    if (b.dataset.pick) {
      (p.answers[p.step] ||= []).push(+b.dataset.pick);
      save(); return afterPick(s, +b.dataset.pick);
    }
    switch (b.id) {
      case "back": return p.step ? go(-1) : void (location.hash = "learn");
      case "next": return s.type === "done" ? location.replace("#learn") : go(1);
      case "tried":
        p.tried = !p.tried; save();
        b.classList.toggle("on", p.tried);
        b.setAttribute("aria-pressed", p.tried);
        b.textContent = p.tried ? "✓ I tried it" : "I tried it"; return;
      case "copy": return copyPrompt(b);
      case "sources": return openSheet("Where this comes from", `<p>Checked ${l.checked}</p><ul class="src">${l.sources.map(x =>
        `<li><a href="${x.url}" target="_blank" rel="noopener noreferrer">${esc(x.name)}</a></li>`).join("")}</ul>`);
    }
  }
};
}
