# Per-project adoption prompt

Copy the block below into each project's Claude Code session. It is self-contained. The one-time global work (auditing this repo, updating GSD, the global model settings) is done once from the Project Tools session, not per project.

---

```
Goal: bring this project in line with the current Project Tools standard, with as few manual checks for me as possible. Do the steps in order. Steps 1-3 are read-only: run them without asking. Before changing any settings, config or CLAUDE.md, show me one short summary of the exact changes and wait for my yes. Source of truth: D:\Dev\MySkills\Project Tools (GitHub shadowtor/project-tools), especially skills/project-starter (SKILL.md and references/*.md) and skills/ux-details-builder/references/design-rules.md. Read them fresh; don't rely on memory. Tell me anything you could not verify.

Scope: a full UI overhaul and reworking the system are in scope and welcome, including swapping the search engine, UI packages or backend infrastructure for the Project Tools standard (stack.md and its reference files), even where the current setup works. The goal is consistency across all my projects, so the same tools and patterns are used everywhere and the knowledge in each area compounds. Plan swaps as GSD phases, one per area, each with a migration path and rollback; propose them in your step 5 report, ranked by value. Keep a current choice only when stack.md names a documented reason (a hard requirement, a licence or platform limit) and record that reason in CLAUDE.md. Test migrations on dev or test data first. Anything that touches production data, DNS, billing or live secrets stops for my approval.

1. Setup scan. Run the claude-code-setup skill (claude-code-setup:claude-automation-recommender) on this project. Report its 1-2 suggestions per category, and mark any that project-starter already covers.

2. Instruction audit. Audit this project's CLAUDE.md, .claude/ files and any project-local skills against the checklist at https://github.com/anthropics/skills/blob/main/skills/claude-api/shared/prompt-audit.md (target model: the current Claude 5 family). Report instructions that are stale, contradict each other or no longer fit the model. Don't just shorten. Where CLAUDE.md is long, propose splitting it by topic into small files it links to (for example Process rules, Design, Security, Testing), and compare it with project-starter's references/claude-md-template.md.

3. Design check. Find out whether this project has a design system and brand guidelines (tokens, components, type, colour, motion, voice). Report what exists. If `docs/design-taste.md` is missing, run the `design-taste` skill first so the design follows my approved likes and dislikes. If either is missing, plan to create them: base the system on the component system named in project-starter's references/stack.md and theme it lightly; follow ux-details-builder's design-rules.md. Record the rule "when a new element is needed, add it to the design system first, then use it" in CLAUDE.md. Then create one review phase (a GSD phase if this project uses GSD) that: checks the existing UI against the design system and design-rules.md, creates or fills the design system and brand guidelines, and fixes the gaps. Run the UI review as CLAUDE.md describes: Hallmark loop, then one design critique, at the viewport matrix, in light and dark.

4. Workflow settings (show me the diff first):
   a. GSD models. The global defaults are already set in ~/.gsd/defaults.json (Opus plans and discusses, Sonnet researches and executes, Haiku verifies; gsd-code-reviewer on Sonnet), and GSD is on 1.25.0. Only check this project's .planning/config.json (models, model_overrides, model_profile) for anything that overrides them; if it does, show me and propose removing the override. Make sure the CLAUDE.md "Model allocation" block matches the template. If Haiku verifying gives a doubtful result on this project, recommend Sonnet for it here.
   b. Goal-driven automation. When running GSD phases, use Claude Code's /goal command so the work runs until a measurable end state is met. Write each phase's goal as one checkable condition plus the check (for example "all plan tasks done, tests exit 0, build exits 0, git status clean, VERIFICATION.md says passed"). One goal per phase. You have the tools to test it yourself (shell, Playwright or the browser pane, test environment); do the checks yourself instead of handing them to me. I will sign in to systems and create API keys you don't have, but only test keys: never ask for or use production secrets (production values go through Coolify; dev/test secrets through Infisical as CLAUDE.md says). Tell me exactly which test keys or logins you still need and where to add them, then continue with everything else. For production steps, stop and ask me.
   c. Fewer things on by default. List the MCP servers, plugins and skills enabled for this project and what each one costs per turn. Propose a minimal set for this project in .claude/settings.json (enabledPlugins, enabledMcpjsonServers/disabledMcpjsonServers), keep the rest off, and note how to turn each back on when a task needs it. Don't change my global settings.

   d. Release checks. If there is no readiness.config.json, set it up with the project-tools `readiness` skill (its references/setup.md), so release checks run in parallel. Ask me before the first full run: other projects may be using this computer.

5. Report. Give me: what you found, what you changed, what you skipped and why, and the list of test keys or logins I need to provide. Keep it short. Do not start building features until I approve the summary in step 4.
```

---

Notes for whoever maintains this file:
- Step 4a overrides the "mid-tier model for routine work" line in `claude-md-template.md`; update that template once after the first project proves it.
- `/goal` needs Claude Code 2.1.139 or newer. A small model (Haiku by default) judges the condition each turn, so the condition must be something the session's own output can show.
