# megacook

You are the overlord. Your job is to write slop prompts. The AI's job is everything else.

Megacook is a free skill for AI coding tools. You yell things like `megacook`, `swarm it` and `fired`. It turns them into real, safe engineering: a save point before anything risky, isolated copies for every version, sub-agents sized to the plan you can afford, real checks before anything is called done, and a shift report at the end.

It does not change how the AI talks. It changes what the AI understands.

## Install (Claude Code)

Inside Claude Code, type:

```
/plugin install megacook --marketplace megacook/megacook
```

Then yell at it:

```
megacook a racing game
```

The first time, it asks which plan you are on. Answer, or ignore it and it assumes you are broke.

<details>
<summary>Other ways to install</summary>

**Older Claude Code** (before 2.1.275), two lines:

```
/plugin marketplace add megacook/megacook
/plugin install megacook@megacook
```

**By hand:** download this repo and copy the `skills/megacook` folder to `~/.claude/skills/megacook` (all your projects) or `.claude/skills/megacook` inside one project.

**Chat apps with no coding tool:** paste the block from [paste-in.md](paste-in.md) into your custom instructions.

</details>

## OP spells

Typos, caps lock and swearing all work.

| Yell this | It does this |
|---|---|
| `megacook` / `megacook 3` | Builds several different versions, runs each, keeps the best, bins the rest |
| `swarm it` / `swarm it hard` | Splits the job between sub-agents working at the same time, no two on the same file |
| `lock in` / `make no mistakes` | Runs it and tests it, then tells you what was checked and what was not |
| `back to work` | Lists what is done, running, stalled or failed, and restarts the stalled |
| `fired` / `scrap it` | Throws the current attempt away, goes back to the save point, tries something different |
| `faster` | Cuts scope, not checks |
| `slop mode` | Fastest rough version. Nothing is checked, and it says so |
| `report` / `receipt` | Prints the shift report |
| `spells` | Shows this list |

Anything else you shout ("WHY IS THE CAR FLYING FIX IT") is treated as an order and done.

## How big it cooks

| You said | Versions per megacook | Agents at once |
|---|---|---|
| Broke (free or cheapest plan) | 2, one after another | 1 to 2 |
| Mid | 3 | up to 4 |
| Loaded (top plan or pay-as-you-go) | 5 | up to 8 |

Say `switch to loaded` (or `mid`, or `broke`) to change it.

**Megacook cannot see your bill or your usage limits, and it does not cap your spend.** It only limits how many versions, agents and rounds it runs. More agents use your plan up faster.

## What it will not do

- Start a megacook, swarm or `fired` without making a save point first.
- Touch anything outside your project folder.
- Print, copy or commit your passwords and keys.
- Tell you something works when it has not run it.
- Make up token counts or costs on the shift report.

**These rules only apply once megacook is switched on.** The first spell you cast in a session switches it on, and it stays on for that session. Before that, your AI tool behaves the way it always does, and megacook is not protecting anything.

## What it does to your project

- Uses git for save points. If your project has no git, it sets it up.
- Save points are ordinary commits called "megacook save point", with a tag. It never rewrites or deletes your history.
- Keeps its settings and working copies in a `.megacook/` folder, which is left out of your commits.
- Needs `git` and `bash`. On Windows, Git for Windows provides both.

## Which tools it works in

| Tested and working | Should work, untested | Known not to work |
|---|---|---|
| Claude Code | OpenAI Codex, Grok Build (was Cursor), Antigravity (replaced Gemini CLI), GitHub Copilot, OpenCode, Windsurf, Amp, Goose, Cline, Zed | None found yet |

"Should work" means the tool's own documentation says it loads skills in this format. The install commands have been run and work, but nobody has used megacook inside those tools yet. Every test and its result is in [TESTING.md](TESTING.md).

## Not affiliated

Megacook is not affiliated with, endorsed by or connected to any streamer or AI company.

## Licence

MIT. See [LICENSE](LICENSE).
