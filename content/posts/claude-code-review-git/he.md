---
title: "לבדוק מה Claude Code כתב: ‏/code-review, ‏git ו-/ship"
summary: "Claude כותב מהר, והאחריות על הקוד נשארת שלכם. סקירה עם /code-review ברמות שונות, תיקון אוטומטי, עבודה עם git ו-PR, ו-/ship שעושה commit, push, PR ומעקב אחרי CI."
date: 2026-11-28
tags: [claude-code, dev-tools, git]
series: { key: claude-code, order: 8 }
---

נבדק מול [Local code review](https://code.claude.com/docs/en/code-review-local) ו-[/ship and /steward](https://code.claude.com/docs/en/ship-command) על Claude Code 2.1.329.

## לפני הכול: לקרוא את ה-diff

Claude מסיים כשהקוד נראה לו נכון, ולכן "סיימתי" שלו הוא לא סקירה. שלושה הרגלים פשוטים:

- **`git diff`** (או `! git diff` מתוך הסשן) לפני כל commit. בדסקטופ וב-VS Code ה-diff מוצג ויזואלית.
- **לבקש ראיה**: את הפלט של הטסטים, לא את המשפט "הטסטים עוברים".
- **commit לפני משימה גדולה**. כך `git diff` מראה בדיוק מה הוא שינה, ו-`git restore` מבטל את מה שלא רוצים.

Claude עושה commit רק כשמבקשים. הוא יודע לכתוב הודעת commit, ליצור branch ולפתוח PR עם `gh`:

```text
commit my changes with a descriptive message, then create a pr
```

## /code-review

סקירה של השינויים, בחלון הקשר נפרד. היא עובדת בכל תוכנית ונספרת במכסה. ‏`/review` הוא שם נוסף לאותה פקודה.

| מה | פקודה |
|---|---|
| ה-branch מול upstream, כולל שינויים שלא נשמרו | `/code-review` |
| טווח commits | `/code-review main...my-feature` |
| PR לפי מספר | `/code-review 1234` |
| תיקייה | `/code-review src/auth` |
| יותר כיסוי | `/code-review high` |
| להחיל את התיקונים | `/code-review --fix` |
| להעלות הערות ל-PR | `/code-review 1234 --comment` |

הרמות הן `low`, ‏`medium`, ‏`high`, ‏`xhigh` ו-`max`. ב-`low` מדווחים רק ממצאים שהסוקר בטוח בהם, וברמות הגבוהות הכיסוי רחב יותר. Claude Code זוכר את הרמה האחרונה שהקלדתם. ‏`ultra` היא לא רמה: היא מריצה סקירה מרובת סוכנים בענן, ונדרשת התחברות ל-claude.ai.

בטרמינל הסקירה רצה ברקע כ-subagent, והממצאים מגיעים כשהיא מסתיימת. תיקונים של `--fix` ברקע לא נכנסים ל-checkpoints של `/rewind`, ולכן מבטלים אותם עם git.

`/simplify` עושה משהו אחר: הוא מחפש רק קוד שאפשר לפשט, ומחיל את התיקונים. לבאגים משתמשים ב-`/code-review`.

## /ship ו-/steward

`/ship` עושה את כל הדרך: commit, ‏push, פתיחת PR, סקירה עם `/code-review`, ואז "watch" שמטפל בהערות סקירה ובבדיקות CI שנכשלו עד שה-PR מוכן. את ה-merge עושים אתם.

```text
/ship
/ship low 41
/steward
```

- `/ship low 41` עובד על PR קיים מספר 41 ברמת סקירה נמוכה.
- `/steward` מדלג על ה-commit והסקירה ומתחיל רק את ה-watch, למשל על PR פתוח שלכם.
- `/ship stop` עוצר את ה-watch.

דרישות: Claude Code ‏2.1.330 ומעלה, ‏GitHub CLI ‏2.63 ומעלה אחרי `gh auth login`, ו-CLI מקומי. בענן הפקודות לא קיימות. ה-watch לא מתחיל ב-Windows עצמו, בסשן ברקע או ב-`bypassPermissions`.

כמה דברים שכדאי לדעת:

- `/ship` רץ בלי לבקש אישור. לפני ה-commit ולפני ה-push מוצגת שורת "Esc to cancel". ‏commit שביטלתם לפני ה-push מבטלים עם `git reset HEAD~1`.
- בריפו ציבורי הוא לא עושה commit לשינויים שלא נשמרו. הוא מחפש סודות רק לפי שם קובץ, כמו `.env`, אז hook שחוסם סודות עדיין נחוץ.
- ה-watch חוסם merge, ‏approve, ‏auto-merge ו-force-push כש-Claude פועל בלי הודעה מכם.
- ה-watch מריץ את הטסטים שלכם, וקוד מה-branch הבסיסי, עם ההרשאות שלכם.

הוראות מיוחדות לריפו, למשל אילו בדיקות להריץ, כותבים ב-`.claude/skills/steward/SKILL.md`.

## חתימה ב-commits

Claude Code מוסיף ל-commits שורת `Co-Authored-By` ול-PR שורה שאומרת שנוצר עם Claude Code. ההגדרה `attribution` ב-`settings.json` משנה או מסתירה אותן, עם `attribution.commit` ו-`attribution.pr`. ‏`includeGitInstructions: false` מוריד מההקשר את ההוראות המובנות לכתיבת commits ו-PRs, אם יש לכם הוראות משלכם ב-`CLAUDE.md`.
