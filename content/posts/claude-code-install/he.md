---
title: "התקנת Claude Code והסשן הראשון"
summary: "להתקין את Claude Code, להתחבר, לבדוק שהכול תקין ולפתוח סשן ראשון בפרויקט. ערוצי עדכון, ניהול כמה חשבונות, הסרה, והתקלות הנפוצות בהתקנה."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 2 }
---

נבדק מול [Quickstart](https://code.claude.com/docs/en/quickstart), ‏[Advanced setup](https://code.claude.com/docs/en/setup) ו-[Authentication](https://code.claude.com/docs/en/authentication) על Claude Code 2.1.329.

## דרישות

- macOS 13 ומעלה, Windows 10 ‏(1809) ומעלה, Ubuntu 20.04, Debian 10 או Alpine 3.19 ומעלה.
- 4GB זיכרון לפחות, מעבד x64 או ARM64, וחיבור לאינטרנט.
- ב-Windows מומלץ Git for Windows: בלעדיו Claude מריץ פקודות ב-PowerShell במקום Bash. ב-WSL 2 יש גם sandbox, ב-Windows עצמו אין.
- חשבון בתשלום: Pro, ‏Max, ‏Ultra, ‏Team או Enterprise, חשבון Console עם חיוב API, או ספק ענן. התוכנית החינמית של claude.ai לא כוללת את Claude Code.

## התקנה

ההתקנה המומלצת היא ה-native installer, שמתעדכן לבד ברקע:

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

ב-PowerShell: ‏`irm https://claude.ai/install.ps1 | iex`. הקובץ מותקן ב-`~/.local/bin/claude`.

דרכים אחרות:

| כלי | פקודה | מתעדכן לבד? |
|---|---|---|
| Homebrew | `brew install --cask claude-code` | לא |
| WinGet | `winget install Anthropic.ClaudeCode` | לא |
| apt / dnf / apk | `sudo apt install claude-code` | לא |
| npm (‏Node 22 ומעלה) | `npm install -g @anthropic-ai/claude-code@latest` | לא |

ב-npm לא משתמשים ב-`sudo`. ב-Homebrew וב-WinGet אפשר להפעיל עדכון אוטומטי עם `CLAUDE_CODE_PACKAGE_MANAGER_AUTO_UPDATE=1`.

## לבדוק שזה עובד

```bash
claude --version
claude doctor
```

הראשונה מדפיסה גרסה, למשל `2.1.329 (Claude Code)`. השנייה בודקת את ההתקנה ואת קבצי ההגדרות ומציעה תיקונים, בלי לפתוח סשן. בתוך סשן, ‏`/doctor` עושה את אותו הדבר.

## התחברות

מריצים `claude` בתיקיית הפרויקט, ונפתח דפדפן להתחברות. אם הדפדפן לא נפתח, לוחצים `c` כדי להעתיק את הקישור. בתוך סשן, ‏`/login` מחליף חשבון ו-`/logout` מתנתק. מה-shell: ‏`claude auth status --text`.

ב-macOS הפרטים נשמרים ב-Keychain. ב-Linux וב-Windows הם נשמרים ב-`~/.claude/.credentials.json`.

שתי מלכודות:

- **`ANTHROPIC_API_KEY` מוגדר בסביבה**: הוא גובר על המנוי, והשימוש מחויב לפי API. ‏`unset ANTHROPIC_API_KEY` מחזיר למנוי, ו-`/status` מראה מה פעיל.
- **שני חשבונות, למשל עבודה ובית**: תיקיית הגדרות נפרדת לכל אחד.

```bash
alias claude-work='CLAUDE_CONFIG_DIR=~/.claude-work claude'
```

## הסשן הראשון

```bash
cd ~/code/my-project
claude
```

מתחילים בשאלות שלא משנות כלום: "מה הפרויקט הזה עושה?", "איפה נקודת הכניסה?", "תסביר את מבנה התיקיות". אחר כך `/init` יוצר קובץ `CLAUDE.md` התחלתי עם הפקודות והמוסכמות שהוא מצא. פעם אחת לפרויקט מספיקה, ועל הקובץ עצמו יש פוסט בהמשך הסדרה.

כמה דברים ששימושיים מהיום הראשון:

- `/` מציג את כל הפקודות וה-skills, ו-Tab משלים.
- `Shift+Tab` מחליף מצב הרשאות.
- `/clear` פותח שיחה חדשה, ו-`/resume` חוזר לישנה.
- `claude -c` מה-shell ממשיך את השיחה האחרונה בתיקייה.
- `/exit` או `Ctrl+D` פעמיים יוצאים.

## עדכונים

ההתקנה ה-native בודקת עדכונים בהפעלה ומדי פעם, והגרסה החדשה נטענת בהפעלה הבאה. ‏`claude update` מעדכן מיד.

בהגדרה `autoUpdatesChannel` ב-`settings.json` יש שני ערכים: `latest` (ברירת המחדל), או `stable`, שמפגר בערך שבוע ומדלג על גרסאות עם רגרסיות גדולות. אפשר לבחור את הערוץ גם ב-`/config`. כדי לעצור עדכונים ברקע מגדירים `DISABLE_AUTOUPDATER=1`.

## התקלות הנפוצות

- **`command not found: claude`**: ‏`~/.local/bin` לא ב-PATH. ב-zsh מוסיפים `export PATH="$HOME/.local/bin:$PATH"` ל-`~/.zshrc` ופותחים טרמינל חדש. התוסף של VS Code לא מוסיף את `claude` ל-PATH.
- **`irm` לא מוכר או `'&&' is not a valid statement separator`**: הרצתם את הפקודה של PowerShell ב-CMD, או הפוך.
- **`syntax error near unexpected token '<'`**: הורדתם HTML במקום הסקריפט, בדרך כלל בגלל proxy או אזור שלא נתמך. Homebrew או WinGet עוקפים את זה.
- **כמה התקנות**: ‏`which -a claude` מציג את כולן. משאירים את ה-native ומסירים את השאר.

## הסרה

```bash
rm -f ~/.local/bin/claude
rm -rf ~/.local/share/claude
```

זה מסיר רק את התוכנה. ‏`~/.claude` ו-`~/.claude.json` מחזיקים הגדרות, הרשאות, שרתי MCP והיסטוריית סשנים, ומוחקים אותם רק אם רוצים להתחיל מאפס.
