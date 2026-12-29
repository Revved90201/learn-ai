"use strict";
/* News tab: headlines collected by collector/update.py into data/news.json.
   Headlines and previews are shown exactly as each source wrote them. */
{
const DAY = 86400000, MAX_DAYS = 7;
let news = null, failed = false, loadedAt = 0;   // news: null until loaded

// One long 3D block, left blank on purpose so it can't be mistaken for a headline.
const slab = (x, y, on) => `<g stroke="${on ? "#ff8a70" : "#4a4a4e"}">
  <path d="M${x} ${y}l100 50-36 18-100-50z" fill="${on ? "#ff5f3d" : "#1a1a1c"}"/>
  <path d="M${x - 36} ${y + 18}l100 50v14l-100-50z" fill="${on ? "#a8331c" : "#0f0f10"}"/>
  <path d="M${x + 100} ${y + 50}l-36 18v14l36-18z" fill="${on ? "#d44524" : "#141416"}"/></g>`;
const picture = `<svg class="slabs" viewBox="13 0 234 132" aria-hidden="true" stroke-width=".9" stroke-linejoin="round">${slab(146, 1)}${slab(98, 15, true)}${slab(50, 49)}</svg>`;

/* ---------- loading ---------- */
const good = x => x && [x.title, x.url, x.source, x.date].every(t => typeof t === "string" && t) && typeof (x.preview ?? "") === "string" && /^https:\/\//.test(x.url) && !isNaN(Date.parse(x.date));
async function load() {
  loadedAt = Date.now();
  try {
    const r = await fetch("data/news.json", { cache: "no-cache" });
    if (!r.ok) throw new Error(r.status);
    const d = await r.json(), oldest = Date.now() - MAX_DAYS * DAY;
    news = { updated: Date.parse(d.updated), items: d.items.filter(good).filter(x => Date.parse(x.date) > oldest) };
    failed = false;
  } catch { failed = true; }   // keeps headlines that were already loaded
  if (["news", "learn"].includes(route())) refresh();
}
// Redraw without moving the page or the keyboard focus. Never while someone is partway down the page.
function refresh() { const m = $("main"); if (m && m.scrollTop < 5 && !m.contains(document.activeElement?.closest("a, button, summary"))) show(false); }

/* ---------- dates ---------- */
const midnight = d => new Date(d).setHours(0, 0, 0, 0);
function day(ms) {
  const ago = Math.round((midnight(Date.now()) - midnight(ms)) / DAY);
  return ago <= 0 ? "Today" : ago === 1 ? "Yesterday" : new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}
function updatedText() {
  if (!news.updated) return "";
  const old = Date.now() - news.updated > 2 * DAY;
  return `Last updated: ${day(news.updated).toLowerCase()}, ${new Date(news.updated).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}${old ? ". New headlines may be missing." : ""}`;
}

/* ---------- the page ---------- */
const message = (title, text, button = "") => `<section class="c main empty"><h2>${title}</h2><p class="m">${text}</p><div class="art">${picture}</div>${button}</section>`;
const item = x => `<li class="c"><p class="m">${esc(x.source)}, ${day(Date.parse(x.date)).replace(/^(Today|Yesterday)$/, t => t.toLowerCase())}</p>
  <h2><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></h2>${x.preview ? `<p>${esc(x.preview)}</p>` : ""}</li>`;
function page() {
  if (!news && !failed) return message("Getting the headlines", "One moment.");
  if (!news) return message("Couldn’t get the headlines", "Check your internet connection, then try again.", `<button class="btn go" id="retry">Try again</button>`);
  if (!news.items.length) return message("No recent headlines", `Nothing from the last ${MAX_DAYS} days. ${updatedText()}`);
  return `<ul class="list" role="list">${news.items.map(item).join("")}</ul>
    <p class="m end">These are the newest from the last ${MAX_DAYS} days, up to 4 from each site. Headlines are shown as each site wrote them. We only add “Claude Code” in front of its version numbers. This app doesn’t check if they’re true.</p>`;
}

TABS.news = {
  render: () => `<main><header><h1 tabindex="-1">AI <span>news.</span></h1>${news && news.items.length ? `<p class="m">Newest first. Tap a headline to read it on its own site.<br>${updatedText()}</p>` : ""}</header>${page()}</main>`,
  // For the home page.
  summary: () => !news ? (failed ? "Couldn’t get the headlines" : "Getting the headlines") : !news.items.length ? "No recent headlines"
    : `${news.items.length} headlines. Newest: ${day(Date.parse(news.items[0].date)).replace(/^(Today|Yesterday)$/, t => t.toLowerCase())}`,
  open() { if (Date.now() - loadedAt > 600000) load(); },
  wake() { if (Date.now() - loadedAt > 600000) load(); },
  click(b) { if (b.id === "retry") { failed = false; show(); load(); } }
};
load();
}
