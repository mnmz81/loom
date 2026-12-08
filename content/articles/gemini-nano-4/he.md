---
title: "Gemini Nano 4: המודל של גוגל שרץ על המכשיר, על בסיס Gemma 4"
summary: "Gemma 4 על הטלפון: הוצג באפריל, יצא באוגוסט על שבעה טלפונים, וכיום רשום בהרבה יותר. אילו מספרים נוגעים ל-Gemma ולא ל-Nano."
date: 2026-12-05
updated: 2026-12-08
tags: [ai, llm, android]
---

Gemini Nano 4 הוא Gemma 4 שרץ על הטלפון דרך AICore של אנדרואיד. גוגל הציגה אותו ב-2 באפריל 2026 יחד עם Gemma 4 ([בלוג המפתחים של אנדרואיד](https://developer.android.com/blog/posts/announcing-gemma-4-in-the-ai-core-developer-preview), [9to5Google](https://9to5google.com/2026/04/02/gemini-nano-4/)). הוא יצא באוגוסט על שבעה טלפונים, וטבלת המכשירים של גוגל מפרטת כיום הרבה יותר, כולל טלפונים שיצאו עם Nano 3.

## מה לא לערבב

המספרים "מהיר עד פי 4 וחוסך עד 60% סוללה" מופיעים בבלוג של גוגל מיד אחרי רשימת E2B ו-E4B, בניסוח "המודל החדש" לעומת "גרסאות קודמות". 9to5Google מייחס אותם ל-Gemma 4 באנדרואיד. אף מקור לא קושר אותם ל-Nano 4 בטלפון מסוים. גוגל לא פרסמה מספרי ביצועים לשיפורים בחשיבה, במתמטיקה וב-OCR. במכשירים בלי תמיכה ב-AICore, התצוגה המקדימה של אפריל רצה במסלול CPU ש"אינו מייצג את הביצועים הסופיים" (בלוג המפתחים של אנדרואיד).

## מה זה

- גוגל מכנה את Gemma 4 "היסוד לדור הבא של Gemini Nano": קוד שנכתב ל-Gemma 4 אמור לעבוד בלי שינוי על מכשירי Nano 4 (שני המקורות).
- שתי גרסאות: **Fast**, על בסיס Gemma 4 E2B, ו-**Full**, על בסיס E4B. לפי גוגל E2B מהיר פי 3 מ-E4B (שני המקורות). דף ML Kit של גוגל לא משתמש בשמות Fast ו-Full. מספר הפרמטרים וגודל ההורדה לא פורסמו.
- Gemma 4 מבין טקסט, תמונות ואודיו, ביותר מ-140 שפות (שני המקורות).
- מפתחים משתמשים ב-ML Kit Prompt API. קריאה לכלים, פלט מובנה, הנחיות מערכת ומצב חשיבה הובטחו במהלך התצוגה המקדימה (שני המקורות). ML Kit חוסם את רוב ממשקי ה-GenAI כשהאפליקציה ברקע (`BACKGROUND_USE_BLOCKED`) וקובע מכסה לכל אפליקציה ([ML Kit GenAI](https://developers.google.com/ml-kit/genai)).

## מי יכול להריץ

- מכשירי Nano 4 הראשונים היו Pixel 11, 11 Pro, 11 Pro XL ו-11 Pro Fold, וכן Galaxy Z Flip8, Z Fold8 ו-Z Fold8 Ultra ([9to5Google](https://9to5google.com/2026/08/27/gemini-intelligence-nano-4/)). באוגוסט [Android Authority](https://androidauthority.com/gemini-nano-4-supported-devices-3704226) דיווח שגוגל אמרה ש-Nano 4 נתמך רק בשבעה האלה.
- [טבלת המכשירים של ML Kit GenAI](https://developers.google.com/ml-kit/genai) מפרטת כיום הרבה יותר מכשירים תחת Gemini Nano 4, כולל Pixel 10 ו-Galaxy S25 ו-S26. באפריל 9to5Google מנה את Pixel 10 ו-Galaxy S26 כמכשירי nano-v3. לפי גוגל הזמינות תלויה גם בזיכרון, בגרסת המערכת ובעדכוני AICore, ולכן כדאי לבדוק בטבלה את הטלפון שלכם.
- Gemini Intelligence, אוסף היכולות של גוגל על המכשיר, דורש Nano 3 ומעלה, 12 GB זיכרון ומעלה ושבב של מכשיר דגל (9to5Google). הוא לא דורש Nano 4.
- Rambler הושק בסדרת Pixel 11, ו-Create My Widget עדיין לא יצא בסוף אוגוסט (9to5Google). Android Authority דיווח שבמתקפלים של סמסונג Nano 4 רץ בלי שתי היכולות האלה.
