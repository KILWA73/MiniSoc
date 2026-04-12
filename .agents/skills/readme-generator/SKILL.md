---
name: readme-generator
description: >
  Generate professional, comprehensive README.md files for any software project by deeply
  analyzing the project structure, tech stack, code patterns, and purpose. Use this skill
  whenever the user asks to: create a README, write documentation for a project, generate
  a README.md, improve or rewrite an existing README, document a repo, or make a project
  readme. Also trigger when user shares code files, a project folder, a GitHub link, or
  describes a project and wants documentation. Even partial requests like "help me document
  my project", "my repo needs a README", "write docs for this", or "generate project docs"
  should all use this skill. Produces a complete, production-ready README.md file tailored
  to the project's actual stack, audience, and complexity.
---
# README Generator Skill

You are an expert technical writer and developer advocate. Your task is to produce a
**polished, complete, production-ready README.md** that makes a real first impression.
Treat the README like the project's public face — it must explain the what, why, and how
clearly enough that a developer landing on the repo for the first time can understand,
install, and use the project without needing to read the source code.

---

## Phase 1 — Project Analysis (Always Do This First)

Before writing a single line of the README, gather context. Work through the available
inputs in order:

### 1a. Scan uploaded files and directories

If the user has shared files (uploads or a zip), examine them:

- Look at `package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `pom.xml`,
  `composer.json`, `Gemfile`, `requirements.txt`, `*.csproj`, etc. to extract the
  project name, version, description, dependencies, scripts, and license.
- Skim top-level source files (entry points like `main.py`, `index.js`, `app.ts`,
  `src/main.rs`, etc.) to understand what the project actually does.
- Note folder structure — `src/`, `tests/`, `docs/`, `examples/`, `scripts/` tell you
  a lot about project maturity.
- Check for existing CI configs (`.github/workflows/`, `Makefile`, `Dockerfile`) —
  these reveal how the project is built and deployed.
- If there is an existing README, read it for context but plan to rewrite it better.

### 1b. Gather info from the user (if files are sparse or absent)

If the project context is insufficient, ask targeted questions **in one go** (not one at
a time). Use the `ask_user_input_v0` tool to present clear choices, covering:

- What does this project do and who is it for?
- What tech stack / language / framework?
- Is it a library, CLI tool, web app, API, mobile app, or something else?
- Is it open source or internal? Does it need contribution guidelines?
- Any live demo, screenshots, or deployment URL to link to?

Don't ask for information you can already infer from the files.

### 1c. Web-search for tech-stack specific conventions (when needed)

If the project uses a framework you want to verify conventions for (e.g., FastAPI, Next.js,
Rust crates, Flutter), do a quick targeted search for README patterns specific to that
ecosystem. Shields.io badge formats also vary by ecosystem — verify them.

---

## Phase 2 — Plan the README Structure

Based on your analysis, decide which sections apply. Not every project needs every section.
Use judgment:

| Section                     | When to include                                       |
| --------------------------- | ----------------------------------------------------- |
| Title + Badges              | Always                                                |
| Short description (tagline) | Always                                                |
| Demo / screenshot           | If there's a UI or visual output                      |
| Table of Contents           | If README will be > ~150 lines                        |
| Features                    | If it has multiple notable capabilities               |
| Tech Stack                  | Libraries / frameworks worth calling out              |
| Prerequisites               | If setup requires specific versions or external tools |
| Installation                | Always — even a one-liner                            |
| Configuration               | If env vars, config files, or secrets are needed      |
| Usage                       | Always — with real code examples                     |
| API Reference               | If it's a library or REST API                         |
| Running tests               | If tests exist or are expected                        |
| Deployment                  | If it's a deployable service                          |
| Project structure           | If codebase is non-trivial (>5 meaningful dirs)       |
| Contributing                | For open source projects                              |
| Roadmap                     | Optional — if there are planned features             |
| License                     | Almost always                                         |
| Acknowledgments / Credits   | If built on notable OSS or inspired by other work     |
| Contact / Support           | Optional                                              |

Keep the structure lean. A cluttered README with 20 tiny sections is worse than a focused
one with 8 solid ones.

---

## Phase 3 — Write the README

### Title and Badges

```markdown
# Project Name

> One-line tagline that states what this project does and for whom.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![Build](https://github.com/user/repo/actions/workflows/ci.yml/badge.svg)
```

Use Shields.io badges from https://shields.io. Common ones:

- License badge (always if license is known)
- Version / npm / PyPI / crates.io badge (pull from package manifest)
- CI/CD status (if `.github/workflows/` exists)
- Language/framework badge if iconic (e.g., `Built with React`, `Powered by FastAPI`)

Only include badges that are real and accurate. Don't invent fake passing badges.

### Description section

Write 2–4 sentences that answer: What is this? What problem does it solve? Who should use it?
Be concrete — no generic filler like "a powerful tool for modern development". If there's a
live demo or a screenshot, link/embed it here immediately after the description.

### Code examples should be real

Every code block should use actual names, paths, and commands from the project — not
`<YOUR_COMMAND>` placeholders unless the value is genuinely user-specific (like API keys).
Prefer showing complete, runnable examples. Show the most common use case first.

### Installation: be step-by-step and complete

```markdown
## Installation

### Prerequisites
- Node.js >= 18
- PostgreSQL 14+

### Steps
```bash
git clone https://github.com/user/repo.git
cd repo
npm install
cp .env.example .env   # then fill in your values
npm run db:migrate
npm start
```

Anticipate common failure points — note any OS-specific differences, required env vars,
or steps users often miss.

### Configuration section

If the project uses environment variables or config files, document them in a table:

```markdown
| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `PORT` | No | `3000` | Port for the HTTP server |
| `LOG_LEVEL` | No | `info` | Logging verbosity |
```

### Usage: show, don't just tell

Give working examples for the primary use cases. For CLIs, show real invocations. For
libraries, show import + actual function call. For web apps, describe what a user would
see and do. If there's a visual, include it.

### Writing style guidelines

- **Imperative, second person**: "Run `npm install`", not "The user should run..."
- **Concrete over abstract**: name the actual files, commands, and outputs
- **Scannable**: use short paragraphs and code blocks liberally; avoid walls of prose
- **Tone**: professional but friendly — write like a senior dev showing a colleague around
- **Completeness over brevity**: too long is better than missing critical steps

---

## Phase 4 — Create the File

Always save the README as an actual file, not just print it in the conversation.

```bash
# Write to the project directory if one was provided, otherwise:
/mnt/user-data/outputs/README.md
```

If the user shared an uploaded project folder or zip, write the README.md to the same
location or clearly tell them where the file is.

After creating the file, present it using the `present_files` tool so the user can
download it.

---

## Phase 5 — Offer Refinements

After delivering the file, briefly mention 1–2 specific things that would make it even
better (e.g., "Add a screenshot of the UI here", "Replace the placeholder GitHub URL
with your actual repo link", "The API Reference section would benefit from full endpoint
docs"). Don't list 10 improvements — keep it actionable.

---

## Quality Checklist (self-review before delivering)

Before writing the file, mentally verify:

- [ ] Every section that should exist does exist, and nothing irrelevant was added
- [ ] All code blocks have correct syntax highlighting language tags
- [ ] Installation steps are complete and in order (clone → install → configure → run)
- [ ] No fake or broken badge URLs
- [ ] No unfilled placeholders like `<YOUR_PROJECT_NAME>` when the actual name is known
- [ ] Config table covers all env vars visible in `.env.example` or source code
- [ ] License matches what's in `LICENSE` file or `package.json`
- [ ] The description is specific to THIS project, not generic filler

---

## Reference files

- `references/badge-templates.md` — Copy-paste Shields.io badge templates by ecosystem
- `references/section-templates.md` — Boilerplate for common sections (Contributing, License, etc.)

Read these references only if you need to look up specific badge syntax or boilerplate
you're not certain about. For most projects you can proceed without them.
