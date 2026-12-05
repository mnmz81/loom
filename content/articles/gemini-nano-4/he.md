---
title: "Gemini Nano 4: המודל של גוגל שרץ על המכשיר, על בסיס Gemma 4"
summary: "הוצג באפריל על בסיס Gemma 4 ויצא באוגוסט על שבעה טלפונים. מה זה, מי יכול להריץ אותו, ואילו מספרים נוגעים ל-Gemma ולא ל-Nano."
date: 2026-12-05
tags: [ai, llm, android]
draft: true
---

**Gemini Nano** הוא המודל שגוגל מריצה על הטלפון עצמו, דרך AICore של אנדרואיד. את Nano 4 הציגה גוגל ב-2 באפריל 2026 יחד עם Gemma 4 ([בלוג המפתחים של אנדרואיד](https://developer.android.com/blog/posts/announcing-gemma-4-in-the-ai-core-developer-preview), [9to5Google](https://9to5google.com/2026/04/02/gemini-nano-4/)).

## מה זה

- גוגל מכנה את Gemma 4 "היסוד לדור הבא של Gemini Nano": קוד שנכתב ל-Gemma 4 אמור לעבוד בלי שינוי על מכשירי Nano 4 (שני המקורות).
- בתצוגה המקדימה הוכרזו שתי גרסאות: **Fast**, על בסיס Gemma 4 E2B ומיועדת למהירות, ו-**Full**, על בסיס E4B לחשיבה חזקה יותר. לפי גוגל E2B מהיר פי 3 מ-E4B (בלוג המפתחים של אנדרואיד, 9to5Google). מספר הפרמטרים וגודל ההורדה לא פורסמו.
- המודל מבין טקסט, תמונות ואודיו, ביותר מ-140 שפות (שני המקורות).
- מפתחים משתמשים ב-ML Kit Prompt API. קריאה לכלים, פלט מובנה, הנחיות מערכת ומצב חשיבה הובטחו במהלך התצוגה המקדימה (שני המקורות).

## מי יכול להריץ

- מכשירי Nano 4 הראשונים הם Pixel 11, 11 Pro, 11 Pro XL ו-11 Pro Fold, וכן Galaxy Z Flip8, Z Fold8 ו-Z Fold8 Ultra. [Android Authority](https://androidauthority.com/gemini-nano-4-supported-devices-3704226) מדווח שגוגל אומרת עכשיו ש-Nano 4 נתמך רק בשבעת הטלפונים האלה, ו-[9to5Google](https://9to5google.com/2026/08/27/gemini-intelligence-nano-4/) מפרט את אותם מכשירים.
- Gemini Intelligence דורש 12 GB זיכרון ומעלה ושבב מוסמך (שני המאמרים). ב-Pixel 10 וב-Galaxy S26 יש Nano v3 ולא Nano 4.
- חלק מהיכולות כרגע רק ב-Pixel: במתקפלים של סמסונג Nano 4 רץ בלי Rambler ובלי Create My Widget (Android Authority).

## מה לא לערבב

המספרים "מהיר עד פי 4 וחוסך עד 60% סוללה" בהודעת גוגל מתייחסים ל-**Gemma 4 באנדרואיד לעומת גרסאות קודמות**, ולא ל-Nano 4 עצמו (בלוג המפתחים של אנדרואיד; 9to5Google מציין זאת גם הוא). גוגל לא פרסמה מספרי ביצועים לשיפורים בחשיבה, במתמטיקה וב-OCR, ובתצוגה המקדימה של אפריל המודל רץ במסלול CPU ש"אינו מייצג את הביצועים הסופיים" במכשירים בלי AICore (בלוג המפתחים של אנדרואיד).
