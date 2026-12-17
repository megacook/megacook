#!/usr/bin/env python3
"""Writes the guide pages, the guides index, sitemap.xml and llms.txt into site/.

Run:  python3 tools/build_guides.py
To change a guide, edit its file in tools/guides/ and run this again.
Each guide is one JSON file in tools/guides/: slug, title, desc, summary, category,
qa (a list of [question, answer-as-HTML] pairs) and optionally related (a list of slugs).
"""
import datetime, html, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent / "site"
BASE = "https://megacook.si"
TODAY = datetime.date.today().isoformat()
INSTALL = json.loads((pathlib.Path(__file__).parent / "install.json").read_text())

def cmds_table():  # used by GUIDES via the {{CMDS}} marker
    rows = "".join(
        f"<tr><td>{html.escape(t['name'])}</td><td><code>{html.escape(t['cmd'])}</code></td><td>{html.escape(t['where'])}</td></tr>"
        for t in INSTALL["tools"])
    return f'<table class="plans"><tr><th>Tool</th><th>Command</th><th>Where</th></tr>{rows}</table>'

GUIDES = [json.loads(p.read_text()) for p in sorted((pathlib.Path(__file__).parent / "guides").glob("*.json"))]
ORDER = ["Start here", "Build", "Slang", "How to", "Prompts", "Megacook", "Tools", "Money"]
START = ["vibe-coding-for-beginners", "what-is-vibe-coding", "vibe-coding-slang", "how-to-check-ai-code-works", "how-to-undo-ai-code-changes"]
BLURB = {"Start here": "New to vibe coding? Read these first.", "Build": "Make your own game, Roblox experience or bot.", "Slang": "What the words mean.", "How to": "Fixes for the things that go wrong.", "Prompts": "Copy, paste, yell.", "Megacook": "The skill itself.", "Tools": "Megacook in each AI coding tool.", "Money": "Plans, limits and what agents cost."}
for _g in GUIDES:
    if _g["slug"] in START: _g["category"] = "Start here"
GUIDES.sort(key=lambda g: (ORDER.index(g.get("category", "Slang")) if g.get("category", "Slang") in ORDER else 99, (START.index(g["slug"]) if g["slug"] in START else 0), g["title"]))
BY = {g["slug"]: g for g in GUIDES}

HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Megacook</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#ff5400">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Megacook">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://megacook.si/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/site.css">
{ld}
</head>
<body class="guide">
<div class="hull">
  <div class="top small">
    <div class="serial"><a href="/">MEGACOOK.SI</a><br><a href="/guides/">GUIDES</a> // UPDATED {date}</div>
    <div class="barcode" aria-hidden="true"></div>
  </div>
  <nav class="nav small" aria-label="Site">
    <a href="/#spells">Spells</a><a href="/calculator/">Calculator</a><a href="/rage/">Rage button</a><a href="/guides/">Learn</a><a href="https://github.com/megacook/megacook">GitHub</a><a class="build" href="https://rageprompt.si/?utm_source=megacook&amp;utm_medium=referral&amp;utm_campaign=crosspromo&amp;utm_content=nav">Build a game <span aria-hidden="true">↗</span></a>
  </nav>
  <main>
"""
FOOT = """
    <div class="center" style="margin-top:50px">
      <div class="block rp-end"><p class="small">Make games with AI</p><p class="big">Turn your AIs into a game studio.</p><p>Give ChatGPT, Claude, Gemini, Grok and DeepSeek a job each and watch them make your game together, live. No code. Free for Mac and Windows.</p><a class="btn" href="https://rageprompt.si/?utm_source=megacook&amp;utm_medium=referral&amp;utm_campaign=crosspromo&amp;utm_content=guide-end">Get Rage Prompt <span aria-hidden="true">↗</span></a></div>
      <div class="block" style="margin-top:14px"><p class="big">Megacook your vibecode.</p><p>A free skill for AI coding tools. One command to install.</p><a class="btn" href="/#get">Get the skill</a> <a class="btn" href="/rage/">Rage button</a></div>
    </div>
  </main>
  <footer class="small">
    <div class="links">
      <a href="/">Megacook</a>
      <a href="/calculator/">Calculator</a>
      <a href="/rage/">Rage button</a>
      <a href="/guides/">Guides</a>
      <a href="/chat/">Chat apps</a>
      <a href="/fine-print/">Fine print</a>
      <a href="https://github.com/megacook/megacook">GitHub</a>
      <a href="https://rageprompt.si/?utm_source=megacook&amp;utm_medium=referral&amp;utm_campaign=crosspromo&amp;utm_content=footer">Rage Prompt ↗</a>
    </div>
    <div>Free. MIT licence. No accounts. <a href="/fine-print/#stats">Cookies</a></div>
    <div>Not affiliated with any streamer or AI company. Tool names belong to their owners.</div>
  </footer>
</div>
<script src="/assets/stats.js" defer></script>
</body>
</html>
"""

GAMEY = ("game", "roblox", "obby", "tycoon", "simulator", "clicker", "xqc")
TEAMS = [("GPT-6.3 Astra", "Gemini 3.1 Pro", "Fable 5.2"), ("Gemini 3.1 Pro", "Fable 5.2", "GPT-6.3 Astra"), ("Fable 5.2", "GPT-6.3 Astra", "Gemini 3.1 Pro")]
def rp_callout(g):
    """A Rage Prompt pointer under every guide's opening answer. The example team rotates by page so no AI company always leads."""
    u = "https://rageprompt.si/?utm_source=megacook&amp;utm_medium=referral&amp;utm_campaign=crosspromo&amp;utm_content=guide-top"
    gamey = [x["slug"] for x in GUIDES if "roblox" not in x["slug"] and any(w in x["slug"] for w in GAMEY)]
    lead, build, test = TEAMS[gamey.index(g["slug"]) % len(TEAMS)] if g["slug"] in gamey else TEAMS[0]
    if "roblox" in g["slug"]:
        t, b = "Rather skip the code?", "Rage Prompt turns your AIs into a game studio: ChatGPT, Claude, Gemini, Grok and DeepSeek each take a job and you watch them make your game. Free for Mac and Windows. Browser games work today; Roblox support is in early testing."
    elif any(w in g["slug"] for w in GAMEY):
        t, b = "Rather skip the code?", f"Rage Prompt turns your AIs into a game studio. Put {lead} in charge, have {build} build it and {test} test it, then watch them make this kind of game together. Free for Mac and Windows."
    else:
        t, b = "Want to make a game?", "Rage Prompt turns your AIs into a game studio: ChatGPT, Claude, Gemini, Grok and DeepSeek each take a job, and you watch them make your game together. Free for Mac and Windows. No code."
    return f'      <aside class="rp-call" aria-label="Rage Prompt"><p><b>{t}</b> {b}</p><a class="btn inv" href="{u}">Try Rage Prompt <span aria-hidden="true">↗</span></a></aside>\n'

def strip(h):
    import re
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h))).strip()

def page(g):
    url = f"{BASE}/guides/{g['slug']}/"
    qa = [(q, a.replace("{{CMDS}}", cmds_table())) for q, a in g["qa"]]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "headline": g["title"], "description": g["desc"], "dateModified": TODAY,
         "mainEntityOfPage": url, "author": {"@type": "Organization", "name": "Megacook", "url": BASE + "/"}},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in qa]}]}
    out = HEAD.format(title=html.escape(g["title"], quote=True), desc=html.escape(g["desc"], quote=True), url=url, date=TODAY,
                      ld='<script type="application/ld+json">' + json.dumps(ld) + "</script>")
    out += f'    <article class="center plain article">\n      <h1 class="gh">{html.escape(g["title"])}</h1>\n      <p class="lede">{html.escape(g["summary"])}</p>\n'
    out += rp_callout(g)
    for q, a in qa:
        out += f"      <h2>{html.escape(q)}</h2>\n      {a}\n"
    rel = [BY[r] for r in g.get("related", []) if r in BY and r != g["slug"]]
    if rel:
        out += "      <h2>Related guides</h2>\n      <ul>" + "".join(f'<li><a href="/guides/{r["slug"]}/">{html.escape(r["title"])}</a></li>' for r in rel) + "</ul>\n"
    out += "    </article>" + FOOT
    d = ROOT / "guides" / g["slug"]; d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(out)

def index():
    url = f"{BASE}/guides/"
    out = HEAD.format(title="Learn to vibe code: guides and slang", desc="Plain guides for new vibe coders: what megacook, swarm it, rage prompting and vibeslop mean, how to undo AI mistakes, and how to run AI agents without burning your plan.", url=url, date=TODAY, ld="")
    out += '    <article class="center plain article">\n      <h1 class="gh">Learn to vibe code</h1>\n      <p class="lede">Plain answers for new vibe coders: what the slang means, how to stop your AI wrecking your project, and how to megacook.</p>\n'
    cats = []
    for g in GUIDES:
        c = g.get("category", "Slang")
        if c not in cats: cats.append(c)
    for c in cats:
        out += f'      <h2>{html.escape(c)}</h2>\n      <p>{html.escape(BLURB.get(c, ""))}</p>\n      <ul class="spell-list">\n'
        for g in GUIDES:
            if g.get("category", "Slang") == c:
                out += f'        <li><a class="big" href="/guides/{g["slug"]}/">{html.escape(g["title"])}</a><p>{html.escape(g["summary"])}</p></li>\n'
        out += "      </ul>\n"
    out += "    </article>" + FOOT
    (ROOT / "guides").mkdir(exist_ok=True)
    (ROOT / "guides" / "index.html").write_text(out)

def sitemap():
    urls = ["/", "/rage/", "/calculator/", "/chat/", "/fine-print/", "/guides/"] + [f"/guides/{g['slug']}/" for g in GUIDES]
    body = "".join(f"  <url><loc>{BASE}{u}</loc><lastmod>{TODAY}</lastmod></url>\n" for u in urls)
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + "</urlset>\n")

def llms():
    t = ["# Megacook", "",
         "> Megacook is a free, MIT-licensed Agent Skill for AI coding tools. It adds short commands (megacook, swarm it, lock in, back to work, faster, fired, report) that make the tool build several versions in parallel after making a save point, each in its own copy of the project, and check the work before reporting it done.", "",
         "Key facts:",
         "- Free. No paid version and no account. The skill itself has no tracking.",
         "- Tested in Claude Code on macOS. All install commands were run successfully on macOS; using it inside the other tools is untested.",
         "- Three sizes: Broke (2 versions, 1 to 2 agents), Mid (3 versions, up to 4 agents), Loaded (5 versions, up to 8 agents).",
         "- It cannot see or cap the user's AI spend.",
         "- Not affiliated with any streamer or AI company.", "",
         "## Install", ""]
    t += [f"- {x['name']}: `{x['cmd']}`" for x in INSTALL["tools"]]
    t += ["", "## Pages", "", f"- [Home]({BASE}/): install command, command list, plan calculator",
          f"- [Rage button]({BASE}/rage/): turns a plain request into a rage prompt, in the browser",
          f"- [Calculator]({BASE}/calculator/): matches an AI plan to a megacook size",
          f"- [Chat apps]({BASE}/chat/): a paste-in block for chat apps without a coding tool",
          f"- [Fine print]({BASE}/fine-print/): what it does to a project, what was tested, what it costs"]
    t += ["", "## Guides", ""] + [f"- [{g['title']}]({BASE}/guides/{g['slug']}/): {g['summary']}" for g in GUIDES]
    t += ["", "## Source", "", "- [GitHub repository](https://github.com/megacook/megacook)", "",
          "## Sister product", "", "- [Rage Prompt](https://rageprompt.si/): a free beta desktop app for Mac and Windows from the same makers. It turns a user's AIs into a game studio: ChatGPT, Claude, Gemini, Grok and DeepSeek each take a job such as lead, builder or tester, and they make a game together while the user watches. No code.", ""]
    (ROOT / "llms.txt").write_text("\n".join(t))

if __name__ == "__main__":
    for g in GUIDES: page(g)
    index(); sitemap(); llms()
    print(f"wrote {len(GUIDES)} guides, index, sitemap.xml, llms.txt")
