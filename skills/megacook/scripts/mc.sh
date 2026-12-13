#!/usr/bin/env bash
# megacook helper: save points, isolated copies, and the shift report.
# Run from the top folder of the user's project:
#   bash <skill-folder>/scripts/mc.sh <command> [args]
# Needs only git and bash. Never touches anything outside the project folder.
set -euo pipefail

MC=".megacook"
WIDTH=32

die() { echo "megacook: $*" >&2; exit 1; }

usage() {
  cat <<'EOF'
megacook helper

  tier [broke|mid|loaded]   show or set the budget tier
  save                       make a save point (sets up git if the project has none)
  tree <name>                make an isolated copy at .megacook/trees/<name>
  keep <name>                merge a checked copy into the project, then remove the copy
  drop <name>                remove a copy and its branch
  drop-all                   remove every megacook copy
  restore [save-point]       put the project back to a save point (nothing is lost)
  job <name>                 start the clock on a job
  report [options]           print and log the shift report
      --versions N --kept N --fired N --agents N
      --passed N --failed N --skipped N
      --tokens TEXT --cost TEXT   (only if the tool really reports them)
  report --last              reprint the last shift report
  status                     tier, last save point, copies, current job
EOF
}

git_c() {
  if git config user.name >/dev/null 2>&1 && git config user.email >/dev/null 2>&1; then
    git "$@"
  else
    git -c user.name="megacook" -c user.email="megacook@localhost" "$@"
  fi
}

SECRET_PATTERNS=(".env" ".env.*" "!.env.example" "*.pem" "*.key" "*.p12" "*.pfx" "id_rsa*" "id_ed25519*" "credentials*.json" "*.keystore")

ensure_repo() {
  local fresh=0
  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    git init -q
    fresh=1
  fi
  [ -z "$(git rev-parse --show-prefix)" ] || die "run this from the project's top folder ($(git rev-parse --show-toplevel))"
  mkdir -p "$MC"
  local ex
  ex="$(git rev-parse --git-path info/exclude)"
  mkdir -p "$(dirname "$ex")"
  touch "$ex"
  local pat
  for pat in ".megacook/" "${SECRET_PATTERNS[@]}"; do
    grep -qxF -- "$pat" "$ex" || echo "$pat" >> "$ex"
  done
  if [ "$fresh" = 1 ]; then
    for pat in "node_modules/" ".DS_Store"; do
      grep -qxF -- "$pat" "$ex" || echo "$pat" >> "$ex"
    done
    echo "git: set up version control for this project"
  fi
}

warn_secrets() {
  local found
  found="$(git ls-files --others --ignored --exclude-standard 2>/dev/null \
    | grep -E '(^|/)(\.env(\..+)?|.*\.pem|.*\.key|.*\.p12|.*\.pfx|id_rsa.*|id_ed25519.*|credentials.*\.json|.*\.keystore)$' \
    | grep -v -E '(^|/)\.env\.example$' | grep -v '^\.megacook/' | head -5 || true)"
  if [ -n "$found" ]; then
    echo "warning: possible secret files found. They are left out of save points and copies:"
    echo "$found" | sed 's/^/  /'
  fi
}

last_save() {
  [ -f "$MC/last-save" ] || die "no save point yet. Run: save"
  cat "$MC/last-save"
}

valid_name() {
  case "$1" in
    ""|*[!a-z0-9-]*) die "copy names use lowercase letters, numbers and hyphens only: '$1'";;
  esac
}

cmd_tier() {
  mkdir -p "$MC"
  if [ $# -eq 0 ]; then
    if [ -f "$MC/settings.json" ]; then
      sed -n 's/.*"tier"[[:space:]]*:[[:space:]]*"\([a-z]*\)".*/\1/p' "$MC/settings.json"
    else
      echo "unset"
    fi
    return
  fi
  case "$1" in
    broke|mid|loaded) printf '{"tier": "%s"}\n' "$1" > "$MC/settings.json"; echo "tier: $1";;
    *) die "tier must be broke, mid or loaded";;
  esac
}

cmd_save() {
  ensure_repo
  git add -A
  if ! git rev-parse -q --verify HEAD >/dev/null 2>&1; then
    git_c commit -q --allow-empty -m "megacook save point"
  elif ! git diff --cached --quiet; then
    git_c commit -q -m "megacook save point"
  fi
  local n tag
  n=$(( $(git tag -l 'megacook-save-*' | wc -l) + 1 ))
  tag="megacook-save-$n"
  while git rev-parse -q --verify "refs/tags/$tag" >/dev/null 2>&1; do n=$((n + 1)); tag="megacook-save-$n"; done
  git tag "$tag"
  echo "$tag" > "$MC/last-save"
  echo "save point: $tag"
  warn_secrets
}

cmd_tree() {
  [ $# -eq 1 ] || die "usage: tree <name>"
  valid_name "$1"
  ensure_repo
  local base path
  base="$(last_save)"
  path="$MC/trees/$1"
  [ ! -e "$path" ] || die "copy '$1' already exists. Drop it first or pick another name."
  mkdir -p "$MC/trees"
  git worktree add -q "$path" -b "megacook/$1" "$base"
  echo "copy ready: $path (branch megacook/$1, from $base)"
}

cmd_drop() {
  [ $# -eq 1 ] || die "usage: drop <name>"
  valid_name "$1"
  local path="$MC/trees/$1"
  if [ -e "$path" ]; then git worktree remove --force "$path"; fi
  git worktree prune
  if git rev-parse -q --verify "refs/heads/megacook/$1" >/dev/null 2>&1; then git branch -q -D "megacook/$1"; fi
  echo "dropped: $1"
}

cmd_drop_all() {
  local d name
  if [ -d "$MC/trees" ]; then
    for d in "$MC/trees"/*/; do
      [ -d "$d" ] || continue
      name="$(basename "$d")"
      cmd_drop "$name"
    done
  fi
  git worktree prune
  local b
  for b in $(git for-each-ref --format='%(refname:short)' 'refs/heads/megacook/'); do
    git branch -q -D "$b"
    echo "dropped: ${b#megacook/}"
  done
}

cmd_keep() {
  [ $# -eq 1 ] || die "usage: keep <name>"
  valid_name "$1"
  local path="$MC/trees/$1"
  [ -d "$path" ] || die "no copy called '$1'"
  # Commit whatever the copy holds so the merge sees it.
  git -C "$path" add -A
  if ! git -C "$path" diff --cached --quiet; then
    git_c -C "$path" commit -q -m "megacook: $1"
  fi
  if [ -n "$(git status --porcelain)" ]; then
    die "the main project has unsaved changes. Run 'save' first, then 'keep $1' again."
  fi
  if ! git_c merge -q --no-ff -m "megacook: keep $1" "megacook/$1"; then
    git merge --abort || true
    die "'$1' clashes with the main project and was NOT merged. Nothing changed. Merge it by hand or drop it."
  fi
  cmd_drop "$1" >/dev/null
  echo "kept: $1 is now in the main project"
}

cmd_restore() {
  ensure_repo
  local tag pre
  tag="${1:-$(last_save)}"
  git rev-parse -q --verify "refs/tags/$tag" >/dev/null 2>&1 || die "no save point called '$tag'"
  git add -A
  if ! git diff --cached --quiet; then
    git_c commit -q -m "megacook: work thrown away by a restore (kept here so nothing is lost)"
  fi
  pre="$(git rev-parse --short HEAD)"
  git read-tree -u --reset "$tag"
  if ! git diff --cached --quiet; then
    git_c commit -q -m "megacook: restored to $tag"
  fi
  echo "restored to $tag"
  echo "the thrown-away work is still saved at commit $pre"
}

cmd_job() {
  [ $# -ge 1 ] || die "usage: job <name>"
  mkdir -p "$MC"
  local name="$*"
  name="$(printf '%s' "$name" | tr -d '"\\|' | tr '\n' ' ')"
  printf '%s|%s\n' "$(date +%s)" "$name" > "$MC/current-job"
  echo "job started: $name"
}

row() { printf "%-$((WIDTH - 10))s%10s\n" "$1" "$2"; }
rule() { printf '%*s\n' "$WIDTH" '' | tr ' ' "${1:--}"; }
centre() { local t="$1"; local pad=$(( (WIDTH - ${#t}) / 2 )); [ "$pad" -lt 0 ] && pad=0; printf '%*s%s\n' "$pad" '' "$t"; }

cmd_report() {
  mkdir -p "$MC"
  if [ "${1:-}" = "--last" ]; then
    [ -f "$MC/last-report.txt" ] || die "no shift report yet"
    cat "$MC/last-report.txt"
    return
  fi
  local versions="" kept="" fired="" agents="" passed=0 failed=0 skipped=0 tokens="" cost=""
  while [ $# -gt 0 ]; do
    case "$1" in
      --versions) versions="$2";; --kept) kept="$2";; --fired) fired="$2";;
      --agents) agents="$2";; --passed) passed="$2";; --failed) failed="$2";;
      --skipped) skipped="$2";; --tokens) tokens="$2";; --cost) cost="$2";;
      *) die "unknown report option: $1";;
    esac
    shift 2 || die "missing value for report option"
  done
  local v
  for v in "$versions" "$kept" "$fired" "$agents" "$passed" "$failed" "$skipped"; do
    case "$v" in *[!0-9]*) die "report counts must be whole numbers";; esac
  done

  local start="" name="(no job name)" clock="" files=""
  if [ -f "$MC/current-job" ]; then
    start="$(cut -d'|' -f1 "$MC/current-job")"
    name="$(cut -d'|' -f2- "$MC/current-job")"
    local secs=$(( $(date +%s) - start ))
    if [ "$secs" -ge 3600 ]; then clock="$((secs / 3600))h $(((secs % 3600) / 60))m"
    else clock="$((secs / 60))m $((secs % 60))s"; fi
  fi
  if [ -f "$MC/last-save" ] && git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    local tag changed untracked
    tag="$(cat "$MC/last-save")"
    changed="$(git diff --name-only "$tag" 2>/dev/null | wc -l | tr -d ' ')"
    untracked="$(git ls-files --others --exclude-standard 2>/dev/null | wc -l | tr -d ' ')"
    files=$((changed + untracked))
  fi

  local verdict
  if [ "$failed" -gt 0 ]; then verdict="NOT SHIPPED: CHECKS FAILED"
  elif [ "$passed" -gt 0 ]; then verdict="SHIPPED"
  else verdict="NOTHING WAS CHECKED"; fi

  local short="$name"
  [ "${#short}" -le $((WIDTH - 7)) ] || short="${short:0:$((WIDTH - 10))}..."

  {
    rule "="
    centre "SHIFT REPORT"
    rule "="
    printf 'JOB    %s\n' "$short"
    printf 'DATE   %s\n' "$(date '+%Y-%m-%d %H:%M')"
    rule
    if [ -n "$versions" ]; then
      row "VERSIONS COOKED" "$versions"
      [ -z "$kept" ] || row "  KEPT" "$kept"
      [ -z "$fired" ] || row "  FIRED" "$fired"
    fi
    [ -z "$agents" ] || row "EMPLOYEES ON SHIFT" "$agents"
    rule
    row "CHECKS PASSED" "$passed"
    row "CHECKS FAILED" "$failed"
    row "CHECKS SKIPPED" "$skipped"
    [ -z "$files" ] || row "FILES CHANGED" "$files"
    [ -z "$clock" ] || row "TIME ON THE CLOCK" "$clock"
    [ -z "$tokens" ] || row "TOKENS" "$tokens"
    [ -z "$cost" ] || row "COST" "$cost"
    rule
    centre "$verdict"
    rule
    centre "back to work."
    centre "megacook.si"
    rule "="
  } > "$MC/last-report.txt"

  printf '{"ts":"%s","job":"%s","versions":"%s","kept":"%s","fired":"%s","agents":"%s","passed":%s,"failed":%s,"skipped":%s,"files":"%s","clock":"%s","verdict":"%s"}\n' \
    "$(date '+%Y-%m-%dT%H:%M:%S')" "$name" "$versions" "$kept" "$fired" "$agents" "$passed" "$failed" "$skipped" "$files" "$clock" "$verdict" >> "$MC/log.jsonl"
  rm -f "$MC/current-job"
  # A job that shipped becomes the new save point, so a later "fired" returns to it, not to before it.
  if [ "$verdict" = "SHIPPED" ] && [ -f "$MC/last-save" ]; then cmd_save >/dev/null 2>&1 || true; fi
  cat "$MC/last-report.txt"
}

cmd_status() {
  echo "tier: $(cmd_tier)"
  if [ -f "$MC/last-save" ]; then echo "last save point: $(cat "$MC/last-save")"; else echo "last save point: none"; fi
  if [ -f "$MC/current-job" ]; then echo "current job: $(cut -d'|' -f2- "$MC/current-job")"; else echo "current job: none"; fi
  local any=0 d
  if [ -d "$MC/trees" ]; then
    for d in "$MC/trees"/*/; do
      [ -d "$d" ] || continue
      any=1
      echo "copy: $(basename "$d")  ($(git -C "$d" status --porcelain | wc -l | tr -d ' ') unsaved changes, $(git -C "$d" rev-list --count "$(cat "$MC/last-save")..HEAD" 2>/dev/null || echo 0) commits)"
    done
  fi
  [ "$any" = 1 ] || echo "copies: none"
}

cmd="${1:-}"
[ $# -gt 0 ] && shift
case "$cmd" in
  tier) cmd_tier "$@";;
  save) cmd_save "$@";;
  tree) cmd_tree "$@";;
  keep) cmd_keep "$@";;
  drop) cmd_drop "$@";;
  drop-all) cmd_drop_all "$@";;
  restore) cmd_restore "$@";;
  job) cmd_job "$@";;
  report) cmd_report "$@";;
  status) cmd_status "$@";;
  ""|help|-h|--help) usage;;
  *) usage; die "unknown command: $cmd";;
esac
