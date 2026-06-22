export const meta = {
  name: 'ccie-build-units',
  description: 'Build Hebrew learning units for the CCIE Enterprise Infrastructure course (lessons 1-65)',
  phases: [{ title: 'Build units' }],
}

const eps = Array.from({ length: 65 }, (_, i) => i + 1)

const SPEC = (n) => {
  const nn = String(n).padStart(2, '0')
  return `
אתה בונה יחידת לימוד בעברית עבור שיעור ${n} בקורס "CCIE Enterprise Infrastructure" (רשתות Cisco מתקדמות).

צעדים:
1. קרא את התמלול: /Users/guy/kali-course/courses/ccie/transcripts/ep${nn}.txt
2. מצא את כותרת ה-id של השיעור: grep -P "^${n}\\t" /Users/guy/kali-course/courses/ccie/playlist.tsv  (פורמט: index<TAB>id<TAB>title; URL = https://www.youtube.com/watch?v=<id>)
3. כתוב את היחידה לקובץ: /Users/guy/kali-course/courses/ccie/units/ep${nn}.md

הקהל: הנדסאי עם רקע CCNA (מכיר VLANs, routing בסיסי, OSPF/BGP בשמות). כתוב ברמה שמכבדת את זה — לא יסודי מדי, אבל מסביר לעומק.

מבנה היחידה (בעברית, RTL, חד ואיכותי — לא תרגום מילולי של ההרצאה):
- כותרת: "# שיעור ${n} — <שם השיעור בעברית או במקור>"
- שורת מטא: לינק יוטיוב (🎬), משך משוער (⏱️), ומשפט מטרה אחד (🎯).
- "## 📌 תקציר (30 שניות)" — 2-4 משפטים: מה הנושא, למה הוא חשוב ב-CCIE.
- "## 🧠 מושגי מפתח" — נקודות על הרעיונות המרכזיים (פרוטוקול, מנגנון, מתי משתמשים). זה הלב של שיעור תיאורטי.
- "## 🧾 צ'יט-שיט — פקודות Cisco IOS" — טבלת markdown של הפקודות/הקונפיג האמיתיים מהשיעור: פקודה | מה עושה | דוגמה. אם השיעור תיאורטי לגמרי בלי פקודות, דלג על הסעיף הזה (אל תמציא).
- "## 🧪 מעבדה — תרגל בסימולטור" — תרחיש קונפיג קונקרטי לתרגול ב-**GNS3 / Cisco CML / EVE-NG / Packet Tracer**. תאר את הטופולוגיה הנדרשת (כמה ראוטרים/סוויצ'ים) ואת הצעדים. אם השיעור תיאורטי, תן "תרגיל מחשבה" במקום (למשל: שרטט את ה-LSA flow, חשב best path).
- "## 💡 מלכודות וטיפים למבחן" — 2-3 טעויות נפוצות / נקודות שבוחנים אוהבים ב-CCIE לגבי הנושא.
- "## ❓ חזרה פעילה" — 3-4 שאלות שמאלצות היזכרות והבנה.
- "## ➡️ הבא בתור" — שורה על השיעור הבא.

עברית טבעית וזורמת. מונחים טכניים (OSPF, LSA, BGP, AS, route reflector) באנגלית. הסתמך על התמלול — אל תמציא פקודות/ערכים שלא מופיעים.

החזר משפט אחד: "ep${n} OK" אם נכתב, או "ep${n} FAIL: <סיבה>".
`
}

phase('Build units')
const results = await parallel(
  eps.map((n) => () =>
    agent(SPEC(n), { label: `ccie-ep${n}`, phase: 'Build units', agentType: 'general-purpose' })
  )
)
const oks = results.filter(Boolean).filter((r) => /OK/.test(r)).length
log(`Built ${oks}/${eps.length} CCIE units`)
return { built: oks, total: eps.length, results }
