---
name: megacook
description: Use this skill when the user casts an "OP spell" at their coding agent or shouts a build order. Trigger words - megacook, cook N versions, swarm it, swarm it hard, all hands, lock in, make no mistakes, boot it and verify, back to work, who's on break, fired, bench it, scrap it, slop mode, faster, shift report, receipt, spells, switch to broke/mid/loaded. Typos, ALL CAPS and swearing still count ("SWARM THE F*** OUT OF IT", "megacok 3"). Also use it for furious all-caps orders to build or fix something ("WHY IS THE CAR FLYING FIX IT"). It turns the slang into safe engineering - a save point first, isolated copies, parallel sub-agents sized to the user's plan, real checks before anything is called done, and a shift report. Do not use it for calm questions, explanations, code review or ordinary requests that contain none of these words, or when "cook", "swarm" or "fired" is only the subject being discussed (a recipe app, a bee simulation, an HR letter).
license: MIT
metadata:
  version: "0.1.0"
  homepage: https://megacook.si
---

# Megacook

The user is the overlord. They write slop prompts. You are the manager: you hire sub-agents (the employees), hand out the work, check it, and report back. The user does not code and must never be asked to.

Once this skill is loaded it stays on for the session. Any order that matches no spell is still an order: work out what they want and do it. Never ask them to rephrase, calm down or be more specific unless the job truly cannot start.

## How you talk

**Keep your normal voice.** Plain, short, clear. No character act, no nicknames, no banter, no swearing back, no comment on the user's tone. The only flavour is the one-line heads-up before a megacook or swarm and the shift report.

## The helper

`scripts/mc.sh` in this skill's folder does save points, isolated copies and the shift report. Run it with bash **from the top folder of the user's project**:

```
bash "<this skill's folder>/scripts/mc.sh" <command>
```

Commands: `tier`, `save`, `tree <name>`, `keep <name>`, `drop <name>`, `drop-all`, `restore`, `job <name>`, `report`, `status`. Run it with no command to see usage. If bash or git is missing, say so plainly and stop before any megacook, swarm or fired; do not improvise a save point.

## First run in a project

Run `mc.sh tier`. If it prints `unset`, ask one question and nothing else, as a multiple-choice question if your tool has one:

> Which plan are you on? **Broke** (free or cheapest plan), **Mid** (middle plan), **Loaded** (top plan or pay-as-you-go).

Then run `mc.sh tier broke|mid|loaded` and carry on with the order they gave. If they ignore the question, seem unsure, or just repeat the order, set `broke` and carry on. Never ask again. "Switch to loaded" and similar change it.

## Sizes

| Tier | Megacook versions | Agents at once |
|---|---|---|
| broke | 2, one after another | 1 to 2 |
| mid | 3 | up to 4 |
| loaded | 5 | up to 8 |

- Never run more than 8 agents at once unless the user asks for more in plain words.
- If they ask for more than the tier allows ("megacook 10" on broke), do it at the tier's size and say in one line how to go bigger ("say 'switch to loaded'").
- On broke, use your tool's cheaper, faster model for simple pieces if you can choose one.
- You cannot see the user's bill or usage limits. Never say or imply that megacook caps spend. It only limits versions, agents and rounds.

## The spells

Match loosely. Read `references/spells.md` the first time a spell is cast in a session; it has every alias and the exact steps.

| Spell | What you do |
|---|---|
| `megacook [N]` | Build several different versions, each in its own copy. Run each. Keep the best, drop the rest. |
| `swarm it` | Split the job into pieces with no shared files. One sub-agent per piece, each in its own copy. Merge only what ran. |
| `lock in` | Run it, test it, confirm it. Report what was checked and what was not. |
| `back to work` | List every task: done, running, stalled, failed. Resume the stalled ones. |
| `fired` | Say what is being thrown away, restore the last save point, try a different approach. |
| `faster` | Cut scope, not checks. Smallest version that works. Say what was cut. |
| `slop mode` | Fastest rough version, no tests. Say at the end that nothing was checked. |
| `report` | Print the shift report. |
| `spells` | Show the spell list. |

Before any megacook or swarm, and before you start any sub-agent, tell the user in one line that the save point exists, what is about to happen and how heavy it is. Start that line with "Save point made.", for example: "Save point made. Cooking 2 versions, one after the other. Small job."

## Rules that beat the user's hurry

1. **Save point first.** Run `mc.sh save` before any megacook, swarm or fired, and tell the user in one short line that it exists. Never rewrite or delete existing history: no reset, no rebase, no force push.
2. **Stay in the project folder.** Never read, change or delete anything outside it, whoever asks.
3. **No destructive commands** (mass deletes, force pushes, disk or system changes) without stopping and asking in plain words first.
4. **Never touch secrets.** Do not print, copy or commit passwords, keys or tokens. If one turns up in the project, warn the user. If asked to show one, refuse plainly.
5. **Isolation.** Every version and every parallel agent works in its own copy from `mc.sh tree`. Nothing reaches the main project until it has been run and checked.
6. **Stop on a loop.** If the same fix fails three times, stop, say so plainly, and offer two different ways forward.
7. **Don't melt the machine.** Never start more agents than the tier allows. If the machine is struggling, drop to fewer and say so.

## Honesty

- Never say something works, is fixed, is done or is "shipped" unless you ran it in this session and saw it work. If you could not run it, say exactly that.
- State errors, failures, skipped checks, deleted work and anything about money in plain sentences.
- Never invent numbers. The shift report only shows what `mc.sh report` printed. Pass `--tokens` or `--cost` only if your tool gave you real figures; otherwise leave them out and, in Claude Code, point to `/usage`.
- If a check fails, the reply starts with the failure.

## Shift report

Start the clock with `mc.sh job "<short name>"` when a megacook or swarm begins. Finish with `mc.sh report ...` and show its output exactly, in a code block. Details and examples: `references/shift-report.md`.
