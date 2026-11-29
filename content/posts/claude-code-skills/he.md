---
title: "Skills ב-Claude Code: ללמד אותו את דרך העבודה שלכם"
summary: "Skill הוא תיקייה עם SKILL.md שנטען כשצריך או עם /name. איפה שמים אותו, שדות ה-frontmatter החשובים, ארגומנטים, הזרקת פלט של פקודה, קבצי עזר, וה-skills שמגיעים מובנים."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 17 }
---

נבדק מול [Extend Claude with skills](https://code.claude.com/docs/en/skills) על Claude Code 2.1.329. הרעיון הכללי, ואיך skills עובדים גם מחוץ ל-Claude Code, נמצא בפוסט [Computer use ו-Agent Skills](he/posts/ai-computer-use-skills/).

## איפה

| רמה | מיקום | למי |
|---|---|---|
| אישי | `~/.claude/skills/<name>/SKILL.md` | כל הפרויקטים שלכם |
| פרויקט | `.claude/skills/<name>/SKILL.md` | הריפו הזה, דרך git |
| תת-תיקייה | `<dir>/.claude/skills/<name>/SKILL.md` | נטען כש-Claude נוגע בתיקייה |
| Plugin | `<plugin>/skills/<name>/SKILL.md` | מופעל כ-`/plugin-name:skill-name` |

שם התיקייה הוא שם הפקודה: ‏`.claude/skills/deploy/SKILL.md` נותן `/deploy`. קבצים ישנים ב-`.claude/commands/<name>.md` עדיין עובדים, עם אותו frontmatter.

## skill ראשון

`~/.claude/skills/summarize-changes/SKILL.md`, מהתיעוד:

```markdown
---
description: Summarizes uncommitted changes and flags anything risky. Use when the user asks what changed, wants a commit message, or asks to review their diff.
---

## Current changes

!`git diff HEAD`

## Instructions

Summarize the changes above in two or three bullet points, then list any risks you notice such as missing error handling, hardcoded values, or tests that need updating. If the diff is empty, say there are no uncommitted changes.
```

`/summarize-changes` מפעיל אותו. בגלל ה-`description`, ‏Claude יכול גם להפעיל אותו לבד כשמישהו שואל "מה שיניתי?". השורה `` !`git diff HEAD` `` רצה לפני ש-Claude רואה את הקובץ, והפלט שלה מחליף אותה. כך ה-skill מתחיל עם ה-diff בפנים, בלי צעד נוסף.

## שדות ה-frontmatter החשובים

| שדה | מה הוא עושה |
|---|---|
| `description` | מתי להשתמש. Claude מחליט לפיו אם לטעון את ה-skill |
| `disable-model-invocation: true` | רק `/name` מפעיל אותו. ל-skills עם תופעות לוואי, כמו deploy |
| `user-invocable: false` | מוסתר מתפריט ה-`/`. רק Claude טוען אותו |
| `allowed-tools` | כלים שרצים בלי לשאול, בתור שבו ה-skill הופעל |
| `argument-hint` | רמז לארגומנטים בהשלמה האוטומטית |
| `context: fork` | מריץ את ה-skill ב-subagent, בחלון הקשר נפרד |
| `model`, ‏`effort` | מודל ורמת חשיבה ל-skill הזה |
| `paths` | נטען אוטומטית רק כשעובדים על קבצים מתאימים |

ה-`description` הוא השדה החשוב ביותר. הוא נטען בכל סשן, והוא מה ש-Claude רואה כשהוא מחליט. כותבים בו מה ה-skill עושה ומתי להשתמש בו, במילים שמשתמש באמת יגיד.

## ארגומנטים

`/fix-issue 123` מעביר את `123` ל-`$ARGUMENTS`. ‏`$0`, ‏`$1` וכן הלאה הם ארגומנטים לפי מיקום. אם אין placeholder בקובץ, הארגומנטים מתווספים בסוף. ‏`${CLAUDE_SKILL_DIR}` הוא הנתיב של תיקיית ה-skill, למשל כדי להריץ סקריפט שנמצא לידו.

## קבצי עזר

`SKILL.md` נשאר קצר, מתחת ל-500 שורות, ומפנה לקבצים לידו: ‏`reference.md` לחומר ארוך, ‏`examples.md` לדוגמאות, ‏`scripts/` לסקריפטים. Claude קורא אותם רק כשהם נחוצים, אז חומר עזר ארוך לא עולה הקשר עד שצריך אותו.

## skills מובנים

חלק מהפקודות של Claude Code הן skills שמגיעים איתו, ביניהם `/code-review`, ‏`/simplify`, ‏`/batch`, ‏`/loop`, ‏`/debug`, ‏`/verify`, ‏`/run` ו-`/claude-api`. ‏`skillOverrides` בהגדרות משנה את ההתנהגות של כל skill:

```json
{ "skillOverrides": { "code-review": "user-invocable-only", "auto-mode-setup": "off" } }
```

הערכים הם `on`, ‏`name-only`, ‏`user-invocable-only` ו-`off`.

## מתי skill

כשאותה בקשה חוזרת, כשיש תהליך עם כמה צעדים קבועים, או כשיש חומר עזר שצריך רק לפעמים. מה שנכון בכל שיחה שייך ל-`CLAUDE.md`, ומה שחייב לקרות כל פעם שייך ל-hook. כדי לשתף skills בין ריפואים, אורזים אותם ב-plugin.
