"use strict";
/* Words tab: every word with its plain meaning, A to Z, and a search box. */
{
const bare = w => w.replace(/^\W+/, "");   // ".gitignore" is filed under G
const byName = (a, b) => bare(a).localeCompare(bare(b), "en", { sensitivity: "base" });
const all = Object.keys(WORDS).sort(byName);
const low = t => t.toLowerCase().replace(/[‘’]/g, "'");   // straight and curly apostrophes match
let query = "";
// Words whose name starts with the search come first, then names that contain it, then meanings that do.
function matches() {
  const q = low(query.trim().replace(/\s+/g, " "));
  if (!q) return all;
  const rank = w => low(w).startsWith(q) ? 0 : low(w).includes(q) ? 1 : low(WORDS[w]).includes(q) ? 2 : 3;
  return all.filter(w => rank(w) < 3).sort((a, b) => rank(a) - rank(b) || byName(a, b));
}
// "AI" is what every other word is about, so it gets the page's one coral block and glow.
const card = w => `<li class="c${w === "AI" ? " main" : ""}">${cube(w === "AI", bare(w)[0].toUpperCase())}<h2>${esc(w)}</h2><p>${esc(WORDS[w])}</p></li>`;
const list = () => matches().map(card).join("");
const countText = () => {
  const n = matches().length;
  return !query.trim() ? `${n} words, A to Z` : n ? `${n} match${n === 1 ? "" : "es"}` : "No match. Try a shorter word, or check the spelling.";
};
function update() { $(".words").innerHTML = list(); $("#count").textContent = countText(); $("#clear").hidden = !query; }

TABS.words = {
  render: () => `<main><header><h1 tabindex="-1">AI words, <span>made plain.</span></h1></header>
    <div class="find"><label for="find">Search for a word</label>
      <input id="find" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" value="${esc(query)}">
      <p class="m" id="count" role="status">${countText()}</p><button class="link" id="clear" ${query ? "" : "hidden"}>Clear search</button></div>
    <ul class="words" role="list">${list()}</ul></main>`,
  open() { query = ""; },
  input(box) { if (box.id === "find") { query = box.value; update(); } },
  click(b) { if (b.id === "clear") { query = $("#find").value = ""; update(); $("#find").focus(); } }
};
}
