"use strict";
/* Advanced: lessons 15 to 20, plus words that turn up in AI news. */
Object.assign(WORDS, {
  "hook": "A command Claude Code runs by itself at a set moment, such as after it changes a file.",
  "settings file": "A file where a program keeps your choices. Claude Code’s is called settings.json.",
  "MCP server": "A small program or online service that gives an AI extra tools through MCP.",
  "connector": "An MCP server you add with a few clicks in the Claude app, such as one for your calendar.",
  "subagent": "A helper Claude Code starts for one task. It works separately and reports back.",
  "agent team": "Several Claude Code sessions working together and messaging each other.",
  "plugin": "A bundle of extras for Claude Code, such as skills and hooks, that you install in one go.",
  "marketplace": "A list of plugins, and where to get each one.",
  "Ollama": "A free app for downloading AI models and running them on your own computer.",
  "local model": "An AI model that runs on your own computer instead of a company’s servers.",
  "memory (RAM)": "The space a computer uses for what it’s working on right now. AI models need a lot of it.",
  "cloud": "Computers owned by a company that you use over the internet.",
  "generative AI": "AI that makes new things, such as text, pictures, sound or video.",
  "API": "A way for one program to use another. An app can use an AI model through its API.",
  "open source": "Software whose code anyone may read, use, change and share, under the terms of its license.",
  "open-weight model": "An AI model you can download and run yourself. Its training examples may still be secret.",
  "benchmark": "A test used to compare AI models. A high score doesn’t promise it will be good at your task.",
  "reasoning model": "A model that works through a problem in steps before it answers.",
  "vibe coding": "Building software by describing what you want to an AI, without reading much of the code."
});

lesson("hooks", 15, 3, "Hooks: things that always happen", "29 December 2026", [
  ["Claude Code docs: guide to hooks", CC + "hooks-guide"], ["Claude Code docs: all hook events", CC + "hooks"]
], [
  T("tool", "What a", "hook is", "A {hook} is a {command} that runs by itself at a set moment.", "For example: each time {Claude Code} needs you, your Mac shows a notification."),
  T("pair", "Rule or", "hook?", "A line in {CLAUDE.md} is a request. It’s usually followed, but not always.", "A {hook} runs every time its moment comes. The {model} doesn’t get to choose."),
  F("How a hook", "works", "A moment comes, such as a file being changed", "Your command runs by itself", "Claude Code carries on, or is stopped"),
  T("pile", "Good", "uses", "Get a notification when it needs you. Tidy a {file} after each change.", "Block changes to a {file} that must stay as it is."),
  T("missing", "Take", "care", "{hook|Hooks} run by themselves, with the same access to your computer that you have.", "Only add ones you understand. Ask for a plain explanation of every line first."),
  TRY({ body: ["In the Code tab, send this:"], prompt: "Explain how to add a hook that shows a Mac notification when you need my attention. Show me the exact change and what each part does. Don’t change anything until I say yes.", local: true, note: "You need the app and a paid plan. You can skip this.", after: "Could you explain it to a friend? If not, ask again." }),
  Q("What makes a {hook} different from a line in {CLAUDE.md}?", ["It’s written in capitals", "It runs every time its moment comes", "It costs extra"], 1, "Yes. It doesn’t depend on the {model} remembering.", "Not quite. Which one is certain to happen?"),
  Q("Which job suits a {hook}?", ["Choosing a nice color", "Writing a poem", "Blocking changes to one important file"], 2, "Yes. It’s a clear rule that must always hold.", "Not quite. Which one needs no judgment, just a firm rule?"),
  Q("Someone online shares a {hook}. What should you do first?", ["Understand what it does", "Add it right away", "Share it with friends"], 0, "Yes. It will run by itself, with your access.", "Not quite. Remember what it can do on your computer.")
], [
  T(null, "Moments you", "can use", "SessionStart: when a {session} begins. PreToolUse: before a {tool} is used. PostToolUse: after it worked.", "Notification: when it needs you. Stop: when it finishes answering."),
  T(null, "Before", "or after", "To stop a {tool} before it acts, use a PreToolUse {hook}.", "A PostToolUse {hook} runs afterward. It can react, but the change has already been made."),
  T(null, "Where hooks", "are kept", "Your own usually go in a {settings file} called settings.json. One in your {project} works there. One in your {home folder}’s .claude folder works everywhere.", "To see the ones you have, ask {Claude Code}, or type /hooks in the {terminal}."),
  Q("You want to stop a change to a {file} before it’s made. Which moment do you need?", ["PreToolUse, before the action", "PostToolUse, after the action", "Stop, at the end"], 0, "Yes. After is too late to prevent it.", "Not quite. When can you still prevent something?")
]);

lesson("mcp", 16, 3, "MCP: connecting other tools", "29 December 2026", [
  ["Claude Code docs: MCP", CC + "mcp"], ["Claude Code docs: connect your first one", CC + "mcp-quickstart"], ["Claude Code docs: connectors in the desktop app", CC + "desktop"], ["MCP’s own site", "https://modelcontextprotocol.io/"]
], [
  T("pair", "Reaching", "other apps", "By itself, {Claude Code} works with your {file|files}, {command|commands} and the web.", "{MCP} lets it use other things too, such as your calendar, your notes or a design app."),
  T("tool", "What a", "server is", "Each connection is called an {MCP server}. It’s a small program or online service that offers {tool|tools}.", "For example, a calendar one might offer “find an event” and “add an event”."),
  T("one", "The easy", "way in", "In the {desktop app}, click + next to the message box and look for {connector|connectors}.", "A {connector} is an {MCP server} you can set up by clicking and signing in."),
  T("missing", "Trust comes", "first", "A connection can see or change things in that app, as far as you allow.", "Text it brings back could also contain a trick, called {prompt injection}. Only connect services you trust."),
  T("steps", "Start", "small", "Add one, for something you need often. Begin with reading, not changing.", "Remove the ones you don’t use. Each one can take up {context}."),
  TRY({ body: ["Just look. You don’t have to add anything:"], steps: ["Open the Code tab.", "Click + next to the message box.", "Open {connector|Connectors}. Choose Browse or Add if you see it, and look through the list."], note: "Can’t find it? Look for Plugins or Customize in the sidebar. You need the app and a paid plan.", after: "Which one would save you the most time?" }),
  Q("What does {MCP} do?", ["Makes your Mac faster", "Connects AI to other tools and information", "Writes your passwords down"], 1, "Yes. One shared way to plug things in.", "Not quite. Think of reaching your calendar or notes."),
  Q("What is a {connector}?", ["An MCP server you set up with a few clicks", "A cable", "A kind of folder"], 0, "Yes. The easy way in.", "Not quite. You add it inside the app."),
  Q("Which is the wisest start?", ["Connect everything at once", "Connect one from a stranger", "Connect one trusted service you need often"], 2, "Yes. Small, trusted and useful.", "Not quite. Think about trust, and about space.")
], [
  TC(null, "Adding one in", "the terminal", "claude mcp add --transport http claude-code-docs https://code.claude.com/docs/mcp", "This real example adds a search of {Claude Code}’s own guides. It needs no sign-in.", "Then claude mcp list shows whether it’s connected."),
  T(null, "On your Mac", "or online", "Some {MCP server|MCP servers} run on your computer as a program. Others run online, at a web address.", "One on your computer runs with your access, so treat it like any program you install."),
  Q("Why treat an {MCP server} on your Mac like any other program?", ["It has a nice logo", "It runs with your access", "It only works offline"], 1, "Yes. Install only what you trust.", "Not quite. What could it reach?")
]);

lesson("subagents", 17, 3, "Subagents and agent teams", "29 December 2026", [
  ["Claude Code docs: subagents", CC + "sub-agents"], ["Claude Code docs: agent teams", CC + "agent-teams"], ["Claude Code docs: saving usage", CC + "costs"]
], [
  T("pair", "A helper for", "one task", "A {subagent} is a helper that {Claude Code} starts for one job.", "It works on its own, then reports back with the answer."),
  T("pile", "Its own", "desk", "Each {subagent} has its own {context}. It can read fifty {file|files} and bring back five lines.", "Your main conversation stays clear."),
  T("steps", "When it", "helps", "Use one for big searches, or for a second opinion from a helper that didn’t do the work.", "For a small job, it only adds time and usage."),
  T("one", "What a", "team is", "In an {agent team}, several {session|sessions} work at once and message each other.", "It’s experimental, off until you turn it on, and only works in the {terminal}, not the {desktop app}."),
  T("missing", "What it", "costs", "Every helper uses up your {usage limit}. Teams use much more than one {session}.", "Try one {agent} first. Add helpers only when you can say why."),
  TRY({ body: ["In a {project} in the Code tab, send this:"], prompt: "Use a subagent to read the files in this folder. Report back in five short points: what this project is, and what looks unfinished. Don’t change anything.", local: true, note: "It uses some of your limit. You can skip this.", after: "Did the main conversation stay short?" }),
  Q("What’s the main gain from a {subagent}?", ["It keeps your main conversation clear", "It’s always free", "It never makes mistakes"], 0, "Yes. It has its own desk.", "Not quite. Think about the desk."),
  Q("How is an {agent team} different from {subagent|subagents}?", ["It has a uniform", "It works without a computer", "Its members message each other"], 2, "Yes. {subagent|Subagents} mostly just report back.", "Not quite. Who talks to whom?"),
  Q("You want to change one sentence. What should you use?", ["A team of five", "Just the main conversation", "Three subagents"], 1, "Yes. Helpers would only add cost.", "Not quite. How big is the job?")
], [
  T(null, "Make your own", "specialist", "You can save a {subagent} with its own instructions, such as one that only checks spelling.", "It’s a {file} in the .claude/agents folder. Ask {Claude Code} to make it for you."),
  T(null, "Give it only", "what it needs", "You can limit a {subagent}’s {tool|tools}. A checker that can’t change {file|files} can’t break anything.", "You can also give it a smaller {model}, such as {Haiku}, to save usage."),
  T(null, "When work", "can’t be split", "If step two needs step one’s result, helpers just wait.", "If two helpers change the same {file}, they can overwrite each other. Split the work by {file}, or keep it in one {session}."),
  Q("Which job splits well between helpers?", ["Two people editing the same paragraph", "Steps that must happen in order", "Checking three separate lessons for mistakes"], 2, "Yes. The parts don’t depend on each other.", "Not quite. Which parts could be done at the same time?")
]);

lesson("plugins", 18, 3, "Plugins", "29 December 2026", [
  ["Claude Code docs: plugins", CC + "plugins/overview"], ["Claude Code docs: installing plugins", CC + "plugins/install"], ["Claude Code docs: can you trust a plugin?", CC + "plugins/security"]
], [
  T("pile", "A bundle", "of extras", "A {plugin} packs several things together: {skill|skills}, {hook|hooks}, {subagent|subagents} or {MCP server|MCP servers}.", "You install it once and get them all."),
  T("one", "Where they", "come from", "A {marketplace} is a list of {plugin|plugins}. Anthropic runs an official one.", "Other people and companies can make their own."),
  T("tool", "Finding", "one", "In the {desktop app}, click + next to the message box and look for {plugin|plugins}.", "In the {terminal}, type /plugin and open Discover."),
  T("missing", "Look before", "you install", "A {plugin} can run programs on your computer, with the same access you have.", "Check who made it, what’s inside and whether you need it."),
  T("pair", "Do you need", "one?", "If you want just one {skill}, you don’t need a {plugin}.", "They help most when someone has already built a whole set that fits your work."),
  TRY({ body: ["Just look. You don’t have to install anything:"], steps: ["Open the Code tab.", "Click + next to the message box.", "Open {plugin|Plugins}. Choose Add if you see it, and read what two of them do."], note: "Can’t find it? Look for Plugins or Customize in the sidebar. You need the app and a paid plan.", after: "Who made them? Would you use one every week?" }),
  Q("What is a {plugin}?", ["A power cable", "A bundle of extras you install in one go", "A new model"], 1, "Yes. It can hold {skill|skills}, {hook|hooks} and more.", "Not quite. It adds several things at once."),
  Q("What can a {plugin} do on your computer?", ["Only change colors", "Nothing at all", "Run programs with your access"], 2, "Yes. So check it before you install it.", "Not quite. It can do more than it may seem."),
  Q("You want one small {skill}. What’s simplest?", ["Make just that skill", "Install ten plugins", "Start a marketplace"], 0, "Yes. Keep it simple.", "Not quite. Do you need a whole bundle?")
], [
  T(null, "A check before", "you install", "Who made it? Even ones from the official {marketplace} deserve a look.", "Does it have {hook|hooks} or programs that run by themselves? Can you see its {file|files}? You can ask {Claude} to read them and explain."),
  T(null, "The hidden", "cost", "An installed {plugin} is part of every {session}, even when you don’t use it.", "Its descriptions take up {context} and count toward your usage. Turn off the ones you’ve stopped using."),
  T(null, "It can", "change later", "Some {plugin|plugins} update by themselves. So the {file|files} you checked may not be the ones you have next month.", "You can turn updates on or off for each {marketplace}."),
  Q("You checked a {plugin} in March. Why look again in June?", ["Plugins expire", "It may have updated itself", "March is unlucky"], 1, "Yes. The {file|files} may have changed.", "Not quite. What can happen in the background?")
]);

lesson("local-ai", 19, 3, "AI on your own computer", "29 December 2026", [
  ["Ollama docs: getting started", "https://docs.ollama.com/quickstart"], ["Ollama docs: on a Mac", "https://docs.ollama.com/macos"], ["Ollama docs: common questions", "https://docs.ollama.com/faq"],
  ["Ollama docs: context length", "https://docs.ollama.com/context-length"], ["Ollama docs: cloud models", "https://docs.ollama.com/cloud"]
], [
  T("one", "Your own", "chatbot", "Some {AI} {model|models} can be downloaded and run on your own computer. Each is called a {local model}.", "{Ollama} is one app that does this."),
  T("pair", "Why", "bother?", "What you type stays on your computer, and there’s no monthly bill for the {model}.", "{Ollama} says it doesn’t see what you type when a {model} runs on your computer."),
  T("missing", "The", "catch", "Each {model} needs enough free {memory (RAM)|memory}. That limits which ones your Mac can run.", "If one doesn’t fit well, it may run more slowly. Try it on a task of your own before you rely on it."),
  T("pile", "What you", "need", "{Ollama} needs macOS 14 or newer. An Apple M-series Mac works best.", "Its starter {model} is about a 7 GB download and needs about 8 GB of free {memory (RAM)|memory}."),
  TC("tool", "Starting", "one", "ollama run gemma4:e2b", "After you install {Ollama}, type this in Terminal. It downloads the {model}, then starts a chat.", "Type /bye to leave."),
  TRY({ body: ["Find out what your Mac could run:"], steps: ["Click the Apple menu, in the top left corner.", "Choose About This Mac.", "Look for Chip and Memory, and write them down."], note: "You don’t have to install anything.", after: "Do you have more than 8 GB of memory? Then a small model may fit." }),
  Q("What’s the biggest gain from a {local model}?", ["It’s smarter than all the others", "It never makes mistakes", "What you type stays on your computer"], 2, "Yes. And there’s no monthly bill for the {model}.", "Not quite. Think about where your words go."),
  Q("What decides which {model|models} your Mac can run?", ["Its memory", "Its color", "Your age"], 0, "Yes. A {model} needs enough of it to run well.", "Not quite. What does a {model} need a lot of?"),
  Q("How can you tell if a {local model} is good enough for you?", ["By its name", "Try it on a task of your own", "By its download size"], 1, "Yes. Your own test shows you.", "Not quite. What would show you how it does your work?")
], [
  T(null, "Not everything", "is local", "{Ollama} also offers {cloud} {model|models}. Those send what you type to {Ollama}’s computers.", "Their names end in “cloud”. If privacy is your reason, check the name. {Ollama}’s common questions page shows how to turn the {cloud} features off."),
  T(null, "A smaller", "desk", "On a computer with less {memory (RAM)|memory}, {Ollama} starts with a small {context}: about 4,000 {token|tokens}.", "It suggests at least 64,000 for {agent|agents}, and that takes much more memory. So a local {agent} is harder than a local chat."),
  T(null, "Is it", "open source?", "Being able to download and run a {model} doesn’t always make it {open source}.", "Each has a license that says what you may do. Read it before you sell anything you make with one."),
  Q("A {model}’s name in {Ollama} ends in “cloud”. What does that mean?", ["It runs on Ollama’s computers", "It runs only on your Mac", "It predicts the weather"], 0, "Yes. What you type is sent there.", "Not quite. Where does the work happen?")
]);

lesson("whats-next", 20, 3, "What’s new in Claude Code", "29 December 2026", [
  ["Claude Code docs: what’s new, week by week", CC + "whats-new"], ["Claude Code docs: what’s new, July 2026", CC + "whats-new/2026-w28"], ["Claude Code docs: what’s new, 3–7 August 2026", CC + "whats-new/2026-w32"], ["Claude Code docs: what’s new, 10–14 August 2026", CC + "whats-new/2026-w33"], ["Claude Code docs: permission modes", CC + "permission-modes"], ["Claude Code docs: every change", CC + "changelog"], ["Claude Code docs: on your phone", CC + "mobile"], ["Claude Code docs: safety", CC + "security"], ["Claude Help: paid plans and the API", "https://support.claude.com/en/articles/9876003"], ["Claude Help: artifacts that use AI", "https://support.claude.com/en/articles/9487310"]
], [
  T("pair", "Only what", "has happened", "Nobody can look up the future, so this lesson makes no guesses.", "The {Claude Code} facts here come from Anthropic’s own pages. You can check them under “See the sources”."),
  T("tool", "It asks", "less often", "In August 2026, {Auto mode} became the usual start in the {terminal} on Pro, Max and Team plans. Now it is on every plan.", "In the {desktop app}, look at the mode yourself before you begin."),
  T("steps", "Sessions", "work together", "In the same month, {session|sessions} on one computer became able to message each other.", "One can pass what it found to another, so you don’t have to explain it again."),
  T("pile", "It’s in", "more places", "You can start and follow work from your phone, and run it in the {cloud}.", "Work you began in the {terminal} can be picked up in the {desktop app}."),
  T("missing", "You still", "check", "Anthropic’s safety page says it’s your job to check code and {command|commands} before you approve them.", "That’s true however often it asks."),
  T("one", "New in the", "desktop app", "In July 2026 it got a built-in browser, so {Claude} can open web pages itself.", "In August it learned to carry on by itself after the five-hour limit resets, if you tick that box. It doesn’t do this for the weekly limit."),
  TRY({ body: ["See what’s new, from the source:"], steps: ["Open the page below in your browser.", "Find the newest version, at the top.", "Pick one thing, and ask {Claude} to explain it."], prompt: "https://code.claude.com/docs/en/changelog", code: true, after: "Would it change how you work?" }),
  Q("Which of these is a fact?", ["AI will do every job by 2030", "Auto mode became the usual start in the terminal in August 2026", "Everyone should learn coding"], 1, "Yes. It has a date, and you can check it.", "Not quite. Which one can you look up?"),
  Q("Who does Anthropic say must check a {command} before it’s approved?", ["You", "Your computer", "Nobody"], 0, "Yes. It’s on their safety page.", "Not quite. Who presses approve?"),
  Q("Where does Anthropic list every change to {Claude Code}?", ["In a rumor", "In a video with a shocked face", "In its official changelog"], 2, "Yes. That’s the page you opened.", "Not quite. Which page did you just open?")
], [
  T(null, "Reading AI", "news well", "Ask four things. Who says so? When? Did they test it? What do they gain if I believe it?", "A company’s own claim can be true, but it’s still a claim."),
  T(null, "What scores", "tell you", "A {benchmark} compares {model|models} on a fixed test.", "It can’t tell you which is best for your work. Try two on a real task of yours, and compare."),
  T(null, "What an AI app", "costs to run", "If your own app or website uses {Claude}, that goes through the {API}. It’s billed separately from your Pro plan.", "A page made inside {Claude}, called an artifact, is different. Each person signs in and uses their own plan."),
  Q("A company says its new {model} is “the best ever”. What’s the smartest next step?", ["Switch today", "Ignore all AI", "Try it on a real task of your own"], 2, "Yes. Your own test beats a headline.", "Not quite. What would show you if it’s best for you?")
]);
