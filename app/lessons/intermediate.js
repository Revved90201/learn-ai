"use strict";
/* Intermediate: lessons 10 to 14. */
Object.assign(WORDS, {
  "auto memory": "Notes Claude Code writes for itself, such as corrections you’ve made, so it remembers them next time.",
  "compact": "To shorten a long conversation into a summary, which makes room for more.",
  "usage limit": "How much you can use Claude before you have to wait. It resets after a set time.",
  "Opus": "Claude’s model for most coding and other complex work.",
  "Sonnet": "Claude’s model for lighter, clear tasks. It uses less of your limit than Opus.",
  "Haiku": "Claude’s fast model for simple tasks.",
  "Fable": "Claude’s model for the hardest and longest tasks. It isn’t included in the Pro plan’s limits, so using it there costs extra.",
  "effort level": "A setting for how much thinking a model puts into an answer.",
  "skill": "A saved set of instructions Claude Code can use again and again.",
  "slash command": "Something you run by typing / and a name, such as /help.",
  "Git": "A free tool that keeps the history of your files, so you can see what changed and go back.",
  "commit": "A saved point in your project’s history, with a short note about what changed.",
  "repository": "A project’s files together with their history. Often called a “repo”.",
  "branch": "A separate line of work in your project’s history, where you can try things without touching the main one.",
  ".gitignore": "A file that lists what Git should leave out, such as files with passwords in them."
});

lesson("claude-md", 10, 2, "CLAUDE.md, your rules file", "29 December 2026", [
  ["Claude Code docs: CLAUDE.md and memory", CC + "memory"]
], [
  T("one", "A note it", "always reads", "Every {session} starts fresh. {Claude Code} can’t see your last conversation, though it may keep a few short notes.", "{CLAUDE.md} is a plain text {file} in your {project}. It’s read at the start of every {session}."),
  T("pile", "What to", "put in it", "Write down what you’d otherwise repeat.", "For example: who the {project} is for, how you like things explained, and what it must ask you first."),
  T("missing", "When to", "add a rule", "Did it make the same mistake twice? Did you type the same correction again?", "Those are good signs that it belongs in {CLAUDE.md}."),
  T("tool", "Make rules", "clear", "“Be good” is hard to follow. “Use words a beginner knows” is easy.", "Keep it short. Anthropic suggests under 200 lines, because long files are followed less well."),
  T("pair", "One project,", "or all of them", "A {CLAUDE.md} in a {project} works only there.", "One in the hidden .claude folder in your {home folder} works in every {project} on your computer."),
  TRY({ body: ["In a {project} in the Code tab, send this:"], prompt: "Help me write a CLAUDE.md for this project. Ask me five short questions first, one at a time. Keep it under 30 lines, and show it to me before you save it.", local: true, note: "You need the app and a paid plan. You can skip this.", after: "Is there a rule you’d change?" }),
  Q("When is {CLAUDE.md} read?", ["At the start of every session", "Once a year", "Only when it’s your birthday"], 0, "Yes. That’s why it’s good for lasting rules.", "Not quite. Every {session} starts fresh, so when would it need the rules?"),
  Q("Which rule is best?", ["Do a great job", "Be smart", "Ask me before you delete any file"], 2, "Yes. It’s clear, and you can tell if it was followed.", "Not quite. Which one says exactly what to do?"),
  Q("Your {CLAUDE.md} has grown to 600 lines. What should you do?", ["Add more, to be safe", "Shorten it", "Delete the project"], 1, "Yes. Long files are followed less well.", "Not quite. Longer isn’t better here.")
], [
  T(null, "Notes it writes", "for itself", "{Claude Code} can also keep its own notes, called {auto memory}. It saves things like your corrections.", "You write {CLAUDE.md}. It writes {auto memory}. You can read or delete those notes. In the {desktop app}, look for Memory in the panel beside the chat. In the {terminal}, type /memory."),
  T(null, "Guidance, not", "a lock", "{CLAUDE.md} guides {Claude Code}, but nothing forces it to obey every line.", "If something must never happen, use a rule that blocks it, or a {hook} (lesson 15). That’s much stronger, but not perfect. Keep a backup too."),
  T(null, "Get a", "head start", "Type /init in a {project} that already has files. It looks around and writes a first {CLAUDE.md} for you.", "Then edit it. You know things about the {project} that the files don’t show."),
  Q("Something must never happen in your {project}. What’s strongest?", ["Writing it in capital letters", "A rule or hook that blocks it", "Asking nicely each time"], 1, "Yes. {CLAUDE.md} guides. A block stops it.", "Not quite. Which one doesn’t depend on being remembered?")
]);

lesson("context", 11, 2, "When its memory fills up", "29 December 2026", [
  ["Claude Code docs: how it works", CC + "how-claude-code-works"], ["Claude Code docs: commands", CC + "commands"], ["Claude docs: how context works", "https://platform.claude.com/docs/en/build-with-claude/context-windows"]
], [
  T("pile", "The desk", "again", "In lesson 2, {context} was a desk: everything the {AI} can see at once.", "In {Claude Code}, your messages, the {file|files} it reads and the results of {command|commands} all go on the desk."),
  T("missing", "What happens", "when it’s full", "It makes a summary of the conversation and carries on. This is called {compact|compacting}.", "You don’t have to do anything. But small details from early on can get lost."),
  TC("tool", "See how", "full it is", "/context", "Type this in the message box.", "It shows what’s taking up space, and how much is left."),
  TC("one", "Starting", "fresh", "/clear", "This starts a new conversation with an empty desk. Your {file|files} stay as they are.", "Do it whenever you change to a different task."),
  T("steps", "Before you", "start fresh", "Ask it to write a short handoff note: what’s done, what’s next and what to watch for.", "In the new {session}, ask it to read the note first."),
  TRY({ body: ["In the Code tab, type this and press Return:"], prompt: "/context", code: true, note: "You need the app and a paid plan. You can skip this.", after: "What’s using the most space?" }),
  Q("What can happen when a long conversation is summarized?", ["Your files are deleted", "Early details may be lost", "It gets smarter"], 1, "Yes. Put lasting rules in {CLAUDE.md} so they aren’t lost.", "Not quite. What do summaries leave out?"),
  Q("You finished one task and want to start a different one. What’s best?", ["Start a new conversation", "Keep the same chat forever", "Buy a bigger screen"], 0, "Yes. A clear desk helps it focus.", "Not quite. Would the old task help with the new one?"),
  Q("What does /clear do to your {file|files}?", ["Deletes them", "Hides them", "Nothing"], 2, "Yes. It only clears the conversation.", "Not quite. It clears the desk, not the drawers.")
], [
  T(null, "Tell it what", "to keep", "You can {compact} whenever you like, and say what matters: /compact keep the list of colors we chose", "{Claude Code} also does this by itself when the desk fills up. Doing it yourself lets you pick the moment."),
  T(null, "Keep the", "desk clear", "Ask for a {subagent} to do big searches. It reads on its own desk and brings back only the answer.", "Point to one {file} instead of asking it to read everything."),
  Q("Which one saves the most space?", ["Pasting in a whole book", "Asking it to read every file, just in case", "Pointing to the one file that matters"], 2, "Yes. Only what matters goes on the desk.", "Not quite. Which one puts the least on the desk?")
]);

lesson("models-limits", 12, 2, "Models and usage limits", "29 December 2026", [
  ["Claude Code docs: models", CC + "model-config"], ["Claude Code docs: saving usage", CC + "costs"], ["Claude Help: usage limits", "https://support.claude.com/en/articles/11647753"], ["Claude Help: Fable and your plan", "https://support.claude.com/en/articles/15424964"]
], [
  T("steps", "Different", "sizes", "Claude comes in several {model|models}. Some think harder. Some are quicker and use less of your {usage limit}."),
  T("pile", "Which one", "for what", "{Opus} is for most coding and complex work. {Sonnet} is for lighter, clear tasks.", "{Haiku} is fast, for simple things. {Fable} is for the hardest and longest jobs. On the Pro plan it costs extra money, so check before you pick it."),
  T("tool", "How to", "switch", "In the {desktop app}, use the model menu under the message box.", "In the {terminal}, type /model."),
  T("missing", "Why it says", "to wait", "Paid plans have two {usage limit|usage limits}. One resets every five hours. The other resets once a week.", "Long conversations and bigger {model|models} use them up faster."),
  T("one", "See what’s", "left", "In the {desktop app}, click the small ring that shows your usage.", "In the {terminal}, type /usage."),
  T("pair", "Make it", "last", "Start a new conversation for each task. Use {Sonnet} for simple jobs. Keep {CLAUDE.md} short.", "Say clearly what you want the first time. Redoing work uses more."),
  TRY({ body: ["In the Code tab:"], steps: ["Find the model menu under the message box.", "See which {model} you’re using.", "Click the usage ring and find when it resets."], note: "You need the app and a paid plan. You can skip this.", after: "How much do you have left this week?" }),
  Q("You need to fix one spelling mistake. Which {model} makes sense?", ["Fable", "Haiku or Sonnet", "All of them at once"], 1, "Yes. A small job doesn’t need the biggest {model}.", "Not quite. How hard is the job?"),
  Q("How often does the shorter {usage limit} reset?", ["Every five hours", "Every ten minutes", "Once a year"], 0, "Yes. There’s also a weekly one.", "Not quite. It’s a few hours."),
  Q("Which habit saves the most usage?", ["One endless conversation", "Always choosing the biggest model", "A new conversation for each task"], 2, "Yes. A long conversation costs more with every message.", "Not quite. What makes each message cost more?")
], [
  T(null, "Why long chats", "cost more", "Each time you send a message, the {model} works with the whole conversation again, not just your new line.", "The more it has to go through, the more {token|tokens} you use. {Claude Code} reuses some of that work, which helps, but shorter is still cheaper."),
  T(null, "How hard", "it thinks", "Some {model|models} also have an {effort level}. Higher means more thinking, and more usage.", "Try a clearer {prompt} before you turn it up. That may be all it needs."),
  Q("The answer isn’t good. What should you try first?", ["The highest effort level", "A clearer prompt", "A new account"], 1, "Yes. It can fix the answer without turning up the effort.", "Not quite. What could you make clearer?")
]);

lesson("skills", 13, 2, "Skills and slash commands", "29 December 2026", [
  ["Claude Code docs: skills", CC + "skills"], ["Claude Code docs: commands", CC + "commands"]
], [
  T("tool", "The slash", "key", "Type / in the message box and a list appears.", "Each item is a {slash command}: a quick way to do one thing."),
  T("pile", "Some useful", "ones", "/clear starts fresh. /context shows how full the desk is.", "/compact makes room by shortening the conversation. The list you see may differ between the {desktop app} and the {terminal}."),
  T("one", "What a", "skill is", "A {skill} is a set of instructions you save once and use again.", "Think of a recipe card. You don’t explain the recipe each time. You just say which one."),
  T("pair", "Two ways", "to use one", "Type / and its name.", "Or just ask for something. If a {skill} fits, {Claude Code} can pick it up by itself."),
  T("missing", "When to", "make one", "Do you keep pasting the same long instructions? That’s a {skill} waiting to be made.", "You don’t need to write it yourself. Ask {Claude Code} to."),
  TRY({ body: ["In the Code tab, send this:"], prompt: "Make a skill called plain-words. When I use it, rewrite the text I give you so a beginner can follow it: short sentences, no jargon, nothing left out. Show it to me before you save it.", local: true, note: "You need the app and a paid plan. You can skip this.", after: "Type /plain-words and some text. Did it help?" }),
  Q("What is a {skill}?", ["A saved set of instructions", "A paid upgrade", "A type of computer"], 0, "Yes. Like a recipe card.", "Not quite. Think of the recipe card."),
  Q("How do you see the list of {slash command|slash commands}?", ["Restart your Mac", "Call Anthropic", "Type /"], 2, "Yes. One key.", "Not quite. It’s in the name."),
  Q("When is a {skill} worth making?", ["For something you’ll do once", "For something you keep explaining", "Never"], 1, "Yes. Explain it once, then reuse it.", "Not quite. When does saving it pay off?")
], [
  T(null, "Skill or", "CLAUDE.md?", "{CLAUDE.md} is read every time, so it always takes up space.", "The full text of a {skill} is only read when it’s used. Put short facts in {CLAUDE.md} and long how-to steps in a {skill}."),
  T(null, "Where they", "live", "A {skill} is a {folder} with a {file} called SKILL.md inside.", "Saved in a {project}, it works there. Saved in the .claude folder in your {home folder}, it works everywhere on your computer."),
  T(null, "Skills from", "other people", "A {skill} tells your {AI} what to do, so a bad one can cause harm.", "Read it before you use it, or ask {Claude} to explain what it would do. That goes double if it comes with programs to run."),
  Q("You have 80 lines of steps you use once a month. Where should they go?", ["In a skill", "In CLAUDE.md", "In every prompt"], 0, "Yes. It’s only read when you need it.", "Not quite. Which one doesn’t take up space every day?")
]);

lesson("git", 14, 2, "Git: saving your work", "29 December 2026", [
  ["GitHub docs: Git and GitHub", "https://docs.github.com/en/get-started/start-your-journey/about-github-and-git"],
  ["Git book: recording changes", "https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository"],
  ["Git book: undoing things", "https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things"],
  ["Git book: installing Git", "https://git-scm.com/book/en/v2/Getting-Started-Installing-Git"],
  ["GitHub docs: files to leave out", "https://docs.github.com/en/get-started/git-basics/ignoring-files"],
  ["GitHub docs: removing secrets from history", "https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository"]
], [
  T("pile", "A history of", "your project", "{Git} is a free tool that remembers how your {file|files} looked at different times.", "If a change goes wrong, you can look back at an earlier version."),
  T("one", "What a", "commit is", "A {commit} is one saved point, with a short note such as “Added the recipe page”.", "Make one each time something works. Then you always have a good version to return to."),
  T("pair", "What a", "repository is", "A {project} that {Git} keeps track of is called a {repository}, or repo.", "It’s your normal {folder}, plus a hidden one where {Git} keeps the history."),
  T("tool", "Let Claude Code", "do it", "You don’t have to learn the {command|commands}. Say “Save this as a commit with a clear note”.", "It will write the note for you. Read it before you agree."),
  T("missing", "Going", "back", "You can say “Show me what changed since the last commit” or “Go back to the version from before”.", "Ask what will be lost first. Some undos can’t be undone."),
  T("pair", "Git isn’t", "GitHub", "{Git} works on your own computer. {GitHub} is a website that stores {Git} projects online.", "You can use {Git} without ever using {GitHub}."),
  TRY({ body: ["In a practice {project}, send this:"], prompt: "Is Git set up in this folder? If not, tell me what you’d do and wait for my yes. Then check for passwords or private files and leave them out. Save the rest as a first commit, and show me the note.", local: true, note: "Your Mac may offer to install Apple’s developer tools, which include Git. You can skip this.", after: "Now you have a version to go back to." }),
  Q("What is a {commit}?", ["A promise to finish", "A saved point in your project’s history", "A monthly payment"], 1, "Yes. With a note about what changed.", "Not quite. Think of a saved point."),
  Q("When is a good time to {commit}?", ["Only at the very end", "Once a year", "Each time something works"], 2, "Yes. Then you always have a good version to go back to.", "Not quite. When would you want a point to return to?"),
  Q("What’s the difference between {Git} and {GitHub}?", ["Git is on your computer, GitHub is a website", "They’re the same thing", "Git is newer"], 0, "Yes. You can use one without the other.", "Not quite. Where does each one live?")
], [
  T(null, "Trying things", "safely", "A {branch} is a separate line of history. You can try an idea there without touching the main version.", "If it works, you merge it, which means bringing the changes back in. If not, you drop it."),
  T(null, "The three", "steps inside", "git status shows what changed. git add picks what to save. git commit saves it.", "{Claude Code} does these for you, but now you’ll recognize them when they go by."),
  T(null, "What to", "leave out", "Never {commit} passwords or secret keys. The history keeps them, even after you delete the {file}.", "List such files in a {file} called {.gitignore} before your first {commit}, and {Git} leaves them out."),
  Q("You put a password in a {commit}, then deleted the {file}. Is it gone?", ["Yes, completely", "No, it’s still in the history", "Only on Mondays"], 1, "Yes. Change that password, and keep it out next time.", "Not quite. What does {Git} keep?")
]);
