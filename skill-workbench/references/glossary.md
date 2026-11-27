# Glossary

The vocabulary skill-smith thinks with. Trimmed and vendored from `writing-great-skills` (GLOSSARY.md); definitions condensed to what skill-smith's process uses. The root virtue is **Predictability** — every other term is a lever on it.

## Predictability

The degree to which a skill makes the agent behave the same *way* on every run — the same process, not the same output. A brainstorming skill should *predictably* diverge: its tokens vary, its behaviour doesn't. Cost and maintainability are symptoms of it, not rivals.

## Invocation

**Model-invoked** — a skill that keeps its `description`, so the agent can fire it autonomously and other skills can reach it (the human can still type its name). Pays permanent **context load** for that discoverability.

**User-invoked** — `description` stripped (`disable-model-invocation: true`): only the human typing its name can invoke it; no other skill can. Zero context load; spends **cognitive load** instead.

**Context load** — the cost a model-invoked skill imposes on the agent's context window: its description, always loaded, spending tokens and attention. The brake on splitting into more model-invoked skills.

**Cognitive load** — the cost a user-invoked skill imposes on the human, who must remember it exists and when to reach for it. Not a cost to minimise: it is the price of human agency. Spend it where human judgement matters. The brake on splitting into more user-invoked skills.

**Router skill** — a user-invoked skill that names your other user-invoked skills and when to reach for each, so the human remembers one skill instead of many. It can only hint, never fire them.

**Description** — the skill's machine-readable trigger and its one always-loaded **context pointer**. Its presence *is* the invocation axis: keep it and the skill is model-invoked; delete it and only the human can reach the skill.

**Context pointer** — a reference held in context that names out-of-context material and encodes the condition for reaching it. Its *wording*, not its target, decides when and how reliably the agent reaches. A must-have target behind a weakly worded pointer is a variance bug: sharpen the wording first; inline only if that fails.

## Information hierarchy

**Information hierarchy** — a skill's content ranked by how immediately the agent needs it: steps (in-file, primary) → reference in-file → reference disclosed behind a context pointer. When a skill has steps, in-file reference that should be disclosed buries them and turns attending to them into a coin-flip — a variance lever, not just legibility.

**Steps** — the ordered actions the agent performs; when present, the primary tier. Every step ends on a **completion criterion**. Not every skill has steps: all-steps, all-reference, and mixed are all legitimate.

**Reference** — material consulted on demand: definitions, rules, facts, examples, conditional instructions. The prime candidate for progressive disclosure.

**Progressive disclosure** — moving reference down the ladder, out of SKILL.md and behind a context pointer, so the top stays legible. Licensed by **branching**: inline what every branch needs; disclose what only some branches reach.

**Branch** — a distinct way a skill can be invoked, so different runs take different paths through it. The disclosure test, and the unit of the description's trigger list.

**Co-location** — keeping what the agent needs at once in one place: a concept's definition, rules, and caveats under a single heading, not scattered. The hierarchy ranks how far *down* a piece sits; co-location decides what sits *beside* it.

## Steering

**Leading word** — a compact concept already living in the model's pretraining that the agent thinks with while running the skill (e.g. *audit*, *tracer bullets*, *relentless*). Repeated as a token, never as a sentence, it anchors a region of behaviour in minimal tokens by recruiting priors. In the body it anchors execution; in the description it anchors invocation. Coining your own word recruits no priors — reach for an existing word first.

**Completion criterion** — the condition telling the agent a unit of work is done. Two independent axes make it a lever: **clarity** (can the agent tell done from not-done?) resists premature completion; **demand** (how much it requires — "every modified model accounted for" vs "produce a change list") sets the legwork, and binds flat reference just as it binds steps. The strongest criteria are both checkable and exhaustive.

**Legwork** — the digging the agent does within a step: reading files, exploring, getting what it needs rather than offloading to the user. Never written as its own step; raised by a demanding criterion or a strong leading word; goes thin when demand is missing or completion is rushed.

**Post-completion steps** — the steps after the current one. Visible, they pull the agent toward premature completion; the defence is to hide them by splitting the sequence — across a real context boundary, or hiding clears nothing.

## Failure modes

**Premature completion** — ending the current step before it is genuinely done, attention slipping to *being done*. A tug-of-war: visible post-completion steps pull forward; the criterion's clarity resists. Cure in order: sharpen the criterion first (cheap, local); split the sequence only if the criterion is irreducibly fuzzy *and* the rush was actually observed.

**Duplication** — the same meaning in more than one authoritative place (violating **single source of truth**: each meaning lives in exactly one place, so a behaviour change is a one-place edit). Costs maintenance and tokens, and inflates the meaning's rank on the ladder. The accidental inverse of a leading word, which repeats a *token* on purpose, never the meaning. Copies across a maintenance boundary (vendoring) are version-pinning, not duplication.

**Sediment** — stale layers that settle because adding feels safe and removing feels risky. The default fate of any skill without a pruning discipline.

**Sprawl** — a skill simply too long, even when every line is live and unique. Costs readability, maintainability, tokens. Cure: the ladder — disclose reference, split by branch or sequence.

**No-op** — a line the model already obeys by default: you pay load to say nothing. The test: does it change behaviour versus the default? Model-relative, not reader-relative — settled by running the skill, not by debate. A leading word too weak to beat the default is a no-op; the fix is a stronger word (*be thorough* → *relentless*), not a different technique.

**Relevance** — whether a line still bears on what the skill does. Lost by never bearing on the task, or by going stale. Distinct from no-op: relevance asks whether a line bears on the task; no-op asks whether it changes behaviour.
