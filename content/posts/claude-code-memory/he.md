---
title: "CLAUDE.md וזיכרון: מה Claude Code יודע בתחילת כל סשן"
summary: "איפה שמים CLAUDE.md ובאיזה סדר הוא נטען, ייבוא קבצים עם @, כללים לפי נתיב ב-.claude/rules/, ‏AGENTS.md, הזיכרון האוטומטי, ומה כדאי לכתוב בקובץ ומה לא."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 10 }
---

נבדק מול [How Claude remembers your project](https://code.claude.com/docs/en/memory) ו-[Explore the .claude directory](https://code.claude.com/docs/en/claude-directory) על Claude Code 2.1.329.

כל סשן מתחיל בלי זיכרון של הסשנים הקודמים. מה שעובר מסשן לסשן הם קבצים: `CLAUDE.md` שאתם כותבים, והזיכרון האוטומטי ש-Claude כותב.

## איפה ובאיזה סדר

| רמה | מיקום | למי |
|---|---|---|
| ארגון | ‏`/Library/Application Support/ClaudeCode/CLAUDE.md` ב-macOS | כל המשתמשים במחשב |
| משתמש | `~/.claude/CLAUDE.md` | כל הפרויקטים שלכם |
| פרויקט | `./CLAUDE.md` או `./.claude/CLAUDE.md` | כל מי שעובד על הריפו |
| מקומי | `./CLAUDE.local.md` | רק אתם. מוסיפים ל-`.gitignore` |

בהפעלה, Claude Code טוען את `CLAUDE.md` מהתיקייה הנוכחית ומכל תיקייה מעליה ומחבר אותם, מהשורש פנימה. ‏`CLAUDE.md` בתת-תיקייה נטען רק כש-Claude קורא, כותב או עורך קובץ באותה תיקייה. כך מונורפו יכול להחזיק הוראות לכל חבילה בלי לטעון את כולן.

`/context all` מראה אילו קבצים נטענו, תחת Memory files.

## מה לכתוב

`/init` סורק את הפרויקט וכותב קובץ התחלתי עם פקודות build ומוסכמות. אם כבר יש `CLAUDE.md`, הוא מציע שיפורים במקום לדרוס. משם עורכים ביד.

שווה לכתוב:

- פקודות לבדיקה: איך מריצים טסטים, lint ו-build.
- מקומות מטעים בקוד: "התיקייה `legacy/` לא בשימוש, לא לגעת".
- החלטות שלא רואים בקוד: "לא מוסיפים תלויות בלי לשאול".

לא שווה לכתוב:

- מה ש-Claude מוצא לבד בקריאת הקוד, כמו מבנה התיקיות או השפה.
- כללים שאסור שיופרו. הקובץ הוא הנחיה, לא אכיפה. לזה יש hooks וכללי `deny`.

התיעוד ממליץ על פחות מ-200 שורות לקובץ. קובץ ארוך תופס יותר הקשר, ו-Claude ממלא אותו פחות טוב. ‏`/doctor prompt-audit` מחפש בקבצי ההוראות תוכן ישן או סותר.

## ייבוא עם @

```markdown
See @README.md for the overview and @docs/api-conventions.md for API rules.

- Personal preferences: @~/.claude/my-project-notes.md
```

נתיב יחסי נפתר מהקובץ שמייבא. אפשר לייבא עד ארבע רמות עומק. ייבוא בתוך code span או בלוק קוד לא נטען. ייבוא לא חוסך הקשר: הקובץ המיובא נטען במלואו, כאילו נכתב באותו מקום.

## כללים לפי נתיב

קבצי Markdown ב-`.claude/rules/` נטענים כמו `CLAUDE.md`. עם `paths` ב-frontmatter, הכלל נטען רק כש-Claude נוגע בקובץ מתאים:

```markdown
---
paths: ["src/api/**/*.ts"]
---

Every handler validates input with the schema in src/api/schemas/.
```

`paths` הוא השדה היחיד שנקרא ב-frontmatter. כללים אישיים לכל הפרויקטים נמצאים ב-`~/.claude/rules/`.

## AGENTS.md

כשאין בפרויקט `CLAUDE.md`, ‏Claude Code קורא את `AGENTS.md`, הקובץ שכלים אחרים משתמשים בו. כדי להחזיק קובץ אחד לכל הכלים, כותבים `CLAUDE.md` עם שורה אחת: `@AGENTS.md`. ב-`/config` ← Project instructions אפשר לטעון את שניהם, או רק אחד מהם.

## הזיכרון האוטומטי

Claude שומר לבד דברים שלמד: העדפות שלכם, תיקונים שנתתם, עובדות על הפרויקט. הזיכרון פעיל כברירת מחדל ונשמר ב-`~/.claude/projects/<project>/memory/`, עם `MEMORY.md` כאינדקס וקבצי נושא לידו.

- 200 השורות או 25KB הראשונים של `MEMORY.md` נטענים בתחילת כל סשן. קבצי הנושא נטענים כשצריך.
- `/memory` מדליק ומכבה אותו, פותח את התיקייה ומציג את הקבצים.
- לפרויקט אחד: `"autoMemoryEnabled": false` בהגדרות שלו.
- הזיכרון מקומי למחשב. הוא לא עובר לענן, ו-subagents לא מקבלים אותו.

הקבצים הם Markdown רגיל. אם Claude זכר משהו לא נכון, פותחים ומתקנים.

## מה עוד יש ב-.claude/

| מיקום | מה יש בו |
|---|---|
| `.claude/settings.json` | הגדרות והרשאות משותפות לריפו |
| `.claude/settings.local.json` | הגדרות אישיות לריפו, מחוץ ל-git |
| `.claude/skills/`, `.claude/agents/` | skills ו-subagents של הפרויקט |
| `.mcp.json` (בשורש) | שרתי MCP משותפים |
| `~/.claude/` | אותם דברים ברמת המשתמש, ועוד `keybindings.json` ו-`projects/` |

לכל אחד מהם יש פוסט בהמשך הסדרה.
