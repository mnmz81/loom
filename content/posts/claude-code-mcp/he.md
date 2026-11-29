---
title: "MCP ב-Claude Code: לחבר שרתים, scopes ו-/mcp"
summary: "להוסיף שרת MCP ל-Claude Code עם claude mcp add, ב-HTTP או stdio, בשלושה scopes. ‏.mcp.json משותף, התחברות עם OAuth, משתני סביבה, Tool Search, משאבים, מגבלות פלט, ואבטחה."
date: 2026-11-28
tags: [claude-code, mcp]
series: { key: claude-code, order: 18 }
---

נבדק מול [Connect to MCP servers](https://code.claude.com/docs/en/mcp-quickstart) ו-[Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp) על Claude Code 2.1.329. מה זה MCP ואיך הפרוטוקול עובד: ‏[MCP: the Model Context Protocol](he/posts/ai-mcp/).

## להוסיף שרת

```bash
claude mcp add --transport http claude-code-docs https://code.claude.com/docs/mcp
claude mcp add --transport http secure-api https://api.example.com/mcp --header "Authorization: Bearer your-token"
claude mcp add --env AIRTABLE_API_KEY=YOUR_KEY --transport stdio airtable -- npx -y airtable-mcp-server
```

- **`http`**: שרת מרוחק. זו ברירת המחדל לשרתים בענן.
- **`stdio`**: תהליך מקומי. כל מה שאחרי `--` הוא הפקודה שמפעילה אותו.
- **`sse`**: ישן. ‏Claude Code מנסה HTTP קודם, ונופל ל-SSE רק כשצריך.

## scopes

| scope | איפה נשמר | למי |
|---|---|---|
| `local` (ברירת מחדל) | `~/.claude.json`, תחת הפרויקט | אתם, בפרויקט הזה |
| `project` | `.mcp.json` בשורש הריפו | כל מי שעובד על הריפו |
| `user` | `~/.claude.json` | אתם, בכל הפרויקטים |

בוחרים עם `-s project` בזמן ההוספה. אי אפשר לשנות scope אחר כך: מסירים ומוסיפים מחדש. כששני שרתים באותו שם, ‏local גובר על project, שגובר על user.

`.mcp.json` משותף נראה כך:

```json
{
  "mcpServers": {
    "claude-code-docs": { "type": "http", "url": "https://code.claude.com/docs/mcp" },
    "playwright": { "type": "stdio", "command": "npx", "args": ["-y", "@playwright/mcp@latest"] }
  }
}
```

מפתחות לא שמים בקובץ שנכנס ל-git. ‏`${VAR}` ו-`${VAR:-default}` נפתחים מהסביבה ב-`command`, ‏`args`, ‏`env`, ‏`url` ו-`headers`, וכל מפתח יושב במשתנה סביבה של מי שמריץ. שרת מ-`.mcp.json` מחכה לאישור בפעם הראשונה שפותחים סשן.

## לנהל

| פקודה | מה היא עושה |
|---|---|
| `claude mcp list` | כל השרתים והמצב שלהם |
| `claude mcp get github` | הפרטים של שרת אחד |
| `claude mcp remove github` | מסיר שרת |
| `/mcp` | בתוך סשן: מצב, התחברות, חיבור מחדש, השבתה לפרויקט |

המצבים שמוצגים: `✔ Connected`, ‏`! Needs authentication`, ‏`✘ Failed to connect`, ‏`⏸ Pending approval`. שרת שדורש OAuth מחברים ב-`/mcp` ← Authenticate, ונפתח דפדפן. ‏`remove` מוחק את הטוקן בלי לבטל אותו בצד השרת. כדי לבטל, מריצים קודם `claude mcp logout <name>`.

## Tool Search

עם הרבה שרתים, הסכמות של כל הכלים היו תופסות חלק גדול מההקשר. Tool Search, שפעיל כברירת מחדל, טוען בהתחלה רק את שמות הכלים, ואת הסכמה רק כש-Claude צריך כלי מסוים. ‏`ENABLE_TOOL_SEARCH=false` טוען הכול מראש, ו-`"alwaysLoad": true` בשרת מסוים פוטר אותו.

## משאבים ו-prompts

- **משאב**: ‏`@github:issue://123` בבקשה מכניס את התוכן מהשרת, כמו `@` לקובץ.
- **prompt של השרת**: מופיע כפקודה, `/mcp__github__review_pr 123`.

## מגבלות

- **פלט**: ‏25,000 טוקנים לכל תשובה של כלי כברירת מחדל. ‏`MAX_MCP_OUTPUT_TOKENS=50000` מגדיל. תוצאה גדולה יותר נשמרת לקובץ.
- **זמן**: ‏`MCP_TIMEOUT` להפעלת שרת (30 שניות), ‏`MCP_TOOL_TIMEOUT` לקריאה לכלי, או `"timeout"` במילישניות לשרת אחד. קריאה שעוברת שתי דקות עוברת לרקע.

## אבטחה

מוסיפים רק שרתים שסומכים עליהם. שרת MCP רץ עם ההרשאות שלכם, ושרת שמביא תוכן מבחוץ, כמו דפי אינטרנט או issues, יכול להכניס prompt injection להקשר. ב-`claude -p`, ב-Agent SDK ובענן, שרתים מ-`.mcp.json` נטענים בלי לשאול. ריפו שלא סומכים עליו מריצים עם `--strict-mcp-config`, שטוען רק את מה שמעבירים ב-`--mcp-config`.

כדי לאשר כלים של שרת בלי בקשות הרשאה: `"allow": ["mcp__github__*"]`. על הסיכונים הרחבים יותר: ‏[אבטחת מערכות AI](he/posts/ai-security/).
