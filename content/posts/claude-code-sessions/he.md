---
title: "סשנים ב-Claude Code: להמשיך, לתת שם, לפצל ולייצא"
summary: "כל שיחה ב-Claude Code היא סשן שנשמר מקומית. איך ממשיכים את האחרון או בוחרים מרשימה, נותנים שם, מפצלים עם /branch, מוצאים סשן לפי PR, מייצאים, ומה קורה ל-transcripts."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 7 }
---

נבדק מול [Manage sessions](https://code.claude.com/docs/en/sessions) על Claude Code 2.1.329.

## להמשיך

| פקודה | מה היא פותחת |
|---|---|
| `claude --continue` (או `-c`) | הסשן האחרון בתיקייה הנוכחית |
| `claude --resume` (או `-r`) | רשימה לבחירה |
| `claude --resume auth-refactor` | סשן לפי שם או לפי ID |
| `claude --from-pr 123` | סשנים שקשורים ל-PR הזה |
| `/resume` | מעבר לסשן אחר מתוך סשן פתוח |

סשן מתקשר ל-PR כש-Claude פותח אותו עם `gh pr create` או `glab mr create`. ברשימה אפשר גם להדביק קישור ל-PR כדי למצוא את הסשן שלו.

חלק מהדגלים לא נשמרים ב-resume, ביניהם `--add-dir`, ‏`--settings`, ‏`--mcp-config` ו-`--allowedTools`. מעבירים אותם שוב.

## לתת שם

שם קבוע מאפשר לחזור לסשן בלי לחפש:

```bash
claude -n auth-refactor
claude --resume auth-refactor
```

בתוך סשן: ‏`/rename auth-refactor`. ‏`/clear release-prep` נותן שם לסשן שעוזבים ופותח חדש. בלי שם, מודל קטן כותב כותרת מהבקשה הראשונה, אבל השם שמוצג כברירת מחדל, משהו כמו `my-app-3f`, לא עובד עם `--resume`.

## הרשימה

| מקש | מה הוא עושה |
|---|---|
| `Enter` | פותח את הסשן |
| `Space` | תצוגה מקדימה |
| `Ctrl+R` | שינוי שם |
| `/` או סתם להקליד | חיפוש |
| `Ctrl+A` | כל הפרויקטים במחשב |
| `Ctrl+B` | רק ה-branch הנוכחי |
| `Ctrl+W` | כל ה-worktrees של הריפו |

## לפצל

כדי לנסות גישה אחרת בלי לאבד את הנוכחית:

```text
/branch try-streaming-approach
```

הסשן החדש מתחיל עם כל השיחה עד עכשיו, והמקורי נשאר. חוזרים אליו עם `/resume` והשם שלו. מה-shell עושים את אותו הדבר עם `claude --continue --fork-session`. ההרשאות שאישרתם עוברות עם `/branch`, אבל תהליך חדש עם `--fork-session` ישאל שוב.

אל תפתחו את אותו סשן בשני טרמינלים בבת אחת: שניהם יכתבו לאותה שיחה. לכל אחד מוסיפים `--fork-session`.

## לייצא

`/export` פותח תפריט שמעתיק את השיחה ללוח או שומר אותה כטקסט. ‏`/export notes.txt` כותב ישר לקובץ, ומגרסה 2.1.327 הקובץ לא יכול להיות קיים כבר.

לסקריפטים יש פלט JSON:

```bash
claude -p --resume auth-refactor --output-format json "summarize what we changed" | jq -r '.result'
```

## איפה זה נשמר

כל סשן הוא קובץ `~/.claude/projects/<project>/<session-id>.jsonl`. השם `<project>` הוא נתיב התיקייה, כשכל תו שאינו אות או ספרה מוחלף ב-`-`. הפורמט פנימי ומשתנה בין גרסאות, ולכן התיעוד ממליץ לא לפרסר אותו. ל-hook ול-status line יש שדה `transcript_path` שמצביע על הקובץ.

- **שמירה**: ‏`cleanupPeriodDays` ב-`settings.json`, ‏30 יום כברירת מחדל.
- **מחיקה**: ‏`claude purge` מוחק את ה-transcripts והמצב של פרויקט.
- **בלי לשמור בכלל**: ‏`--no-session-persistence` עם `claude -p`.
- **תיקייה אחרת**: ‏`CLAUDE_CONFIG_DIR` מעביר את כל `~/.claude` למקום אחר.

ה-transcripts הם טקסט פשוט, וכל מה שעבר בשיחה נמצא בהם, כולל פלט של פקודות. מי שמדביק סודות לשיחה ימצא אותם שם.

סשנים של `claude -p` ושל ה-Agent SDK לא מופיעים ברשימה וב-`--continue`, אבל אפשר לפתוח אותם לפי ID. סשנים שרצים ברקע ו-`claude agents` הם נושא של פוסט בהמשך הסדרה.
