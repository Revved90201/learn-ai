"use strict";
/* Short ways to write a lesson. Each helper makes one screen.
   T: text screen (picture name or null, white line, coral line, sentences...)
   TC: the same, with something to type shown in a box      F: three numbered steps
   Q: question (question, answers, number of the right one from 0, reply if right, reply if wrong)
   lesson(): adds a lesson to the course, with "Last checked" on the first screen and "complete" at the end. */
const T = (pic, a, b, ...body) => ({ type: "text", pic, title: [a, b], body });
const TC = (pic, a, b, code, ...body) => ({ ...T(pic, a, b, ...body), code });
const F = (a, b, ...steps) => ({ type: "flow", title: [a, b], steps: steps.map(t => ["", t]) });
const Q = (question, options, answer, right, wrong) => ({ type: "quiz", question, options, answer, right, wrong });
const TRY = parts => ({ type: "try", title: ["Now", "try it"], body: [], note: "You can skip this.", after: "", ...parts });
function lesson(id, number, level, title, checked, sources, screens, deep) {
  screens[0].showChecked = true;
  LESSONS.push({
    id, number, level, title, checked, sources: sources.map(([name, url]) => ({ name, url })),
    screens: [...screens, { type: "done", title: ["Lesson", "complete"] }],
    deep: [...deep, { type: "done", title: ["Lesson", "complete"] }]
  });
}
const CC = "https://code.claude.com/docs/en/";
