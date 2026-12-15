---
title: "Claude Duet: תשלומים, 1Password ואפליקציית ה-Mac"
summary: "מה Link ו-Shop Pay דורשים (ארצות הברית בלבד), מה 1Password מכסה, ואיך מתקינים את אפליקציית ה-Mac עם גישה לתיקיות ו-computer use, ומה זה אומר בישראל."
date: 2026-12-15
tags: [ai, agents, macos]
series: { key: claude-duet, order: 4 }
---

שלוש תוספות סביב Duet, מנקודת מבט של קורא ישראלי. מקורות: דפי העזרה של Anthropic על [Link](https://support.claude.com/en/articles/17666484-how-to-use-link-by-stripe-with-claude-duet), [Shop Pay](https://support.claude.com/en/articles/17666489-how-to-use-shop-pay-with-claude-duet), [1Password](https://support.claude.com/en/articles/15936181-get-started-with-1password-for-claude) ו[אפליקציית ה-Mac](https://support.claude.com/en/articles/18942477-install-and-use-claude-duet-for-mac).

## תשלומים עם Link ו-Shop Pay: ארה"ב בלבד בינתיים

Duet יכול לקנות, אבל רק דרך שני ארנקים שמתחברים בתוכו וזמינים **רק לתוכניות Pro, Max ו-Ultra בארצות הברית, עם אמצעי תשלום אמריקאי**. בישראל כדאי לחשוב על Duet בלי רכישות.

איך זה עובד למי שיש לו:

1. פותחים את סמל ה-Plugins ב-Duet, גוללים ל-**Payments** ובוחרים Link או Shop Pay. נכנסים לארנק ומאשרים גישה.
2. מבקשים רכישה. הדוגמאות של Anthropic: "Reorder ink for the office printer" ו-"Order more shipping labels, same as last time."
3. Duet מבקש אישור. מאשרים באפליקציית Link או Shop Pay.
4. Duet משלם בכרטיס חד-פעמי שמוגבל לסכום שאושר. הוא רואה את ארבע הספרות האחרונות של כרטיסים שמורים ואת כתובת החיוב, לא מספרים מלאים.

מגבלות: אין תשלומים חוזרים, סוחר יכול לדחות אחרי האישור, אתרים מסוימים חוסמים את Duet מלשלם, ורכישה שנכשלה עלולה להופיע כממתינה. בעיות הזמנה מטופלות מול החנות. הארנקים נפרדים מה-connectors של Stripe ו-Shopify.

## 1Password

[המדריך של Anthropic ל-1Password](https://support.claude.com/en/articles/15936181-get-started-with-1password-for-claude) נכתב ל-Claude Desktop ול-Claude in Chrome, לא ל-Duet. זו בטא לתוכניות בתשלום ב-macOS, והיא דורשת את אפליקציית 1Password ואת התוסף לדפדפן. כל בקשת התחברות מציגה את הפריט, ואתם מאשרים, מחליפים או דוחים עם ביומטריה. Claude רואה באיזו התחברות השתמש, לא את הסיסמה ולא את הכספת. נתמכות התחברויות וקודים חד-פעמיים, לא כרטיסים ופרטי זהות.

על Duet עצמו Anthropic אומרים רק שהתחברות עם 1Password מגיעה למדינות זכאיות, ומאמר העזרה מונה אותו בין מה שמתנתק כשמוחקים את המידע של Duet. בדקו באפליקציה את המצב העדכני לפני שמסתמכים על זה.

## אפליקציית ה-Mac

**דרישות:** Mac עם Apple silicon ו-macOS 26.5 ומעלה, תוכנית נתמכת ומדינה נתמכת. ב-Mac אחר משתמשים ב-[claude.ai/duet](https://claude.ai/duet).

**התקנה:** מורידים את Claude-Duet.dmg מהקישור במדריך, פותחים, גוררים את Claude Duet ל-Applications ונכנסים עם Google, מייל או SSO ארגוני. Sign in with Apple לא זמין שם. עדכונים מותקנים אוטומטית.

**תיקיות.** ב-Settings, This Mac, מוסיפים תיקיות ש-Duet רשאי לחפש ולקרוא, גם כשה-Mac נעול. הוא שואל קודם אלא אם הפעלתם "Always allow". הוספת תיקייה לא מאפשרת לו לשנות קבצים. אי אפשר להוסיף תיקיות מערכת וקוד מקור. קבצים שהוא משתמש בהם מעובדים בשרתים של Anthropic.

**Computer use (בטא, כבוי כברירת מחדל).** מאשרים כל אפליקציה בנפרד, וזה דורש הרשאות Accessibility ו-Screen Recording. Anthropic מזהירים ש-Claude יכול לעשות כל מה שהאפליקציות המאושרות יכולות, כולל לשנות או למחוק קבצים, וצילומי מסך נשמרים עם השיחה.

**עוד באפליקציית ה-Mac:** שיחות קוליות עם "Talk with Claude" או Control-Command-T, ו-"Use this Mac from your other devices", שמבקש אימות מחדש כל 18 שעות. גישה ליומן ולתזכורות זמינה בינתיים רק בארה"ב.
