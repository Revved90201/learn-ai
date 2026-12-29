"use strict";
/* GitHub guide: G1 to G5. Open any time, so it isn't part of the numbered course. */
Object.assign(WORDS, {
  "GitHub": "A website where people store and share projects, along with their history.",
  "README": "A file that explains what a project is and how to use it. GitHub shows it on the project’s front page.",
  "license": "The rules for what you may do with someone else’s work.",
  "issue": "A note on a GitHub project about a problem or an idea.",
  "pull request": "A request to add someone’s changes to a project.",
  "release": "A packaged version of a project for people to download.",
  "star": "A way to save a GitHub project and show you like it.",
  "ZIP file": "One file with many files packed inside. Double-click it on a Mac to unpack it.",
  "clone": "To copy a whole repository to your computer, with its history, using Git.",
  "fork": "Your own copy of someone else’s repository, kept on GitHub.",
  "two-factor authentication": "A second check when you sign in, such as a code from your phone."
});
const GH = "https://docs.github.com/en/";

lesson("github-what", "G1", 0, "What GitHub is", "29 December 2026", [
  ["GitHub docs: GitHub and Git", GH + "get-started/start-your-journey/about-github-and-git"], ["GitHub docs: repositories", GH + "repositories/creating-and-managing-repositories/about-repositories"], ["GitHub docs: downloading files", GH + "repositories/working-with-files/using-files/downloading-files-from-github"]
], [
  T("pile", "A home for", "projects", "{GitHub} is a website where people store {project|projects} and work on them together.", "Millions of {open source} projects are there. You can look without an account."),
  T("one", "What a", "repository is", "Each {project} is kept in a {repository}, or repo.", "It holds the {project}’s {file|files}, and the history of every change."),
  T("pair", "Public or", "private", "Anyone on the internet can see a public {repository}.", "A private one is only for you and the people you invite."),
  T("tool", "Why it", "matters to you", "AI news often links to {GitHub}. Many free tools are shared there.", "You can also keep your own {project|projects} there, or publish a simple website."),
  TRY({ body: ["Look at a real one. No account needed:"], prompt: "https://github.com/octocat/Spoon-Knife", code: true, note: "This is GitHub’s own practice project. Paste the address into your browser.", after: "Can you find the list of files?" }),
  Q("What is a {repository}?", ["A project’s files and their history", "A shop", "A kind of password"], 0, "Yes. Often called a repo.", "Not quite. What does it hold?"),
  Q("Who can see a public {repository}?", ["Only you", "Only GitHub’s staff", "Anyone on the internet"], 2, "Yes. So never put secrets in one.", "Not quite. Think about the word “public”."),
  Q("Do you need an account to look at public {project|projects}?", ["Yes, a paid one", "No", "Only on a phone"], 1, "Yes. You can look around freely.", "Not quite. You may have just done it.")
], [
  T(null, "Copying a project,", "three ways", "Download: you get the {file|files} as they are today.", "{clone|Clone}: you get the {file|files} and all the history, using {Git}.", "{fork|Fork}: you get your own copy on {GitHub}, linked to the original."),
  Q("You only want to use the {file|files}, not track changes. What’s simplest?", ["Fork it", "Download it", "Clone it"], 1, "Yes. No {Git} needed.", "Not quite. Which one gives you just the files?")
]);

lesson("github-page", "G2", 0, "Finding your way around", "29 December 2026", [
  ["GitHub docs: repositories", GH + "repositories/creating-and-managing-repositories/about-repositories"], ["GitHub: a practice project", "https://github.com/octocat/Spoon-Knife"], ["GitHub docs: quickstart", GH + "repositories/creating-and-managing-repositories/quickstart-for-repositories"],
  ["GitHub docs: stars", GH + "get-started/exploring-projects-on-github/saving-repositories-with-stars"], ["GitHub docs: licenses", GH + "repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository"]
], [
  T("pile", "Start with", "the README", "A {project}’s page shows a list of {file|files}. Scroll down past it.", "There you’ll usually find the {README}: what the {project} is and how to use it. Read this first."),
  T("tool", "Tabs along", "the top", "Code shows the {file|files}. Issues holds problems and ideas people have posted.", "Pull requests holds changes people would like to add."),
  T("steps", "Signs of", "life", "Look at when the {file|files} were last changed. Years ago may mean nobody looks after it.", "Read a few {issue|issues}. Does anyone answer?"),
  T("one", "Stars and", "licenses", "A {star} means someone saved it. Many {star|stars} mean it’s popular, not that it’s safe.", "The {license} says what you may do with it. With no {license}, you generally can’t copy or reuse it."),
  TRY({ body: ["Look around a well-known {project}:"], prompt: "https://github.com/ollama/ollama", code: true, note: "Just look. Don’t download anything yet.", after: "Can you find the README, the license and the date of the last change?" }),
  Q("What should you read first?", ["The README", "Every file", "The number of stars"], 0, "Yes. It says what the {project} is for.", "Not quite. Which one explains the {project}?"),
  Q("A {project} has 50,000 {star|stars}. What does that tell you?", ["It’s safe", "It’s popular", "It’s free of mistakes"], 1, "Yes. Popular, and nothing more.", "Not quite. What does a {star} mean?"),
  Q("There’s no {license}. Can you use the code in your own product?", ["Yes, everything online is free", "Yes, if you change the name", "Generally not, without asking"], 2, "Yes. Ask the owner first.", "Not quite. Without a {license}, the maker keeps their rights.")
], [
  T(null, "Reading the", "history", "Click the number of {commit|commits}, such as “3 Commits”, to see every saved change, who made it and when.", "Short, clear notes and steady work are good signs. So is more than one person helping."),
  Q("Which is the best sign that a {project} is looked after?", ["A pretty picture", "A long name", "Recent changes and answered issues"], 2, "Yes. Someone is still there.", "Not quite. What shows that people are still working on it?")
]);

lesson("github-download", "G3", 0, "Downloading from GitHub", "29 December 2026", [
  ["GitHub docs: downloading files", GH + "repositories/working-with-files/using-files/downloading-files-from-github"], ["Apple: opening ZIP files", "https://support.apple.com/guide/mac-help/mchlp2528/mac"], ["Apple: Safari downloads", "https://support.apple.com/guide/safari/sfri40598/mac"]
], [
  T("pair", "First,", "know this", "Downloading is safe enough. Opening or running what you got is where the risk is.", "Read guide 4 before you run anything."),
  F("The whole", "project", "Open its main page", "Click the Code button above the files", "Choose Download ZIP"),
  T("one", "Then on", "your Mac", "You’ll find a {ZIP file} in your Downloads {folder}.", "Double-click it, and a normal {folder} appears. Safari may do this for you, so you might only see the {folder}."),
  F("Just one", "file", "Click the file’s name in the list", "Look at the top right corner of the file", "Click the button called “Download raw file”"),
  T("tool", "If it’s", "an app", "The Code button gives you the parts, not a finished {app}.", "Look for Releases, to the right of the {file|files}. That’s where packaged versions are, if there are any."),
  TRY({ body: ["Download {GitHub}’s practice {project}:"], steps: ["Open the address below.", "Click Code, then Download ZIP.", "Double-click the {ZIP file} in Downloads."], prompt: "https://github.com/octocat/Spoon-Knife", code: true, note: "It’s tiny, and made for practice. You can delete it afterward.", after: "Can you see the files inside?" }),
  Q("How do you get a whole {project}?", ["Email the owner", "Click Code, then Download ZIP", "Take screenshots"], 1, "Yes. You’ll get one {ZIP file}.", "Not quite. Which button is above the {file|files}?"),
  Q("You want an {app} that’s ready to use. Where do you look?", ["Issues", "Stars", "Releases"], 2, "Yes. If there are none, read the {README}.", "Not quite. Where are packaged versions kept?"),
  Q("What do you do with a {ZIP file} on a Mac?", ["Double-click it", "Print it", "Rename it"], 0, "Yes. A normal {folder} appears.", "Not quite. It needs unpacking.")
], [
  TC(null, "Getting the", "history too", "git clone https://github.com/octocat/Spoon-Knife", "In Terminal, this makes a {clone}: the {file|files} and the whole history.", "Later, git pull gets the newest changes. A {ZIP file} can’t do that."),
  Q("When is a {clone} better than a {ZIP file}?", ["When you want updates later", "When you have no computer", "Never"], 0, "Yes. It stays linked to the original.", "Not quite. What can git pull do?")
]);

lesson("github-safe", "G4", 0, "Before you run a download", "29 December 2026", [
  ["GitHub docs: repositories", GH + "repositories/creating-and-managing-repositories/about-repositories"], ["GitHub docs: other people’s code in projects", GH + "code-security/supply-chain-security/understanding-your-software-supply-chain/about-supply-chain-security"], ["Apple: opening apps safely on a Mac", "https://support.apple.com/en-us/102445"], ["Claude Code docs: security", CC + "security"]
], [
  T("missing", "Anyone can", "post there", "Anyone with an account can put a {project} on {GitHub}, so check it first.", "Looking is fine. Running someone’s program gives it access to your computer."),
  T("pair", "Who", "made it?", "Look at the owner’s name. Does the tool’s official website link to this exact page?", "A fake copy could use almost the same name."),
  T("steps", "Is it", "looked after?", "Check for recent changes, answered {issue|issues}, a clear {README} and a {license}.", "A brand-new page with a big promise is a reason to stop."),
  T("tool", "Warning", "signs", "It asks you to turn off your Mac’s protection. It wants a password for no clear reason.", "It tells you to paste a long {command} nobody explains. It says to hurry. Any one of these: stop."),
  T("one", "Get a second", "opinion", "Ask {Claude} to look through the {file|files} and explain what they do, before you run anything.", "It can miss things, so this helps but doesn’t prove it’s safe. If in doubt, leave it out."),
  TRY({ body: ["Next time you find a tool you like, ask this:"], prompt: "I found this project and I’m thinking of running it: [paste the link]. Who makes it? What would it do on my Mac? What warning signs do you see? Tell me what you couldn’t check.", note: "Replace the part in brackets with the link.", after: "Would you still run it?" }),
  Q("A {project} asks you to turn off your Mac’s protection. What do you do?", ["Turn it off quickly", "Stop", "Restart and try again"], 1, "Yes. That’s a big warning sign.", "Not quite. Why would an honest tool need that?"),
  Q("How can you tell it’s the real page and not a copy?", ["The official website links to it", "It has a nice logo", "It came first in a search"], 0, "Yes. Start from the official site.", "Not quite. Which one is hardest to fake?"),
  Q("{Claude} looked at the {file|files} and saw no problems. Is it safe?", ["Yes, completely", "Only if it said so twice", "Safer, but not certain"], 2, "Yes. It can miss things.", "Not quite. Can {AI} be wrong?")
], [
  T(null, "Programs that", "bring friends", "Some {project|projects} download other people’s code when you install them.", "So you’re trusting all of those too. Check how well the {project} is looked after first."),
  T(null, "A folder can", "carry orders", "A downloaded {project} may include a {CLAUDE.md}, {hook|hooks} or {skill|skills} written by a stranger.", "In the {terminal}, {Claude Code} asks if you trust a new {folder}. Look inside before you say yes."),
  Q("Why look inside a downloaded {folder} before you trust it in {Claude Code}?", ["It may hold instructions from a stranger", "It may be too small", "It may be in English"], 0, "Yes. {CLAUDE.md} and {hook|hooks} can come along with it.", "Not quite. What could be hidden in there?")
]);

lesson("github-upload", "G5", 0, "Your account and first upload", "29 December 2026", [
  ["GitHub docs: creating an account", GH + "account-and-profile/how-tos/account-management/creating-an-account-on-github"], ["GitHub docs: keeping your email private", GH + "account-and-profile/how-tos/email-preferences/setting-your-commit-email-address"],
  ["GitHub docs: making a repository", GH + "repositories/creating-and-managing-repositories/quickstart-for-repositories"], ["GitHub docs: adding files", GH + "repositories/working-with-files/managing-files/adding-a-file-to-a-repository"],
  ["GitHub docs: hiding your email from uploads", GH + "account-and-profile/how-tos/email-preferences/blocking-command-line-pushes-that-expose-your-personal-email-address"], ["GitHub docs: removing secrets from history", GH + "authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository"]
], [
  T("one", "Making an", "account", "Go to github.com/signup and follow the steps. A free account is enough.", "Your username is public. Pick one without your full name if you want privacy."),
  T("tool", "Lock", "it up", "Use a strong password you don’t use anywhere else.", "Then turn on {two-factor authentication} in Settings. {GitHub} strongly recommends it."),
  T("missing", "Hide your", "email", "Your email address can show up in your public history.", "Open Settings, then Emails, and turn on “Keep my email addresses private” and “Block command line pushes that expose my email”. Do this before your first upload."),
  F("Make a", "repository", "Click + at the top right, then New repository", "Name it, and choose Private to begin with", "Turn on Add README, then create it"),
  F("Add your", "files", "Click Add file, then Upload files", "Drag your files into the page", "Write a short note, then click Commit changes or Propose changes"),
  T("missing", "Never", "upload these", "Passwords, secret keys, a {file} called .env (it can hold them), or private photos and papers.", "If one slips through, change that password at once. Deleting the {file} isn’t enough, because the history keeps it."),
  TRY({ body: ["When you’re ready, not before:"], steps: ["Make your account and hide your email.", "Make a private {repository} called practice.", "Upload one harmless text {file}."], note: "You make the account yourself. Never give your password to an AI.", after: "Can you see your file on the page?" }),
  Q("What should you do before your first upload?", ["Post your phone number", "Make your email private", "Pay for a plan"], 1, "Yes. Your history can show it.", "Not quite. What could people see in your history?"),
  Q("Which {file} is fine to upload?", ["A list of passwords", "A .env file", "A web page about recipes"], 2, "Yes. There’s nothing secret in it.", "Not quite. Would you show that to a stranger?"),
  Q("You uploaded a password by mistake. What comes first?", ["Change the password", "Delete the file and relax", "Hope nobody saw it"], 0, "Yes. The history may still show the old one.", "Not quite. What makes the old password useless?")
], [
  T(null, "Size", "limits", "In the browser, each {file} can be up to 25 MB, and you can add up to 100 at a time.", "Bigger {file|files}, up to 100 MB, need {Git}. Keep videos somewhere else."),
  T(null, "Going from", "private to public", "Before you make a {repository} public, check every {file} and the whole history for secrets.", "Once it’s public, others can copy it. Making it private again doesn’t take back their copies."),
  Q("You made a {repository} public for an hour, then private again. Is it secret now?", ["Yes, fully", "Someone may already have a copy", "Only at night"], 1, "Yes. Check everything before you make it public.", "Not quite. What could happen in an hour?")
]);
