# Platform notes

skill-smith's core is the open **AgentSkills format**: a folder with a `SKILL.md` whose YAML frontmatter carries only `name` and `description` — the universally supported fields. Any platform that reads this format (Claude Code, Claude.ai, Codex CLI, OpenClaw, Gemini CLI, Cursor, and others) can load the methodology: the seven steps, the glossary, the agents/ rubrics. What varies by platform is the **instrument** — how Step 4 runs are executed and how Step 6 trigger tuning works. This file maps each.

Read this file when: running on a platform other than Claude Code, or preparing skill-smith for distribution to a new platform.

## Capability tiers

Rather than memorizing platforms, check three capabilities and degrade accordingly:

| Capability | If present | If absent |
|---|---|---|
| Parallel subagents | Step 4: spawn with-skill + baseline runs together | Run test prompts serially, yourself, one at a time — same verdict table, weaker isolation |
| Scriptable agent CLI (`claude -p` or compatible) | `run_eval.py` / `run_loop.py` / `improve_description.py` work; set `AGENT_CLI=<binary>` if the CLI is not `claude` but accepts `-p`-style prompting | Skip automated trigger optimization (Step 6); tune the description manually against the should/should-not-trigger list and observe live triggering |
| Python runtime | All scripts/ available | Harness unavailable: run and grade manually per Step 4's fallback; validation by eyeball against `references/schemas.md` |

## Per-platform mechanics

**Claude Code** — full instrument. Subagents, `claude -p`, browser for eval-viewer. Install: folder into `~/.claude/skills/`. Everything in this package works as written.

**Claude.ai / Cowork** — no `claude -p`; Claude.ai lacks subagents (Cowork has them). Follow the serial fallback in Step 4; skip Step 6 automation. `.skill` upload gives a Save-skill button.

**Codex CLI** — reads AgentSkills SKILL.md. No `claude -p`; `AGENT_CLI` may work if a compatible prompt-mode exists in your version — verify before relying on it. Otherwise serial fallback. Trigger mechanics differ from Claude's, so Step 6's trigger evals measured under Claude do not transfer: re-observe triggering natively.

**OpenClaw** — reads AgentSkills SKILL.md; skills live in the workspace `./skills/` directory (workspace-level overrides installed versions). Frontmatter beyond name/description (e.g. `requires`) is OpenClaw-specific and not needed here. No Claude-style trigger-command mechanism: Step 6 is manual. Security note: only install skill-smith from your own repo, never from a public registry copy you haven't diffed.

**Other AgentSkills readers (incl. platforms not listed here, e.g. WorkBuddy-class internal agents)** — assume methodology-only until proven otherwise: SKILL.md + glossary + agents/ rubrics load fine; treat all of scripts/ as optional tooling. Verify the three capabilities above, then slot the platform into the right tier. If the platform cannot read SKILL.md at all, the folder still works as plain documentation for a human skill author.

## Platform-specific vocabulary caveats

Two glossary terms describe *Claude's* invocation mechanics: `disable-model-invocation` (user-invoked skills) and description-driven autonomous triggering. Other platforms have different invocation surfaces (explicit slash-commands, always-on skill lists, semantic search over registries). The *concepts* — context load vs cognitive load, the description as a context pointer — transfer; the *mechanics* do not. When writing a skill for platform X, do Step 0 against X's actual invocation surface, not Claude's.

## Distribution rule

Ship skill-smith as a **plain folder** (git repo or zip of the directory). The `.skill` container is a Claude-only convenience — generate it with `scripts/package_skill.py` when targeting Claude, but never make it the canonical artifact.
