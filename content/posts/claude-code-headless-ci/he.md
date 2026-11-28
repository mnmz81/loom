---
title: "Claude Code בלי טרמינל: ‏claude -p, ‏GitHub Actions ו-Agent SDK"
summary: "להריץ את Claude Code מסקריפט עם claude -p: פלט JSON, סכמה, הרשאות ל-CI והדגל --bare. ‏GitHub Actions עם @claude וסקירת PR אוטומטית, וה-Agent SDK ב-TypeScript וב-Python."
date: 2026-11-28
tags: [claude-code, ci-cd]
series: { key: claude-code, order: 24 }
---

נבדק מול [Programmatic use](https://code.claude.com/docs/en/headless), ‏[GitHub Actions](https://code.claude.com/docs/en/github-actions) ו-[Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview) על Claude Code 2.1.329.

## claude -p

```bash
claude -p "What does the auth module do?"
cat build-error.txt | claude -p "concisely explain the root cause of this build error"
claude -p "Summarize this project" --output-format json | jq -r '.result'
```

`-p` רץ עד הסוף, מדפיס ויוצא, עם קוד יציאה 0 בהצלחה. הפלט ב-`json` כולל `result`, ‏`session_id` ו-`total_cost_usd`. ‏`stream-json` עם `--verbose` מדפיס כל אירוע ברגע שהוא קורה.

לפלט במבנה קבוע:

```bash
claude -p "Extract function names from auth.py" \
  --output-format json \
  --json-schema '{"type":"object","properties":{"functions":{"type":"array","items":{"type":"string"}}},"required":["functions"]}' \
  | jq '.structured_output'
```

להמשיך שיחה בין קריאות: לוקחים את `session_id` מהפלט ומעבירים `--resume "$session_id"`, או `--continue` לשיחה האחרונה.

## הרשאות ב-CI

ב-`-p` אין מי שיענה לבקשת הרשאה, ולכן מה שלא אושר מראש נדחה. מאשרים בדיוק את מה שצריך:

```bash
claude -p "Look at my staged changes and create an appropriate commit" \
  --allowedTools "Bash(git diff *),Bash(git log *),Bash(git status *),Bash(git commit *)"
```

הרווח לפני `*` חשוב: ‏`Bash(git diff*)` יתאים גם ל-`git diff-index`. אפשרויות נוספות: ‏`--permission-mode acceptEdits` לעריכות, או `--permission-mode auto`, שבו המסווג מחליט. דחיות מופיעות ב-`permission_denials` בתוצאה.

## --bare

```bash
claude --bare -p "Summarize README.md" --allowedTools "Read"
```

`--bare` לא טוען hooks, ‏skills, ‏plugins, שרתי MCP, זיכרון ו-`CLAUDE.md`. הריצה זהה בכל מחשב, ושום דבר מהריפו לא רץ בלי שביקשתם. זה חשוב ב-CI: בלי `--bare`, ‏`-p` מריץ hooks ומחבר שרתי MCP של הפרויקט גם בתיקייה שלא אישרתם. במצב הזה ההתחברות היא רק עם `ANTHROPIC_API_KEY`. לפי התיעוד, ‏`--bare` יהפוך בעתיד לברירת המחדל של `-p`.

## GitHub Actions

הדרך המהירה: ‏`claude` בריפו, ואז `/install-github-app`. הפקודה מתקינה את ה-GitHub App, שומרת secret ופותחת PR עם ה-workflow. ההתקנה המהירה נותנת לאפליקציה הרשאות רחבות. אם רוצים רק את ה-action, אפשר להתקין ידנית עם Contents, ‏Issues ו-Pull requests בלבד.

workflow שמגיב ל-`@claude` בהערות:

```yaml
name: Claude Code
on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]
jobs:
  claude:
    if: contains(github.event.comment.body, '@claude')
    runs-on: ubuntu-latest
    permissions:
      contents: write
      pull-requests: write
      issues: write
      id-token: write
      actions: read
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 1
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
```

בלי `prompt`, ה-action מגיב ל-`@claude`. עם `prompt` הוא רץ על כל אירוע, כולל cron, למשל סקירה אוטומטית של כל PR. ‏`claude_args` מעביר דגלים כמו `--max-turns 5` ו-`--model`. במקום מפתח API אפשר `claude_code_oauth_token` מ-`claude setup-token`, שמשתמש במנוי.

- **סודות**: תמיד ב-secrets, אף פעם בקובץ. ‏PR מ-fork בריפו ציבורי לא מקבל secrets.
- **עלות**: דקות של Actions וגם טוקנים. ‏`--max-turns` ו-timeout מגבילים.

## Agent SDK

אותו מנוע, כספרייה: ‏`@anthropic-ai/claude-agent-sdk` ב-npm, ו-`claude-agent-sdk` ב-pip. בקיצור, לפי ה-quickstart:

```typescript
import { query } from "@anthropic-ai/claude-agent-sdk";

for await (const message of query({
  prompt: "Review utils.py for bugs that would cause crashes. Fix any issues you find.",
  options: { allowedTools: ["Read", "Edit", "Glob"], permissionMode: "acceptEdits" },
})) {
  if (message.type === "result") console.log(`Done: ${message.subtype}`);
}
```

לעומת `claude -p`, ה-SDK נותן הודעות כאובייקטים במקום פלט טקסט לפרסר, hooks והחלטות הרשאה כ-callbacks בקוד, כלים משלכם, וניהול סשנים (המשך ופיצול). דרוש Node 18.14 ומעלה או Python 3.10 ומעלה, וההתחברות היא עם `ANTHROPIC_API_KEY`. מוצר שבונים עליו לא יכול להציג את עצמו כ-Claude Code. על ה-harness שמסביב לסוכן: ‏[הפוסט על ה-harness](he/posts/ai-agent-harness/).
