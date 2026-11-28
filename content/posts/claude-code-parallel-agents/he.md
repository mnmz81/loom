---
title: "עבודה במקביל ב-Claude Code: agent view, צוותים ו-workflows"
summary: "כמה סשנים של Claude Code בבת אחת: סשנים ברקע עם claude agents, צוותי סוכנים עם רשימת משימות משותפת, ו-workflows שמריצים עשרות subagents מסקריפט. מתי כל אחד, ומה זה עולה."
date: 2026-11-28
tags: [claude-code, agents]
series: { key: claude-code, order: 22 }
---

נבדק מול [Run agents in parallel](https://code.claude.com/docs/en/agents), ‏[Agent view](https://code.claude.com/docs/en/agent-view), ‏[Agent teams](https://code.claude.com/docs/en/agent-teams) ו-[Dynamic workflows](https://code.claude.com/docs/en/workflows) על Claude Code 2.1.329. חלק מהפיצ'רים כאן ב-research preview או ניסיוניים, והפקודות עשויות להשתנות.

## האפשרויות

| דרך | מה היא נותנת | מתי |
|---|---|---|
| Subagents | עובדים בתוך סשן אחד שמחזירים סיכום | משימת צד שתציף את ההקשר |
| Agent view | מסך אחד לסשנים שרצים ברקע | כמה משימות עצמאיות שהעברתם |
| Agent teams | סשנים שמתאמים ביניהם, עם משימות והודעות | פרויקט שמחולק לחלקים תלויים |
| Dynamic workflows | סקריפט שמריץ הרבה subagents ובודק תוצאות | עבודה שגדולה מכמה subagents |

כל סשן נוסף צורך טוקנים משלו, ולכן עבודה במקביל מכפילה את השימוש.

## סשנים ברקע

```bash
claude --bg "investigate the flaky SettingsChangeDetector test"
claude --bg --name "flaky-test" "investigate the flaky SettingsChangeDetector test"
claude agents
```

`--bg` מתחיל סשן ברקע וחוזר מיד ל-shell. ‏`claude agents` פותח מסך שמציג את כל הסשנים, עם מצב לכל אחד: עובד, מחכה לתשובה, הושלם או נכשל. כל שורה שמקלידים בתחתית המסך מתחילה סשן חדש.

| מקש | מה הוא עושה |
|---|---|
| `Enter` או `→` | נכנס לסשן |
| `Space` | הצצה, עם תיבה לענות בלי להיכנס |
| `←` על שורה ריקה | יוצא מסשן חזרה למסך, או שולח את הסשן הנוכחי לרקע |
| `Ctrl+X` | עוצר. לחיצה נוספת תוך שתי שניות מוחקת |
| `Ctrl+T` | מצמיד, כדי שהתהליך לא ייעצר כשהוא לא פעיל |

מה-shell: ‏`claude attach <id>`, ‏`claude logs <id>`, ‏`claude stop <id>`, ו-`claude rm <id>`, שמוחק את הסשן ואת ה-worktree שלו אם אין בו עבודה. בתוך סשן, ‏`/bg` מעביר אותו לרקע, ו-`/fork` פותח עותק שלו ברקע.

סשנים ברקע עוברים ל-worktree משלהם ב-`.claude/worktrees/` לפני שהם עורכים, כדי שלא יתנגשו. הם רצים מקומית: שורדים מצב שינה, ונעצרים כשהמחשב נכבה.

## צוותי סוכנים

ניסיוני, וכבוי כברירת מחדל:

```json
{ "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" } }
```

הסשן הראשי הוא ראש הצוות. חברי הצוות הם מופעים נפרדים, כל אחד עם הקשר משלו, עם רשימת משימות משותפת ותיבת הודעות. הם שולחים הודעות זה לזה, ואפשר לכתוב לכל אחד מהם ישירות. התיעוד ממליץ להתחיל עם 3 עד 5 חברי צוות, ועם 5 עד 6 משימות לכל אחד.

- **תצוגה**: כברירת מחדל הכול בטרמינל אחד. ‏`↑`/`↓` בוחרים חבר צוות ו-`Ctrl+T` מציג את המשימות. עם tmux או iTerm2 אפשר חלון נפרד לכל אחד: ‏`"teammateMode": "auto"`.
- **בקרת איכות**: ה-hooks ‏`TaskCompleted` ו-`TeammateIdle` עם `exit 2` מחזירים משימה לעבודה.
- **מגבלות**: צוות אחד לסשן, בלי צוותים מקוננים, ו-`/resume` ו-`/rewind` לא משחזרים את חברי הצוות.

## workflows

סקריפט JavaScript ש-Claude כותב ומריץ ברקע, ושמפעיל subagents לפי תוכנית. התוצאות הביניים נשארות במשתנים של הסקריפט, וההקשר של Claude מקבל רק את התשובה הסופית. כך אפשר להריץ עשרות או מאות סוכנים.

```text
ultracode: audit every API endpoint under src/routes/ for missing auth checks
```

המילה `ultracode` בבקשה (או "use a workflow") מבקשת workflow. ‏`/effort ultracode` מפעיל את זה לכל הסשן. לפני ההרצה Claude מציג את הסקריפט לאישור, ו-`Ctrl+G` פותח אותו לקריאה. ‏`/workflows` מציג ריצות ושלבים: ‏`p` עוצר וממשיך, ‏`x` עוצר סוכן או את כל הריצה, ‏`s` שומר את הסקריפט ל-`.claude/workflows/` כפקודה חוזרת.

- **מגבלות**: עד 16 סוכנים במקביל, ו-1,000 לריצה.
- **עלות**: מעל 25 סוכנים או 1.5 מיליון טוקנים צפויים מופיעה אזהרה.
- **מובנה**: ‏`/deep-research <question>` מחפש במקורות, מצליב ביניהם ומחזיר דוח עם מקורות.

## איך לבחור

- **משימה אחת שקוראת הרבה**: subagent.
- **כמה משימות שלא תלויות זו בזו**: ‏`--bg` ו-`claude agents`, כל אחת ב-worktree.
- **חלקים שצריכים לדבר זה עם זה**: צוות.
- **אותה פעולה על מאות קבצים, או בדיקה צולבת**: workflow, או `/batch` לשינוי מכני.
