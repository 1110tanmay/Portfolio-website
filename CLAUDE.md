# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev`: Vite dev server. It doesn't run `/api`, so typed chat questions show Martha's fallback reply.
- `npm run build`: production build into `dist/` (gitignored). Vite copies `public/` as is.
- `npm run preview`: serve the built `dist/`
- `npm run lint`: ESLint (flat config). `api/` gets Node globals. `public/site` is ignored on purpose: it is compact, finished code whose scripts share globals.

There is no test suite and no TypeScript. `README.md` is the untouched Vite template. The `.venv/` directory is not used by the site.

## Architecture

A single-page portfolio in **plain HTML, CSS and JavaScript**: beige handmade paper, dark green and an animated cat called Martha. Don't port it to React, redesign it or rewrite the copy unless asked. The scripts depend on running once, in order, on a page that already exists.

- **`index.html`**: the whole page and nearly all of its copy. Order: first screen → Clinavis (`#work`) → timeline (`.trail`, one `.stop` per project) → `#how` → `#inside` (system diagrams) → `#skills` → `#education` → `#news` → `#contact`.
- **Script order matters**, without `type="module"`: `martha.js`, `app.js`, `story.js`, `shots.js`.
  - `public/site/martha.js`: defines the global `Martha`: drawing, moods, petting, speech bubble and walking gaits.
  - `public/site/app.js`: the moving code on the first screen, the chat, and the contact letter with its handwriting and pen.
  - `public/site/story.js`: the timeline, Martha's position and speed (`RUN` and `WALK` set how fast someone must scroll before she runs), the code panel and the system diagrams.
  - `public/site/shots.js`: every screenshot slideshow, the Clinavis reader tabs and the enlarged view. A frame is `[data-ms]`; to add a screenshot, add an `<img>` to its `[data-track]`. `data-r` ties a Clinavis image to a tab, and `data-full` gives a different image for the enlarged view. An `a.plan` link (the architecture diagrams in `#inside`) opens in the same view.
  - They talk through window events: `story.js` fires `stop` (its `detail` is a key of `QA`, or null) and `rest`, and `app.js` uses them to choose and show Martha's question.
- **Styles**: `base.css` (colour variables, first screen, chat), `story.css` (every other section), `martha.css`. `.slip>*` in `story.css` sets `position:relative` on every child of the letter, so an absolutely positioned child needs a `.slip .x` rule.
- **`api/martha.js`**: Vercel server function that sends typed questions to Groq.
- **Reduced motion**: nothing moves by itself. Check this after changing any animation.
- **Phone**: the "How I work" nav link is hidden below 560px on purpose.
- **`og:image`** in `index.html` is an absolute URL. Update it if the domain changes.
- **`src/` is the retired React site.** Nothing loads it. It stays until Tanmay approves the new design; then remove it, with the packages only it uses, in a separate commit.

## Facts

Facts must come from the resume or the user: never invent any. Each fact can live in up to four places, so change all of them: `index.html` (including the meta tags), `QA` in `app.js`, `PROMPT` in `api/martha.js`, and the text inside `public/site/og.jpg`, which is a 1200×630 screenshot of the first screen. Until launch, the old site on `main` needs the same change in `src/`.

Confirmed by the user on December 31, 2026: 3.9 CGPA, 3.8 years of experience, start date January 11, 2027, 20+ Atlas contributors, and "Software Developer (Contract)" for the 2025 ASU role. For CSE 360 he did the MVC redesign and designed the AI system *with the professor*: don't say he built it alone. After January 11, 2027 the start date needs rewording.

**Local AI agents** is left out until the user sends the details. Then add:
1. A timeline stop at the comment in `index.html`, copying the Elder Abuse Atlas stop, with `id="agents"`. Update the starting text in `.when`, which shows the first stop.
2. A third system in `#inside`: a button in `.picks` before "Play it again", and a six-step `.system` block with `data-s="agents"`, copying Smart Heat Tracker.
3. An `agents` entry in `QA` and a line in `PROMPT`.

## Chatbot (Martha, Groq free tier)

- Ready-made questions have fixed answers in `QA` and need no key. Typed questions go to `/api/martha`, which needs `GROQ_API_KEY`. Without it the function returns 500 and Martha says she lost her train of thought.
- **`GROQ_API_KEY` is not set up yet.** The user chose to handle keys later. Never put a Groq key in browser code, or in a variable starting with `VITE_`, which Vite inlines into the bundle.
- **Still to do for keys:** the old React site exposes its `VITE_GROQ_API_KEY` to every visitor. The Vercel key and the local `.env` key are different, and both need deleting at Groq. Then add a new `GROQ_API_KEY` in Vercel (Preview and Production), remove the old variable, and add a rate limit for `/api/martha` in Vercel's Firewall.
- Models are tried in order (`MODELS` in `api/martha.js`), because Groq rate-limits each one separately. If Martha only gives the fallback once a key exists, check that the models still exist: `GET https://api.groq.com/openai/v1/models`.
- `gpt-oss` reasoning tokens count toward `max_tokens`. Replies must be plain text, because the chat shows raw text.
- The function only accepts requests whose `Origin` matches its own host.

## Contact form (Web3Forms)

- The letter (`#note`) POSTs to Web3Forms using `FORM_KEY` at the top of `public/site/app.js`, and Web3Forms delivers to the user's inbox. The visitor's email becomes the reply-to. The access key is public by design. A hidden `botcheck` checkbox acts as a honeypot.
- The free plan **rejects server-side requests** (curl or Node return 403, "Use our API in client side"). It also rejects headless Chrome's default `HeadlessChrome` user agent. To test, submit from a browser page, or from headless Chrome with a normal `--user-agent`. Every successful test sends a real email to the user, so keep tests rare and label them `[TEST]`.

## Deployment

- The site is hosted on Vercel (tanmayshelar.vercel.app) through its GitHub integration with `origin` = `github.com/1110tanmay/Portfolio-website`. There is no Vercel CLI or `vercel.json`, so deploying means pushing to GitHub. Vercel serves `main` about 30 seconds after a push.
- **The new design is on the `new-design` branch** until Tanmay approves its Vercel preview. Don't merge it into `main` or push it there before that.
- **For everything else, commit directly on `main` and push `main`**: `git push origin main`. The user asked for this in November 2026. The `upgrade` branch was used earlier and is no longer the working branch. The user prefers small commits that go straight to the live site.
- Git auth uses the macOS Keychain HTTPS credential, and there are no SSH keys. The repo owner is the GitHub account `1110tanmay`.
  - **Expired sign-in:** a push fails with "Invalid username or token" or "could not read Username". The user has to sign in again from their own terminal (a personal access token as the password) or through VS Code's Sync.
  - **Wrong account:** "Permission to 1110tanmay/Portfolio-website.git denied to tshelar" (403) means Keychain holds credentials for a different GitHub account (`tshelar`). The user must sign in as `1110tanmay`.
  - Claude cannot do either non-interactively.
- Verifying layout: headless Chrome won't render windows narrower than about 500px. To check phone width, load the site inside a 390px `<iframe>` and screenshot that.
