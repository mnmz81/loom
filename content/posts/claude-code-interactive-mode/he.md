---
title: "מקלדת ב-Claude Code: קיצורים, מצבי קלט ו-vim"
summary: "הקיצורים שכדאי להכיר בסשן של Claude Code: לעצור, להחליף מצב ומודל, היסטוריה ועורך חיצוני. ‏! להרצת shell, ‏@ לקבצים, שורות מרובות, הדבקת תמונות, משימות ברקע, vim וקובץ keybindings."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 5 }
---

נבדק מול [Interactive mode](https://code.claude.com/docs/en/interactive-mode), ‏[Terminal configuration](https://code.claude.com/docs/en/terminal-config) ו-[Keyboard shortcuts](https://code.claude.com/docs/en/keybindings) על Claude Code 2.1.329. ‏`?` על שורה ריקה מציג את כל הקיצורים בתוך הסשן.

## לשלוט בריצה

| מקש | מה הוא עושה |
|---|---|
| `Esc` | עוצר את Claude באמצע ושומר את מה שנעשה. גם סוגר חלון ודוחה בקשת הרשאה |
| `Esc` `Esc` | עם טקסט בשורה: מנקה אותה (‏`↑` מחזיר). עם שורה ריקה: פותח את `/rewind` |
| `Ctrl+C` | עוצר פעולה שרצה. כשאין, לחיצה ראשונה מנקה את השורה והשנייה יוצאת |
| `Ctrl+D` פעמיים | יוצא |
| `Ctrl+B` | מעביר פקודת Bash או subagent שרצים לרקע. ב-tmux לוחצים פעמיים |
| `Ctrl+O` | מציג את ה-transcript המלא: פרטי כלים, זמנים, המודל של כל הודעה |
| `Ctrl+T` | מציג או מסתיר את רשימת המשימות של Claude |

## להחליף מצב ומודל

| מקש | מה הוא עושה |
|---|---|
| `Shift+Tab` | מחליף מצב הרשאות: Manual, ‏acceptEdits, ‏plan, ו-auto איפה שזמין |
| `Option+P` / `Alt+P` | מחליף מודל בלי למחוק את מה שהקלדתם |
| `Option+O` / `Alt+O` | מדליק או מכבה fast mode |
| `Option+T` / `Alt+T` | מדליק או מכבה extended thinking. אין לו השפעה על המודלים של דור 5, שתמיד חושבים |

ב-macOS, קיצורי ה-Option עובדים רק כש-Option מוגדר כ-Meta: ב-iTerm2 ‏Left Option = ‏`Esc+`, ב-Terminal של Apple ‏"Use Option as Meta Key" ב-Profiles ← Keyboard.

## לערוך את הבקשה

- **`↑` / `↓`**: היסטוריה. ‏`Ctrl+R` מחפש בה.
- **`Ctrl+G`**: פותח את הבקשה בעורך הטקסט שלכם, לבקשה ארוכה.
- **`Ctrl+S`**: מחביא את מה שכתבתם. לחיצה נוספת על שורה ריקה מחזירה אותו.
- **`Ctrl+Enter`**: שולח מיד הודעה שחיכתה בתור בזמן ש-Claude עבד.

שורה חדשה בלי לשלוח:

| דרך | איפה עובדת |
|---|---|
| `\` ואז `Enter` | בכל טרמינל |
| `Ctrl+J` | בכל טרמינל |
| `Shift+Enter` | ‏iTerm2, ‏Ghostty, ‏Kitty, ‏WezTerm, ‏Warp, ‏Windows Terminal 1.25 ומעלה. ב-VS Code וב-Cursor אחרי `/terminal-setup` |

הדבקה של יותר מ-800 תווים או יותר משלוש שורות מתכווצת ל-`[Pasted text #1 +120 lines]`. תמונה מדביקים עם `Ctrl+V` (ב-iTerm2 ‏`Cmd+V`), והיא מופיעה כ-`[Image #1]`.

## תווים בתחילת השורה

| תו | מה קורה |
|---|---|
| `/` | פקודה או skill |
| `!` | מצב shell: הפקודה רצה ישירות, והפלט נכנס להקשר של Claude |
| `@` | השלמה אוטומטית לנתיב קובץ |
| `?` | עזרה עם כל הקיצורים |

```text
! npm test
```

ככה מריצים פקודה שאתם יודעים מה היא עושה, בלי לחכות ש-Claude יחליט להריץ אותה, ו-Claude רואה את הפלט ומגיב עליו. פקודות במצב shell רצות מחוץ ל-sandbox. כדי ש-Claude לא יגיב אוטומטית לפלט, מגדירים `respondToBashCommands` ל-`false`.

## משימות ברקע

`Ctrl+B` מעביר לרקע פקודה ארוכה, למשל שרת פיתוח או build, ו-Claude ממשיך לעבוד. גם פקודה שחרגה מהזמן שלה עוברת לרקע לבד. ‏`/tasks` מציג את מה שרץ ברקע, והכול נסגר כשיוצאים מ-Claude Code.

## vim

מפעילים ב-`/config` ← Editor mode, או ב-`~/.claude/settings.json`:

```json
{ "editorMode": "vim", "vimInsertModeRemaps": { "jj": "<Esc>" } }
```

`Esc` עובר ל-NORMAL, ‏`i`/`a`/`o` חוזרים ל-INSERT, ויש תנועות, `dd`, `ciw`, ‏`.` ו-visual mode. ‏`Enter` שולח גם ב-INSERT, ושורה חדשה פותחים עם `o` או `Ctrl+J`.

## לשנות קיצורים

`/keybindings` יוצר את `~/.claude/keybindings.json`. שינויים נכנסים לתוקף בלי הפעלה מחדש:

```json
{
  "bindings": [
    {
      "context": "Chat",
      "bindings": { "ctrl+e": "chat:externalEditor", "ctrl+s": null, "meta+g": "command:compact" }
    }
  ]
}
```

`null` מבטל קיצור קיים, ו-`command:<name>` מריץ פקודת slash. ‏`Ctrl+C`, ‏`Ctrl+D` ו-`Ctrl+M` שמורים ואי אפשר לשנות אותם. ‏`claude --debug` מראה אזהרות אם הקובץ שגוי. את פקודות ה-slash עצמן מרכז [דף העזר](he/posts/claude-code-commands/).
