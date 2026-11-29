---
title: "Sandbox ב-Claude Code: גבולות לקבצים ולרשת"
summary: "ה-sandbox מגביל את פקודות ה-Bash של Claude Code ברמת מערכת ההפעלה: כתיבה רק בתיקיית העבודה, ורשת רק לדומיינים שאישרתם. איך מפעילים, מה הוא לא מכסה, ומתי צריך קונטיינר."
date: 2026-11-28
tags: [claude-code, security]
series: { key: claude-code, order: 15 }
---

נבדק מול [Sandboxing](https://code.claude.com/docs/en/sandboxing) ו-[Sandbox environments](https://code.claude.com/docs/en/sandbox-environments) על Claude Code 2.1.329.

כללי הרשאות בודקים את הטקסט של הפקודה, וקל לעקוף אותם, כמו שראינו בפוסט הקודם. ה-sandbox עובד ברמת מערכת ההפעלה: גם אם פקודה עוברת את הכללים, היא לא יכולה לכתוב מחוץ לתיקיות המותרות או להתחבר לשרת שלא אישרתם.

## מה הוא מגביל

ה-sandbox חל על Bash, ‏PowerShell ועל כל תהליך שהם מפעילים:

- **כתיבה**: רק בתיקיית העבודה, בתיקיית temp של המשתמש ובתיקיות שהוספתם עם `--add-dir`.
- **קריאה**: כמעט כל המחשב, כברירת מחדל גם `~/.ssh` ו-`~/.aws/credentials`, אלא אם חוסמים אותם.
- **רשת**: אין גישה ישירה. כל חיבור עובר דרך proxy שבודק את `allowedDomains`, שמתחילה ריקה.

## מערכות הפעלה

| מערכת | מנגנון |
|---|---|
| macOS | ‏Seatbelt, מובנה |
| Linux ו-WSL2 | ‏bubblewrap ו-socat. מתקינים עם `sudo apt-get install bubblewrap socat` |
| Windows עצמו, WSL1 | לא נתמך |

## להפעיל

`/sandbox` פותח לוח עם מצב, חריגים ותצורה, ושומר ל-`.claude/settings.local.json`. או ישירות בהגדרות:

```json
{
  "sandbox": {
    "enabled": true,
    "filesystem": { "allowWrite": ["~/.kube", "/tmp/build"] },
    "network": { "allowedDomains": ["github.com", "*.npmjs.org"] }
  }
}
```

יש שני מצבים. ב-auto-allow, פקודות שרצות בתוך ה-sandbox לא שואלות, חוץ מכללי `deny` וכללי `ask` ספציפיים כמו `Bash(git push *)`. ב-regular, כל פקודה עוברת את תהליך ההרשאות הרגיל.

לבדוק שזה עובד:

```bash
touch ~/sandbox-probe
curl --noproxy '*' https://example.com
```

הראשונה צריכה להיכשל עם `Operation not permitted` ב-macOS, או `Read-only file system` ב-Linux. השנייה צריכה להיכשל עם `Could not resolve host`.

## לחסום קריאה של סודות

```json
{
  "sandbox": {
    "enabled": true,
    "credentials": {
      "files": [{ "path": "~/.ssh", "mode": "deny" }, { "path": "~/.aws/credentials", "mode": "deny" }],
      "envVars": [{ "name": "GITHUB_TOKEN", "mode": "deny" }]
    }
  }
}
```

`mode` יכול להיות `deny` או `mask`. אפשרות קשוחה יותר היא `"denyRead": ["~/"]` עם `"allowRead": ["."]`, שמאפשרת לקרוא רק את הפרויקט.

## חריגים

- **`excludedCommands`**: פקודות שרצות מחוץ ל-sandbox, למשל `["docker compose *"]`.
- **פקודה שנכשלה בגלל ה-sandbox**: Claude יכול לבקש להריץ אותה שוב בלי sandbox, ומופיעה בקשת אישור "Bash command (unsandboxed)". ‏`"allowUnsandboxedCommands": false` מבטל את האפשרות הזו.
- **`failIfUnavailable`**: ‏Claude Code לא יעלה אם ה-sandbox לא זמין, במקום לרוץ בלעדיו בשקט.

## מה הוא לא מכסה

- הכלים של Claude עצמו, ‏Read, ‏Edit, ‏Write ו-WebFetch, וגם שרתי MCP ו-hooks. עליהם חלים כללי ההרשאות בלבד.
- פקודות שאתם מריצים עם `!` בשורת הקלט.
- Unix sockets כמו `/var/run/docker.sock`, שנותנים גישה למחשב המארח.
- ה-proxy לא בודק TLS, ולכן domain fronting אפשרי.

## כשצריך יותר

כדי לבודד את כל Claude Code ולא רק את Bash, יש כמה אפשרויות:

| סביבה | מה מבודד |
|---|---|
| sandbox runtime (`srt claude`) | כל התהליך, כולל כלי הקבצים, ‏MCP ו-hooks. בבטא |
| dev container | קונטיינר עם חומת אש. בריפו של Claude Code יש דוגמה להעתקה ל-`.devcontainer/` |
| VM | הבידוד החזק ביותר |
| ענן | ‏VM של Anthropic, לכל סשן |

`--dangerously-skip-permissions` מריצים רק באחת מהסביבות האלה, אף פעם על המחשב עצמו.
