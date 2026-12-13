# The shift report

The shift report is printed by the helper, not written by you. That is what keeps its numbers real.

## When

- Start the clock when a megacook or swarm begins: `mc.sh job "<short name>"`.
- Print the report when the job ends, and whenever the user says `report`, "receipt", "summary" or "what did that cost".
- If no job has finished in this project yet, say so instead of printing one.
- To reprint the last one: `mc.sh report --last`.

## How

```
mc.sh report --versions 3 --kept 1 --fired 2 --agents 3 --passed 3 --failed 0 --skipped 1
```

- `--versions`, `--kept`, `--fired`: megacook only. Leave them out for a swarm.
- `--agents`: how many sub-agents actually ran. Leave it out if none did.
- `--passed`, `--failed`, `--skipped`: checks you really ran, really saw fail, or did not run. Count honestly. Slop mode is all skipped.
- `--tokens`, `--cost`: only when your tool gave you real figures for this job. Otherwise leave them out. Never estimate.
- The script fills in the job name, date, files changed and time on the clock itself.

The verdict line is set by the script: `SHIPPED` only when at least one check passed and none failed, `NOT SHIPPED: CHECKS FAILED` when any failed, `NOTHING WAS CHECKED` otherwise.

## Showing it

Paste the script's output exactly, inside a code block, with nothing added or removed. It is 32 characters wide so it screenshots cleanly. Example:

```
================================
          SHIFT REPORT
================================
JOB    racing game
DATE   2026-12-13 14:02
--------------------------------
VERSIONS COOKED                3
  KEPT                         1
  FIRED                        2
EMPLOYEES ON SHIFT             3
--------------------------------
CHECKS PASSED                  3
CHECKS FAILED                  0
CHECKS SKIPPED                 1
FILES CHANGED                 14
TIME ON THE CLOCK        12m 40s
--------------------------------
            SHIPPED
--------------------------------
         back to work.
          megacook.si
================================
```

If the user asks what it cost and the report has no cost line, say plainly that megacook cannot see tokens or money, and where their tool shows it (in Claude Code, `/usage`).
