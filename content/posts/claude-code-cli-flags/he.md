---
title: "פקודות ודגלים של claude בשורת הפקודה"
summary: "מה אפשר להריץ עם claude מה-shell עוד לפני שהסשן נפתח: תתי-פקודות כמו update, ‏auth, ‏doctor ו-purge, ודגלים למודל, להרשאות, לתיקיות, לכלים, ל-system prompt ולמצב -p."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 9 }
---

נבדק מול [CLI reference](https://code.claude.com/docs/en/cli-reference) ו-`claude --help` על Claude Code 2.1.329. פקודות ה-slash שבתוך הסשן מרוכזות ב-[דף העזר](he/posts/claude-code-commands/). כאן מדובר במה שמקלידים ב-shell.

## דרכים להפעיל

| פקודה | מה היא עושה |
|---|---|
| `claude` | סשן אינטראקטיבי |
| `claude "explain this project"` | סשן שמתחיל עם הבקשה הזו |
| `claude -p "query"` | עונה ויוצא, בלי סשן |
| `cat log \| claude -p "query"` | הפלט של הפקודה נכנס לבקשה |
| `claude -c` | ממשיך את השיחה האחרונה בתיקייה |
| `claude -r name "query"` | ממשיך סשן לפי שם או ID |

## תתי-פקודות

| פקודה | מה היא עושה |
|---|---|
| `claude update` | מעדכן לגרסה האחרונה |
| `claude install stable` | מתקין מחדש את הקובץ ה-native, מערוץ או בגרסה מסוימת |
| `claude auth status --text` | מי מחובר. קוד יציאה 0 אם מחובר, 1 אם לא |
| `claude doctor` | בדיקת התקנה והגדרות, בלי לפתוח סשן |
| `claude mcp` | ניהול שרתי MCP |
| `claude plugin` | ניהול plugins |
| `claude agents` | תצוגה של סשנים שרצים ברקע |
| `claude purge` | מוחק את המצב המקומי של פרויקט. ‏`--dry-run` מראה מה יימחק |
| `claude setup-token` | טוקן לשנה, ל-CI |
| `claude remote-control` | שרת Remote Control |

## דגלים לסשן

| דגל | מה הוא עושה |
|---|---|
| `--model sonnet` | מודל לסשן: `sonnet`, ‏`opus`, ‏`haiku`, ‏`fable` או שם מלא |
| `--effort high` | רמת חשיבה: `low` עד `max` |
| `--permission-mode plan` | מצב התחלה: `manual`, ‏`acceptEdits`, ‏`plan`, ‏`auto`, ‏`dontAsk`, ‏`bypassPermissions` |
| `--add-dir ../lib` | עוד תיקייה ש-Claude יכול לקרוא ולערוך |
| `-w feature-auth` | פותח ב-git worktree מבודד |
| `-n auth-refactor` | שם לסשן |
| `--chrome` | חיבור לדפדפן Chrome |
| `--advisor opus` | מודל יועץ לסשן הזה |

`--add-dir` נותן גישה לקבצים בלבד. ‏`CLAUDE.md` ורוב ההגדרות שבתיקייה הנוספת לא נטענים.

## דגלים לכלים ולהנחיות

| דגל | מה הוא עושה |
|---|---|
| `--allowedTools "Bash(git log *)" "Read"` | כלים שרצים בלי לשאול |
| `--disallowedTools "Bash(rm *)"` | חוסם קריאות מתאימות. שם בלי סוגריים מוריד את הכלי לגמרי |
| `--tools "Bash,Edit,Read"` | מגביל את הכלים המובנים לרשימה הזו |
| `--append-system-prompt "..."` | מוסיף טקסט לסוף ה-system prompt |
| `--system-prompt "..."` | מחליף את כל ה-system prompt |
| `--mcp-config servers.json` | טוען שרתי MCP מקובץ |
| `--settings settings.json` | קובץ הגדרות נוסף, או JSON בשורה |
| `--agents '{...}'` | מגדיר subagents ב-JSON |

`--append-system-prompt` כמעט תמיד עדיף על `--system-prompt`: ההחלפה מוחקת גם את ההוראות של Claude Code לעבודה עם הכלים.

## דגלים ל-`-p`

אלה עובדים רק במצב לא אינטראקטיבי:

| דגל | מה הוא עושה |
|---|---|
| `--output-format json` | פלט `text`, ‏`json` או `stream-json` |
| `--json-schema '{...}'` | פלט JSON שעומד בסכמה |
| `--max-turns 5` | מגבלה על מספר הצעדים |
| `--max-budget-usd 2` | עוצר כשההוצאה המשוערת מגיעה לסכום |
| `--fallback-model sonnet,haiku` | מודלים לנסות כשהראשי עמוס |
| `--bare` | בלי hooks, ‏skills, ‏plugins, ‏MCP, זיכרון ו-`CLAUDE.md` |

```bash
git log --oneline -20 | claude -p "summarize these commits" --output-format json --max-turns 3
```

`--bare` שימושי בסקריפט שצריך להתנהג אותו דבר בכל מחשב, בלי תלות בהגדרות האישיות. ‏`--max-budget-usd` הוא הערכה בצד הלקוח, לא תקרת חיוב. על `-p` ב-CI יש פוסט בסוף הסדרה.

## דגלים לבעיות

- **`--debug`**: לוג מפורט. ‏`--debug='mcp,startup'` מסנן לפי קטגוריה.
- **`--verbose`**: פלט מלא של כל צעד.
- **`--safe-mode`**: מפעיל בלי ההתאמות שלכם, כדי לבדוק אם אחת מהן גורמת לבעיה.

## דגל אחד בזהירות

`--dangerously-skip-permissions` שקול ל-`--permission-mode bypassPermissions`: ‏Claude מריץ כל פקודה ועורך כל קובץ בלי לשאול. כללי `deny` עדיין חלים, אבל שום דבר אחר לא עוצר אותו. משתמשים בו רק בתוך קונטיינר או VM מבודד. בכל מקרה אחר, ‏`auto` עושה את רוב העבודה בלי לשאול, ומסווג חוסם את הפעולות המסוכנות.
