---
title: "settings.json וכללי הרשאות ב-Claude Code"
summary: "איפה יושבים קבצי ההגדרות ומי גובר על מי, ואיך כותבים כללי allow, ‏ask ו-deny: תחביר ל-Bash עם כוכביות ופקודות מורכבות, נתיבים ל-Read ו-Edit, דומיינים, MCP ו-subagents."
date: 2026-11-28
tags: [claude-code, security]
series: { key: claude-code, order: 14 }
---

נבדק מול [Settings](https://code.claude.com/docs/en/settings) ו-[Configure permissions](https://code.claude.com/docs/en/permissions) על Claude Code 2.1.329.

## הקבצים

| קובץ | היקף | ב-git? |
|---|---|---|
| הגדרות מנוהלות (MDM או שרת) | הארגון. גובר על הכול | — |
| `--settings` בשורת הפקודה | הסשן הזה | — |
| `.claude/settings.local.json` | אתם, בריפו הזה | לא. נוסף ל-excludes אוטומטית |
| `.claude/settings.json` | כל מי שעובד על הריפו | כן |
| `~/.claude/settings.json` | אתם, בכל הפרויקטים | — |

הסדר בטבלה הוא סדר העדיפות, מהגבוה לנמוך. ערך יחיד, כמו `model`, נלקח מהקובץ הגבוה ביותר שמגדיר אותו. רשימות, כמו `permissions.allow`, מתחברות מכל הקבצים. ‏`~/.claude.json` הוא קובץ אחר: חשבון, שרתי MCP ומצב פנימי.

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": ["Bash(npm run lint)", "Bash(npm run test *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  }
}
```

ה-`$schema` נותן השלמה אוטומטית בעורך. הקובץ הוא JSON רגיל, בלי הערות ובלי פסיקים מיותרים. ‏`/config` משנה את רוב ההגדרות מתוך הסשן, ‏`/status` מראה מאיזה קובץ הגיעה כל הגדרה, ו-`claude doctor` מציג ערכים שנדחו.

## סדר הבדיקה

`deny`, אחר כך `ask`, אחר כך `allow`. הכלל הראשון שמתאים קובע, ולא משנה כמה הוא ספציפי. ‏`Bash(aws *)` ב-`deny` גובר על `Bash(aws s3 ls)` ב-`allow`, וכלל `ask` שואל גם אם יש `allow` מדויק יותר.

את הכללים אוכף Claude Code עצמו, לא המודל. שם כלי בלי סוגריים ב-`deny`, כמו `"WebFetch"`, מוריד את הכלי לגמרי.

## Bash

| כלל | מתאים ל- | לא מתאים ל- |
|---|---|---|
| `Bash(npm run build)` | בדיוק הפקודה הזו | `npm run build --watch` |
| `Bash(npm run *)` | `npm run test --watch`, ‏`npm run` | `npm install` |
| `Bash(ls *)` | `ls -la`, ‏`ls` | `lsof` |
| `Bash(* --version)` | כל תוכנית עם `--version` | |

- **פקודות מורכבות** מתפצלות ב-`&&`, ‏`||`, ‏`;`, ‏`|` ושורה חדשה, וכל חלק צריך אישור משלו. ‏`Bash(npm test)` לא מאשר את `npm test && rm -rf build`.
- **עטיפות** כמו `timeout`, ‏`nice` ו-`nohup` מוסרות לפני הבדיקה. ‏`npx` ו-`docker exec` לא.
- **פקודות קריאה** כמו `ls`, ‏`cat`, ‏`grep` ו-`git log` רצות בלי לשאול גם בלי כלל.

כלל Bash הוא לא חומת אש. ‏`Bash(curl *)` ב-`deny` לא עוצר את `/usr/bin/curl` או את `sh -c 'curl ...'`. בשביל אכיפה אמיתית יש sandbox, הנושא של הפוסט הבא.

## קבצים

`Read` ו-`Edit` מקבלים נתיבים בסגנון `.gitignore`:

| כתיבה | למה היא מתייחסת |
|---|---|
| `Read(.env)` | `.env` בכל עומק, כמו `**/.env` |
| `Read(./src/**)` | יחסית לתיקייה הנוכחית |
| `Read(/docs/**)` | יחסית לשורש הפרויקט, בקובץ הגדרות של פרויקט |
| `Read(~/.ssh/**)` | יחסית לתיקיית הבית |
| `Read(//etc/hosts)` | נתיב מוחלט |

`Edit` מכסה את כל כלי העריכה, ו-`deny` על `Read` חוסם גם עריכה של אותו נתיב. אבל `deny` על `Read` לא עוצר `grep -r` מ-Bash או סקריפט שפותח את הקובץ. ‏`.claudeignore` לא עושה כלום.

## עוד סוגים

- **`WebFetch(domain:docs.python.org)`**: דומיין שמותר להוריד ממנו.
- **`mcp__github__*`**: כל הכלים של שרת MCP אחד. ‏`"mcp__*"` ב-`deny` מוריד את כל כלי ה-MCP.
- **`Agent(Explore)`** ב-`deny`: מבטל subagent.
- **`Skill(deploy)`**: מאשר או חוסם skill.

## לאשר תוך כדי עבודה

כשבקשת הרשאה מופיעה, "Yes, and don't ask again" שומר כלל ב-`.claude/settings.local.json`. ‏`/permissions` מציג את כל הכללים, מאיזה קובץ הגיע כל אחד, ומאפשר להוסיף ולמחוק. ‏`/fewer-permission-prompts` מציע רשימת `allow` לפי הפקודות שהרצתם בעבר.

`additionalDirectories` (או `--add-dir`) נותן גישה לקבצים בתיקייה נוספת, בלי לטעון ממנה skills ו-`CLAUDE.md`. כללי `allow` מקובץ של פרויקט נכנסים לתוקף רק אחרי שאישרתם שאתם סומכים על התיקייה. ‏`deny` ו-`ask` חלים מיד.
