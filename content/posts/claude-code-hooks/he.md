---
title: "Hooks ב-Claude Code: פקודה שרצה בכל פעם, בלי לבקש"
summary: "Hook מריץ פקודה, בקשת HTTP או prompt באירוע של Claude Code: לפני כלי, אחרי עריכה, בסוף תור. האירועים החשובים, המבנה בהגדרות, קודי יציאה, פלט JSON, ושלוש דוגמאות מהתיעוד."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 19 }
---

נבדק מול [Hooks guide](https://code.claude.com/docs/en/hooks-guide) ו-[Hooks reference](https://code.claude.com/docs/en/hooks) על Claude Code 2.1.329.

הוראה ב-`CLAUDE.md` היא בקשה, ו-Claude יכול לשכוח אותה. Hook רץ כל פעם שהאירוע קורה, כי Claude Code מריץ אותו ולא המודל. מי שרוצה לשנות את Claude Code מבפנים, כולל הממשק, ימצא את זה ב[סדרת ה-mods](he/posts/claude-code-mods/).

## האירועים החשובים

| אירוע | מתי | יכול לחסום? |
|---|---|---|
| `PreToolUse` | לפני קריאה לכלי | כן: לחסום, לאשר או לשאול |
| `PostToolUse` | אחרי שכלי הצליח | הכלי כבר רץ. אפשר להחזיר ל-Claude הודעה |
| `UserPromptSubmit` | כששולחים בקשה, לפני שהיא מעובדת | כן. אפשר גם להוסיף הקשר |
| `Stop` | כש-Claude מסיים לענות | כן: ממשיך לעבוד |
| `SessionStart` | בתחילת סשן, ב-resume ואחרי דחיסה | לא. הפלט נכנס להקשר |
| `Notification` | כש-Claude Code שולח התראה | לא |
| `PreCompact` | לפני דחיסה | כן. הפלט הופך להנחיות לסיכום |

יש יותר מ-30 אירועים, ביניהם `SubagentStop`, ‏`SessionEnd`, ‏`FileChanged` ו-`ConfigChange`. ‏`/hooks` מציג את כל ה-hooks שמוגדרים ומאיזה קובץ כל אחד הגיע.

## המבנה

Hooks יושבים ב-`settings.json`, באותם שלושה מקומות: משתמש, פרויקט ו-local. הם יכולים להגיע גם מ-plugin, וגם מה-frontmatter של skill או subagent. שלוש רמות: אירוע, קבוצות עם `matcher`, ורשימת handlers.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \"$f\"" }
        ]
      }
    ]
  }
}
```

זו הדוגמה הראשונה מהתיעוד: אחרי כל עריכה, prettier מפרמט את הקובץ. ‏`matcher` עם אותיות ו-`|` הוא רשימה מדויקת של שמות כלים. כל תו אחר הופך אותו ל-regex, למשל `mcp__memory__.*`. ‏`"*"` או matcher ריק מתאימים להכול.

סוגי handlers: ‏`command`, ‏`http`, ‏`mcp_tool`, ‏`prompt`, ו-`agent` (ניסיוני).

## קלט ופלט

ה-hook מקבל JSON ב-stdin: ‏`session_id`, ‏`cwd`, ‏`permission_mode`, ‏`hook_event_name`, ובאירועי כלים גם `tool_name` ו-`tool_input`. ההחלטה עוברת בקוד היציאה:

| קוד | משמעות |
|---|---|
| `0` | הצלחה. ב-`UserPromptSubmit` וב-`SessionStart`, ה-stdout נכנס להקשר של Claude |
| `2` | חסימה. ה-stderr הוא הסיבה, ו-Claude רואה אותו |
| כל קוד אחר | שגיאה שלא חוסמת. הפעולה ממשיכה |

`exit 1` לא חוסם. למדיניות משתמשים תמיד ב-`exit 2`. גם `exit 0` ב-`PreToolUse` לא מאשר את הקריאה: בקשת ההרשאה הרגילה עדיין חלה.

לשליטה מדויקת יותר, יוצאים עם 0 ומדפיסים JSON:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Database writes are not allowed"
  }
}
```

`permissionDecision` מקבל `allow`, ‏`deny` או `ask`. ‏`additionalContext` בתוך `hookSpecificOutput` מוסיף טקסט להקשר של Claude.

## לחסום קבצים מוגנים

`.claude/hooks/protect-files.sh`, מהתיעוד, ואחריו `chmod +x`:

```bash
#!/bin/bash
INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

PROTECTED_PATTERNS=(".env" "package-lock.json" ".git/")

for pattern in "${PROTECTED_PATTERNS[@]}"; do
  if [[ "$FILE_PATH" == *"$pattern"* ]]; then
    echo "Blocked: $FILE_PATH matches protected pattern '$pattern'" >&2
    exit 2
  fi
done

exit 0
```

נרשם ב-`PreToolUse` עם `"matcher": "Edit|Write"` והפקודה `"$CLAUDE_PROJECT_DIR"/.claude/hooks/protect-files.sh`. ‏`$CLAUDE_PROJECT_DIR` מצביע על שורש הפרויקט גם בתוך worktree. ה-hook רואה רק את כלי העריכה, ו-Bash עדיין יכול לשנות את הקבצים. לחסימה מלאה מוסיפים כלל `deny` ו-sandbox.

## התראה כש-Claude מחכה

ב-`~/.claude/settings.json`, ב-macOS:

```json
{
  "hooks": {
    "Notification": [
      {
        "matcher": "",
        "hooks": [
          { "type": "command", "command": "osascript -e 'display notification \"Claude Code needs your attention\" with title \"Claude Code\"'" }
        ]
      }
    ]
  }
}
```

ב-Linux: ‏`notify-send 'Claude Code' 'Claude Code needs your attention'`. ‏matcher כמו `permission_prompt` או `idle_prompt` מצמצם את ההתראה לסוג אחד.

## Stop: לא לסיים לפני שהבדיקה עוברת

Hook של `Stop` שיוצא עם 2 משאיר את Claude עובד, וה-stderr אומר לו מה עוד לא תקין. ‏`"command": "npm test 1>&2 || exit 2"` מכריח אותו להמשיך עד שהטסטים עוברים. בכניסה חוזרת השדה `stop_hook_active` הוא `true`, וכך אפשר למנוע לולאה אינסופית. ‏`/goal` בנוי על אותו מנגנון.

## מגבלות ואבטחה

- **זמן**: ‏600 שניות כברירת מחדל ל-command, ‏30 שניות ל-`UserPromptSubmit`. ‏`timeout` משנה, בשניות.
- **הרשאות**: hook מסוג command הוא פקודת shell שרצה עם כל ההרשאות שלכם, מחוץ ל-sandbox. קוראים כל hook לפני שמוסיפים אותו, במיוחד אחד שמגיע מ-plugin או מריפו של מישהו אחר.
- **אמון**: hooks של פרויקט רצים רק אחרי שאישרתם שאתם סומכים על התיקייה. ב-`claude -p` הם רצים גם בלי האישור הזה, אלא אם מוסיפים `--bare`.
