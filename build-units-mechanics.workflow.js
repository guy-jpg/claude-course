export const meta = {
  name: 'mechanics-build-units',
  description: 'Build Hebrew learning units for the MIT 8.01x Classical Mechanics course (videos 1-36)',
  phases: [{ title: 'Build units' }],
}

const eps = Array.from({ length: 36 }, (_, i) => i + 1)

const SPEC = (n) => {
  const nn = String(n).padStart(2, '0')
  return `
אתה בונה יחידת לימוד בעברית עבור פרק ${n} בקורס "Classical Mechanics" של פרופ' וולטר לוין (MIT 8.01x) — פיזיקה קלאסית, מכניקה.

צעדים:
1. קרא את התמלול: /Users/guy/kali-course/courses/mechanics/transcripts/ep${nn}.txt
2. מצא את ה-id והכותרת של הפרק: grep -P "^${nn}\\t" /Users/guy/kali-course/courses/mechanics/playlist.tsv  (פורמט: index<TAB>id<TAB>title; URL = https://www.youtube.com/watch?v=<id>). שים לב: הפרק עשוי להיות "Introduction", "Lect N", או "Exam Review".
3. כתוב את היחידה לקובץ: /Users/guy/kali-course/courses/mechanics/units/ep${nn}.md

הקהל: הנדסאי עם רקע במתמטיקה (אלגברה, טריגונומטריה, חשבון דיפרנציאלי ואינטגרלי בסיסי). כתוב ברמה שמכבדת את זה — מסביר את הפיזיקה לעומק עם נוסחאות, לא רק מילים.

מבנה היחידה (בעברית, RTL, חד ואיכותי — לא תרגום מילולי של ההרצאה):
- כותרת: "# פרק ${n} — <שם הנושא בעברית>"
- שורת מטא: לינק יוטיוב (🎬), משך משוער (⏱️), ומשפט מטרה אחד (🎯).
- "## 📌 תקציר (30 שניות)" — 2-4 משפטים: מה הנושא, למה הוא חשוב במכניקה.
- "## 🧠 מושגי מפתח" — נקודות על הרעיונות הפיזיקליים המרכזיים (החוק/העיקרון, האינטואיציה, מתי תקף). זה הלב של היחידה.
- "## 🧮 נוסחאות מפתח" — טבלת markdown של הנוסחאות מהפרק: נוסחה | משתנים ויחידות | מתי משתמשים. כתוב נוסחאות בטקסט ברור (למשל v = v₀ + a·t, F = m·a, KE = ½mv²). אם הפרק תיאורטי/סקירה לגמרי בלי נוסחאות חדשות, דלג על הסעיף.
- "## 🔬 הדגמה / דוגמה פתורה" — לוין מפורסם בהדגמות (מטוטלת ענק, פגיעה בכדור, ירי). תאר את ההדגמה המרכזית של הפרק ומה היא מוכיחה, **או** פתור תרגיל מספרי קונקרטי צעד-אחר-צעד עם המספרים מההרצאה. הראה את החישוב.
- "## 💡 מלכודות והבנה" — 2-3 טעויות נפוצות / נקודות אינטואיציה לא נכונה (למשל "חפצים כבדים נופלים מהר יותר", בלבול בין מסה למשקל, סימן של עבודה). זה ליבת ההבנה הפיזיקלית.
- "## ❓ חזרה פעילה" — 3-4 שאלות שמאלצות היזכרות והבנה, כולל לפחות שאלה חישובית אחת.
- "## ➡️ הבא בתור" — שורה על הפרק הבא.

עברית טבעית וזורמת. מונחים פיזיקליים מרכזיים אפשר באנגלית בסוגריים (torque, momentum). הסתמך על התמלול — אל תמציא ערכים/נוסחאות שלא מופיעים. אם זה פרק "Exam Review", בנה אותו כסיכום וחזרה על הנושאים שנסקרו.

החזר משפט אחד: "ep${n} OK" אם נכתב, או "ep${n} FAIL: <סיבה>".
`
}

phase('Build units')
const results = await parallel(
  eps.map((n) => () =>
    agent(SPEC(n), { label: `mech-ep${n}`, phase: 'Build units', agentType: 'general-purpose' })
  )
)
const oks = results.filter(Boolean).filter((r) => /OK/.test(r)).length
log(`Built ${oks}/${eps.length} mechanics units`)
return { built: oks, total: eps.length, results }
