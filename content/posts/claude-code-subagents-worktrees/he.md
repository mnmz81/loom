---
title: "Subagents ו-worktrees ב-Claude Code"
summary: "Subagent הוא Claude נוסף בחלון הקשר משלו, שמחזיר רק סיכום. ה-subagents המובנים, איך כותבים אחד ב-.claude/agents/, איך מפעילים אותו, ואיך worktrees נותנים לכל משימה עותק נפרד של הריפו."
date: 2026-11-28
tags: [claude-code, agents]
series: { key: claude-code, order: 21 }
---

נבדק מול [Custom subagents](https://code.claude.com/docs/en/sub-agents) ו-[Worktrees](https://code.claude.com/docs/en/worktrees) על Claude Code 2.1.329. הרעיון הכללי של סוכן שמפעיל סוכנים: ‏[הפוסט על סוכנים](he/posts/ai-agents/).

## למה subagent

משימה שקוראת עשרות קבצים ממלאת את חלון ההקשר הראשי. ‏subagent עושה אותה בחלון משלו ומחזיר רק את הסיכום, כך שהשיחה הראשית נשארת קצרה. הוא לא רואה את השיחה שלכם. הוא מקבל system prompt, את הודעת ההאצלה, ‏`CLAUDE.md` ותמונת מצב של git.

## המובנים

| שם | מה הוא עושה |
|---|---|
| Explore | חיפוש וקריאה מהירים, בלי עריכה. רמות: `quick`, ‏`medium`, ‏`very thorough` |
| Plan | מחקר ל-plan mode, קריאה בלבד |
| general-purpose | כל הכלים, למשימות מורכבות |

Claude בוחר subagent לפי ה-`description` שלו. אפשר גם לבקש במפורש: "use a subagent to investigate how our auth system handles token refresh".

## subagent משלכם

קובץ Markdown ב-`.claude/agents/` (לפרויקט) או ב-`~/.claude/agents/` (לכל הפרויקטים):

```markdown
---
name: code-reviewer
description: Reviews code for quality and best practices. Use after code changes.
tools: Read, Glob, Grep
model: sonnet
---

You are a code reviewer. When invoked, analyze the code and provide
specific, actionable feedback on quality, security, and best practices.
```

| שדה | מה הוא עושה |
|---|---|
| `name`, ‏`description` | חובה. Claude מחליט לפי ה-`description` מתי להאציל |
| `tools` | רשימת הכלים. בלעדיה, כל הכלים |
| `model` | `sonnet`, ‏`opus`, ‏`haiku`, ‏`fable`, שם מלא, או `inherit` |
| `permissionMode` | מצב הרשאות משלו |
| `skills` | skills שנטענים מראש |
| `isolation: worktree` | רץ ב-worktree זמני משלו |
| `memory` | תיקיית זיכרון משלו, ברמת `user`, ‏`project` או `local` |
| `background: true` | תמיד רץ ברקע |

`model: haiku` חוסך במשימות פשוטות, ו-`tools: Read, Glob, Grep` הופך סוקר לקורא בלבד. שינויים בקובץ נכנסים לתוקף תוך שניות. ‏`claude plugin validate .claude/agents` בודק את הקבצים.

## להפעיל

- **אוטומטית**: Claude מתאים את המשימה ל-`description`.
- **במילים**: "Use the code-reviewer subagent on the last commit".
- **עם `@`**: ‏`@agent-code-reviewer` בבקשה.
- **כל הסשן**: ‏`claude --agent code-reviewer`.

subagents מותאמים ש-Claude מפעיל רצים ברקע כברירת מחדל, ובקשות הרשאה שלהם מופיעות בסשן הראשי עם השם שלהם. ‏`/tasks` מראה מה רץ. אפשר לקנן עד שלוש רמות, ועד 20 subagents רצים בבת אחת.

כדי לבטל subagent: ‏`"deny": ["Agent(Explore)"]`.

## worktrees

worktree הוא עותק עבודה נוסף של אותו ריפו, על branch משלו. שתי משימות במקביל לא דורסות זו את זו.

```bash
claude -w feature-auth
claude -w "#1234"
```

הראשונה יוצרת `.claude/worktrees/feature-auth/` על branch בשם `worktree-feature-auth`. השנייה פותחת worktree מ-PR מספר 1234. מוסיפים `.claude/worktrees/` ל-`.gitignore`.

worktree חדש לא כולל קבצים שב-`.gitignore`, כמו `.env`. ‏`.worktreeinclude`, בתחביר של `.gitignore`, מעתיק אותם:

```text
.env
.env.local
config/secrets.json
```

`node_modules` ותלויות אחרות צריך להתקין מחדש בכל worktree.

ה-branch מתחיל כברירת מחדל מה-branch הראשי המעודכן של ה-remote. ‏`{"worktree": {"baseRef": "head"}}` מתחיל מה-HEAD המקומי, כולל commits שלא נדחפו.

## ניקוי

ביציאה מסשן ב-worktree, ‏Claude Code בודק אם יש שינויים או commits חדשים. worktree נקי בלי שם נמחק לבד. עם שם, או כשיש בו עבודה, הוא שואל אם לשמור. ב-`claude -p` אין ניקוי, ומוחקים עם `git worktree remove`.

`/batch` משלב את שניהם: הוא מפצל שינוי גדול ל-5 עד 30 subagents, כל אחד ב-worktree משלו. על עבודה במקביל בהיקף גדול יותר, הפוסט הבא.
