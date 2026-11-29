---
title: "לתזמן את Claude Code: ‏/loop, תזכורות, /goal ומשימות בענן"
summary: "להריץ בקשה שוב ושוב עם /loop, תזכורת חד-פעמית, /goal שממשיך לעבוד עד שתנאי מתקיים, משימות מתוזמנות בענן עם /schedule, ו-channels שמעבירים הודעות מטלגרם או Discord לסשן."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 23 }
---

נבדק מול [Scheduled prompts](https://code.claude.com/docs/en/scheduled-tasks), ‏[Goals](https://code.claude.com/docs/en/goal), ‏[Scheduled tasks](https://code.claude.com/docs/en/routines) ו-[Channels](https://code.claude.com/docs/en/channels) על Claude Code 2.1.329.

## שלוש דרכים לתזמן

| איפה | רץ על | מרווח מינימלי | צריך |
|---|---|---|---|
| `/loop` | המחשב שלכם | דקה | סשן פתוח |
| משימות בדסקטופ | המחשב שלכם | דקה | האפליקציה פתוחה |
| משימות בענן | ‏VM של Anthropic | שעה | כלום. רץ גם כשהמחשב כבוי |

## /loop

```text
/loop 5m check the deploy and tell me when it's done
/loop check CI on this branch, and if it's red, fix it and push
/loop
```

- **עם מרווח**: רץ כל 5 דקות. יחידות: ‏`s`, ‏`m`, ‏`h`, ‏`d`.
- **בלי מרווח**: Claude בוחר בכל פעם מתי לבדוק שוב, בין דקה לשעה.
- **בלי כלום**: משימת תחזוקה מובנית שמסיימת עבודה פתוחה, מטפלת ב-PR של ה-branch ומנקה. ‏`.claude/loop.md` מחליף אותה בהוראות שלכם.

לולאה בלי מרווח עוצרים עם `Esc` על שורה ריקה. לולאה עם מרווח עוצרים כשמבקשים מ-Claude לבטל אותה. משימה חוזרת פוקעת אחרי 30 יום.

המשימות רצות רק כש-Claude Code פתוח ופנוי, בין תורות. משימה שהוחמצה רצה פעם אחת כשהוא מתפנה, בלי להשלים את כל מה שהוחמץ. ‏`--resume` מחזיר משימות עם מרווח, אבל לא לולאות שבהן Claude בוחר את התזמון.

## תזכורת חד-פעמית

```text
remind me at 3pm to push the release branch
```

Claude יוצר משימה שרצה פעם אחת ונמחקת. מאחורי הקלעים יש כלי cron עם ביטוי של חמישה שדות, ושעות לפי השעון המקומי. משימה על `:00` או `:30` יכולה לרוץ עד 90 שניות מוקדם, ולכן לדיוק בוחרים דקה כמו `9:03`.

## /goal

`/goal` לא מתזמן, אלא ממשיך: אחרי כל תור, מודל קטן בודק אם התנאי מתקיים, ואם לא, ‏Claude ממשיך לעבוד.

```text
/goal all tests in test/auth pass and the lint step is clean, or stop after 20 turns
```

- תנאי טוב הוא מצב סיום אחד שאפשר למדוד, עם הבדיקה ("`npm test` exits 0") והמגבלות ("no other test file is modified").
- הבודק רואה רק מה שמופיע בשיחה. הוא לא מריץ פקודות.
- `/goal` בלי ארגומנט מציג את המצב, ו-`/goal clear` מבטל.
- `/goal` לא משנה את מצב ההרשאות. כדי שירוץ בלי השגחה, משתמשים ב-auto.

הוא בנוי כ-Stop hook ברמת הסשן, ולכן לא זמין כש-`disableAllHooks` פעיל. אפשר גם בלי סשן: ‏`claude -p "/goal CHANGELOG.md has an entry for every PR merged this week"`.

## משימות בענן

הגדרה שמורה של prompt, ריפואים ו-connectors, שרצה על תשתית של Anthropic. נוצרת ב-claude.ai/code/routines, בלשונית Scheduled בדסקטופ, או מה-CLI:

```text
/schedule daily PR review at 9am
/schedule tomorrow at 9am, summarize yesterday's merged PRs
/schedule list
```

שלושה סוגי טריגרים, שאפשר לשלב:

- **לוח זמנים**: לא יותר מפעם בשעה.
- **API**: בקשת POST עם טוקן.
- **GitHub**: אירועים כמו PR שנפתח, release או issue, עם פילטרים.

כל ריצה משכפלת את הריפו מחדש, והעבודה הולכת ל-branches שמתחילים ב-`claude/`. הריצות מתחילות במצב auto. הפיצ'ר דורש התחברות ל-claude.ai בתוכנית Pro ומעלה, ולא עובד עם מפתח API או ספק ענן. הוא נמצא ב-research preview.

## channels

שרת MCP שמעביר הודעות לסשן פתוח ויכול לענות דרכו. יש plugins רשמיים לטלגרם, ל-Discord ול-iMessage. לטלגרם:

```bash
claude --channels plugin:telegram@claude-plugins-official
```

לפני כן מתקינים את ה-plugin, מגדירים טוקן של בוט עם `/telegram:configure`, ומצמידים את החשבון שלכם עם `/telegram:access pair`. רק שולחים מרשימת ההיתרים מגיעים לסשן. מי שנמצא ברשימה יכול גם לאשר בקשות הרשאה, אז לא מוסיפים אליה אף אחד שלא הייתם נותנים לו את המקלדת. ‏channels דורש Bun, והוא ב-research preview.
