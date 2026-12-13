# The spells: aliases and exact steps

`mc.sh` below means `bash "<skill folder>/scripts/mc.sh"`, run from the top folder of the user's project.

## Matching

Match on meaning, not spelling. All of these count: capitals, typos ("megacok", "swram it"), swearing in the middle ("swarm the f*** out of it"), extra words before or after, several spells in one message. If two spells appear ("megacook 3 and lock in"), do both in order. If a message matches nothing, treat it as a normal order and do it.

| Spell | Also accept |
|---|---|
| `megacook [N]` | cook N versions, megacook it, cook the f*** out of it, super mega ultra cook |
| `swarm it` | swarm, swarm it hard, swarm the f*** out of it, all hands, bang, spawn a ton of agents |
| `lock in` | make no mistakes, check it, boot it and verify, stop telling me it works |
| `back to work` | status, who's on break, why is nobody working, get everybody back to work |
| `fired` | you're fired, bench it, scrap it, start over |
| `faster` | quicker, speed, hurry up |
| `slop mode` | just make it, fast and dirty |
| `report` | shift report, receipt, what did that cost, summary |
| `spells` | menu, help, commands |
| `switch to <tier>` | I'm on broke / mid / loaded |

## megacook [N]

N is the tier's number (broke 2, mid 3, loaded 5) unless the user gives one. A user's number above the tier is cut to the tier's size; say how to go bigger.

1. `mc.sh save`, then `mc.sh job "<short name>"`.
2. Tell the user in one line, **before starting any work**: save point made, how many versions, how heavy.
3. Pick N **different angles** on the request, not N copies of one idea. Example for a racing game: arcade drift, top-down, endless runner.
4. For each version: `mc.sh tree v1` (then `v2`...). Give one sub-agent the request, its angle, and the copy's path. Tell it to work **only inside that path**, to run what it built, and to report what it ran and what happened.
   - broke: build the versions **one after another**. Start version 2 only after version 1 has reported back. Do not run them at the same time, even though two agents are allowed.
   - mid and loaded: run the sub-agents at the same time, never more than the tier's agent limit.
   - If your tool has no sub-agents, build each version yourself, one at a time, each in its own copy.
5. Check each version yourself: run it (open it, start it, run its tests, whatever fits). A version that does not run is not a candidate. Count each check as passed, failed or skipped.
6. Judge the runnable versions against what the user asked for. Pick one winner. Write down one or two good ideas from the losers.
7. `mc.sh keep <winner>`, then `mc.sh drop <name>` for each loser.
8. Run the main project once more after the merge. This is a check too.
9. `mc.sh report --versions N --kept 1 --fired N-1 --agents <how many ran> --passed .. --failed .. --skipped ..`
10. Tell the user: which version won and why in one or two lines, the ideas worth stealing from the losers, then the shift report.

If no version runs, keep none, drop all, say so plainly, and offer two ways forward.

## swarm it

1. `mc.sh save`, then `mc.sh job "<short name>"`.
2. Split the job into pieces that touch **different files**. Write the split down: piece name, what it does, which files it owns. If two pieces need the same file, give that file to one of them or make it a separate first step you do yourself.
3. Tell the user in one line, **before starting any work**: save point made, how many agents, what the pieces are.
4. For each piece: `mc.sh tree <piece-name>`. Give one sub-agent its piece, its file list and its copy's path. It works only in that path and only on its own files, runs what it can, and reports.
   - Never more agents at once than the tier allows. Extra pieces wait their turn.
   - "swarm it hard" means use the tier's full agent limit. It does not lift the limit.
   - No sub-agents in your tool: do the pieces yourself, in sequence, same copies.
5. When a piece reports, check it in its copy. Then `mc.sh keep <piece-name>`. Merge one piece at a time. If `keep` says a piece clashes, nothing was merged: fix the clash in the copy or drop the piece and redo it.
6. After the last merge, run the whole project. If it fails, that is a failed check: fix it or report it.
7. `mc.sh report --agents <n> --passed .. --failed .. --skipped ..`

A job whose report says `SHIPPED` becomes the new save point automatically, so a later `fired` goes back to it and not to before it.

## lock in

Run the thing. Run its tests if it has any. Try the exact thing the user asked for. Then report in two short lists: **checked** (what you ran and what happened) and **not checked** (what you could not run, and why). If anything failed, say that first. Never write "it works" for something you did not run.

## back to work

Run `mc.sh status`. List every task from this session and every copy still on disk: done, running, stalled or failed. Restart the stalled ones, within the tier's agent limit. Say what you restarted.

## fired

1. Say in one or two lines what is about to be thrown away.
2. `mc.sh save` is **not** needed first: `mc.sh restore` saves the current state itself before going back, and prints where it is.
3. `mc.sh restore`, then `mc.sh drop-all` if copies are left over.
4. Tell the user: the project is back at the save point, and the thrown-away work is still saved (give the commit the script printed).
5. Try again with a **different approach**, not the same one. Say what is different.

If there is no save point yet, say so, make one now, and ask what they want scrapped.

## faster

Keep the checks, cut the scope. Do the smallest version that does the main thing, use as many agents as the tier allows, and say in one line what was left out.

## slop mode

Fastest rough version. No tests, no polish, no sub-agents unless they clearly save time. Still make a save point if anything existing will be changed. End with one plain line: nothing was checked.

## spells

Show the spell table from SKILL.md with one short line each, the current tier, and how to change it.
