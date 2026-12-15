# Per-project adoption prompt

Copy the block below into each project's Claude Code session. It is self-contained. The one-time global work (auditing this repo, updating GSD, the global model settings) is done once from the Project Tools session, not per project.

---

```
Goal: bring this project in line with the current Project Tools standard, with as few manual checks for me as possible. Do the steps in order. Steps 1-3 are read-only: run them without asking. Before changing any settings, config or CLAUDE.md, show me one short summary of the exact changes and wait for my yes. Source of truth: D:\Dev\MySkills\Project Tools (GitHub shadowtor/project-tools), especially skills/project-starter (SKILL.md and references/*.md) and skills/ux-details-builder/references/design-rules.md. Read them fresh; don't rely on memory. Tell me anything you could not verify.

1. Setup scan. Run the claude-code-setup skill (claude-code-setup:claude-automation-recommender) on this project. Report its 1-2 suggestions per category, and mark any that project-starter already covers.

2. Instruction audit. Audit this project's CLAUDE.md, .claude/ files and any project-local skills against the checklist at https://github.com/anthropics/skills/blob/main/skills/claude-api/shared/prompt-audit.md (target model: the current Claude 5 family). Report instructions that are stale, contradict each other or no longer fit the model. Don't just shorten. Where CLAUDE.md is long, propose splitting it by topic into small files it links to (for example Process rules, Design, Security, Testing), and compare it with project-starter's references/claude-md-template.md.

3. Design check. Find out whether this project has a design system and brand guidelines (tokens, components, type, colour, motion, voice). Report what exists. If either is missing, plan to create them: base the system on the component system named in project-starter's references/stack.md and theme it lightly; follow ux-details-builder's design-rules.md. Record the rule "when a new element is needed, add it to the design system first, then use it" in CLAUDE.md. Then create one review phase (a GSD phase if this project uses GSD) that: checks the existing UI against the design system and design-rules.md, creates or fills the design system and brand guidelines, and fixes the gaps. Run the UI review as CLAUDE.md describes: Hallmark loop, then one design critique, at the viewport matrix, in light and dark.

4. Workflow settings (show me the diff first):
   a. GSD models. In this project's GSD config, set the orchestrator and planning agents to Opus (the main chat, gsd-planner, gsd-roadmapper, gsd-phase-researcher and similar), the executor (gsd-executor) to Sonnet, and the verifier agents (gsd-verifier, gsd-plan-checker) to Haiku, using per-agent model_overrides with full model IDs as references/model-profiles.md in the GSD install describes. Update the "Model allocation" block in CLAUDE.md to match. Flag it if the verifier on Haiku gives a doubtful result on this project, and recommend Sonnet for it there.
   b. Goal-driven automation. When running GSD phases, use Claude Code's /goal command so the work runs until a measurable end state is met. Write each phase's goal as one checkable condition plus the check (for example "all plan tasks done, tests exit 0, build exits 0, git status clean, VERIFICATION.md says passed"). One goal per phase. You have the tools to test it yourself (shell, Playwright or the browser pane, test environment); do the checks yourself instead of handing them to me. I will sign in to systems and create API keys you don't have, but only test keys: never ask for or use production secrets (production values go through Coolify; dev/test secrets through Infisical as CLAUDE.md says). Tell me exactly which test keys or logins you still need and where to add them, then continue with everything else. For production steps, stop and ask me.
   c. Fewer things on by default. List the MCP servers, plugins and skills enabled for this project and what each one costs per turn. Propose a minimal set for this project in .claude/settings.json (enabledPlugins, enabledMcpjsonServers/disabledMcpjsonServers), keep the rest off, and note how to turn each back on when a task needs it. Don't change my global settings.

5. Report. Give me: what you found, what you changed, what you skipped and why, and the list of test keys or logins I need to provide. Keep it short. Do not start building features until I approve the summary in step 4.
```

---

Notes for whoever maintains this file:
- Step 4a overrides the "mid-tier model for routine work" line in `claude-md-template.md`; update that template once after the first project proves it.
- `/goal` needs Claude Code 2.1.139 or newer. A small model (Haiku by default) judges the condition each turn, so the condition must be something the session's own output can show.
