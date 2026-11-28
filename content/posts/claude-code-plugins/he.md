---
title: "Plugins ב-Claude Code: להתקין, לבנות ולשתף"
summary: "Plugin אורז skills, ‏subagents, ‏hooks ושרתי MCP ליחידה אחת שמתקינים בפקודה. marketplaces, ‏scopes, עדכון והסרה, בניית plugin ראשון, המרה של .claude/ קיים, ומה לבדוק לפני שמתקינים."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 20 }
---

נבדק מול [Plugins overview](https://code.claude.com/docs/en/plugins/overview), ‏[Install plugins](https://code.claude.com/docs/en/plugins/install), ‏[Create a plugin](https://code.claude.com/docs/en/plugins/create) ו-[Security and trust](https://code.claude.com/docs/en/plugins/security) על Claude Code 2.1.329.

## מה יש ב-plugin

```text
my-plugin/
├── .claude-plugin/plugin.json   # name, description, version
├── skills/<name>/SKILL.md       # runs as /my-plugin:<name>
├── agents/reviewer.md           # subagent my-plugin:reviewer
├── hooks/hooks.json             # same shape as "hooks" in settings
├── .mcp.json                    # MCP servers
└── bin/                         # added to the Bash tool's PATH
```

רק `plugin.json` יושב בתוך `.claude-plugin/`. רכיבים שנמצאים שם לא נטענים. השדה היחיד שחובה ב-`plugin.json` הוא `name`, שהופך לקידומת של ה-skills וה-subagents.

## להתקין

Plugins מגיעים מ-marketplace: ריפו או תיקייה עם `.claude-plugin/marketplace.json`. ה-marketplace הרשמי, `claude-plugins-official`, נוסף אוטומטית בפעם הראשונה שפותחים סשן בטרמינל.

```bash
claude plugin install commit-commands@claude-plugins-official
claude plugin marketplace add your-org/plugins
claude plugin install formatter@your-org --scope project
```

בתוך סשן, ‏`/plugin` פותח את הלשוניות Discover, ‏Installed ו-Marketplaces. ‏`/plugin install <name>@<marketplace>` מציג את הפרטים ונותן לבחור scope לפני ההתקנה.

| scope | איפה נרשם | למי |
|---|---|---|
| `user` (ברירת מחדל) | `~/.claude/settings.json` | כל הפרויקטים שלכם |
| `project` | `.claude/settings.json` | כל מי שעובד על הריפו |
| `local` | `.claude/settings.local.json` | רק אתם, בריפו הזה |

## לנהל

| פקודה | מה היא עושה |
|---|---|
| `claude plugin list` | גרסה, scope ומצב של כל plugin |
| `claude plugin details <name>` | הרכיבים, וכמה טוקנים הם תופסים תמיד |
| `claude plugin disable <name>` | מכבה בלי להסיר |
| `claude plugin update <name>` | מעדכן plugin אחד |
| `claude plugin uninstall <name>` | מסיר |

Plugins מה-marketplace הרשמי מתעדכנים לבד. של קהילה או של צד שלישי לא. אחרי עדכון ברקע מופיעה הודעה, ו-`/reload-plugins` מחיל אותו בלי הפעלה מחדש.

## לבנות plugin ראשון

```bash
mkdir -p my-first-plugin/.claude-plugin my-first-plugin/skills/hello
claude plugin validate ./my-first-plugin
claude --plugin-dir ./my-first-plugin
```

`plugin.json` מינימלי: ‏`{"name": "my-first-plugin", "description": "...", "version": "1.0.0"}`. ב-`skills/hello/SKILL.md` כותבים skill רגיל, ובסשן מריצים `/my-first-plugin:hello`. ‏`--plugin-dir` טוען plugin לסשן אחד בלי להתקין, ו-`/reload-plugins` טוען מחדש אחרי עריכה. ‏`claude plugin validate` מדפיס `✔ Validation passed`, או שורה לכל בעיה.

## להמיר .claude/ קיים

כדי להעביר skills, ‏subagents ו-hooks של ריפו אחד לריפו נוסף:

1. מעתיקים את `.claude/skills`, ‏`.claude/agents` ו-`.claude/commands` לתיקיית ה-plugin.
2. מעבירים את אובייקט `hooks` מההגדרות ל-`hooks/hooks.json`.
3. בודקים עם `--plugin-dir`, ואז מוחקים את המקור.

שמות משתנים: ‏`/deploy` הופך ל-`/my-plugin:deploy`. ‏hook שקיים גם בהגדרות וגם ב-plugin ירוץ פעמיים, ולכן מוחקים את ההעתק הישן.

כדי לשתף, יוצרים marketplace: ריפו עם `marketplace.json` שמפרט את ה-plugins. כל מי שעושה `marketplace add` לריפו יכול להתקין מתוכו.

## לפני שמתקינים

Plugin מריץ קוד על המחשב שלכם עם ההרשאות שלכם, ו-Anthropic לא בודקת את התוכן של plugins שאינם שלה. מה שהוא יכול להריץ:

- hooks, שהן פקודות shell באירועים.
- שרתי MCP מקומיים וקבצים ב-`bin/`.
- mods, שהם JavaScript בתוך Claude Code.
- skills ו-subagents, שנכנסים להקשר של Claude כהוראות.

כללי ההרשאות וה-sandbox חלים על הכלים של Claude, לא על תהליכים שה-plugin מפעיל. לפני התקנה קוראים את `hooks/hooks.json`, ‏`.mcp.json` ואת כל מה שב-`bin/`, ומריצים `claude plugin details`. עדכון אוטומטי יכול לשנות קבצים אחרי שבדקתם אותם. ‏marketplace של מישהו שלא סומכים עליו מסירים עם `claude plugin marketplace remove`.
