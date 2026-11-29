---
title: "מצבי הרשאות ב-Claude Code: מתי הוא שואל ומתי לא"
summary: "שישה מצבי הרשאות: Manual, ‏acceptEdits, ‏plan, ‏auto, ‏dontAsk ו-bypassPermissions. מה כל אחד מאשר לבד, איך עוברים ביניהם, איך plan mode עובד, ומה המסווג של auto חוסם."
date: 2026-11-28
tags: [claude-code, security]
series: { key: claude-code, order: 13 }
---

נבדק מול [Permission modes](https://code.claude.com/docs/en/permission-modes) ו-[Configure auto mode](https://code.claude.com/docs/en/auto-mode-config) על Claude Code 2.1.329.

## ששת המצבים

| מצב | מה רץ בלי לשאול |
|---|---|
| `default` (מוצג כ-Manual) | קריאת קבצים בתיקיות העבודה. עריכה, shell ורשת שואלים |
| `acceptEdits` | גם עריכות, ו-`mkdir`, ‏`touch`, ‏`rm`, ‏`mv`, ‏`cp`, ‏`sed` על נתיבים בתוך תיקיות העבודה |
| `plan` | קריאה וחקירה בלבד. אין עריכה של קבצי מקור עד שמאשרים תוכנית |
| `auto` | מסווג בודק כל פעולה לפני שהיא רצה וחוסם את המסוכנות |
| `dontAsk` | רק כלים שאושרו מראש. כל מה שהיה שואל נדחה |
| `bypassPermissions` | הכול, חוץ מכללי `deny` ופעולות שאף מצב לא מאשר לבד |

`Shift+Tab` עובר בין `default`, ‏`acceptEdits` ו-`plan`, ו-`auto` כשהוא זמין. ‏`dontAsk` לא בסבב, ונכנסים אליו רק בדגל או בהגדרות.

```bash
claude --permission-mode plan
```

בהגדרות: `{"permissions": {"defaultMode": "acceptEdits"}}`. הדגל גובר על ההגדרה. קובץ הגדרות של פרויקט לא יכול לקבוע `auto` או `bypassPermissions`, כדי שריפו שתשכפלו לא יוכל להפעיל אותם בשבילכם.

## plan mode

Claude קורא, מחפש ושואל שאלות, ובסוף מציג תוכנית. אפשרויות האישור:

- **Yes, and use auto mode**: מבצע את התוכנית במצב auto.
- **Yes, manually approve edits**: מבצע, ושואל על כל עריכה.
- **No, keep planning**: ממשיכים לתכנן, עם ההערות שלכם.

`Ctrl+G` פותח את התוכנית בעורך, לתיקון לפני האישור. התוכניות נשמרות ב-`~/.claude/plans/`. דרכים להיכנס: ‏`Shift+Tab`, ‏`--permission-mode plan`, או `/plan` בתחילת הבקשה.

plan mode מתאים כשמשנים הרבה קבצים, כשהדרישה לא ברורה, או כשרוצים לראות את הגישה לפני שמשהו משתנה.

## auto

מגרסה 2.1.283, ‏`auto` הוא מצב ההתחלה בטרמינל וב-VS Code. ‏`claude -p` וה-Agent SDK מתחילים ב-`default`.

לפי התיעוד, המסווג חוסם כברירת מחדל:

- הורדה והרצה, כמו `curl ... | bash`
- deploy ו-migrations לפרודקשן
- `git push --force`, ‏`git reset --hard`, ‏`git clean -fd`
- `terraform destroy`
- merge של PR שלא אושר, וכתיבה למנהל סודות

ומאשר כברירת מחדל:

- פעולות קבצים מקומיות בתיקיית העבודה
- התקנת תלויות מ-lock file
- בקשות HTTP לקריאה
- push ל-branches של הריפו, חוץ משמות שנראים כמו deploy

כלל רחב כמו `Bash(*)` לא חל ב-auto, אבל כללים צרים כן. אחרי 3 חסימות רצופות או 20 בסך הכול, ‏auto נעצר וחוזר לשאול. החסימות האחרונות מופיעות ב-`/permissions`, ושם אפשר גם לאשר אותן.

התיעוד אומר במפורש ש-auto לא מבטיח בטיחות. בשביל נקודות שבהן אתם רוצים לאשר בעצמכם, למשל push או פתיחת PR, מוסיפים כלל `ask`:

```json
{ "permissions": { "ask": ["Bash(git push *)", "Bash(gh pr create *)"] } }
```

## לכוונן את auto

המסווג מקבל תיאור של הסביבה שלכם בפרוזה, ב-`~/.claude/settings.json` בלבד (מקובץ של פרויקט הוא מתעלם):

```json
{
  "autoMode": {
    "environment": ["$defaults", "Source control: github.example.com/acme-corp and all repos under it"]
  }
}
```

`$defaults` שומר את כללי ברירת המחדל. יש גם `allow`, ‏`soft_deny` ו-`hard_deny`. ‏`hard_deny` גובר על הכול, ובקשה מפורשת שלכם יכולה לגבור רק על `soft_deny`. ‏`claude auto-mode defaults` מציג את ברירות המחדל, ו-`/auto-mode-setup` עוזר לנסח את תיאור הסביבה.

## שני המצבים הקיצוניים

- **`dontAsk`** מתאים לסקריפט: מה שלא אושר מראש נדחה, במקום לחכות לתשובה שלא תגיע.

```bash
claude -p "run the test suite" --permission-mode dontAsk --allowedTools "Bash(npm test)" "Read"
```

- **`bypassPermissions`** (או `--dangerously-skip-permissions`) רק בתוך קונטיינר או VM. ב-Linux וב-macOS הוא לא עובד כ-root.

בכל המצבים, כולל bypass, כללי `deny` חלים. גם התיקיות `.git` ו-`.claude` מוגנות: עריכה שלהן שואלת, גם ב-`acceptEdits`. כללי ההרשאות עצמם הם הנושא של הפוסט הבא.
