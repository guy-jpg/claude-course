export const meta = {
  name: 'mechanics-build-quizzes',
  description: 'Generate Hebrew multiple-choice quizzes (JSON) for MIT 8.01x Classical Mechanics (videos 1-36)',
  phases: [{ title: 'Build quizzes' }],
}

const eps = Array.from({ length: 36 }, (_, i) => i + 1)

const SPEC = (n) => {
  const nn = String(n).padStart(2, '0')
  return `
אתה בונה בוחן אמריקאי איכותי בעברית עבור פרק ${n} בקורס "Classical Mechanics" של פרופ' וולטר לוין (MIT 8.01x).

צעדים:
1. קרא את התמלול: /Users/guy/kali-course/courses/mechanics/transcripts/ep${nn}.txt
2. קרא את יחידת הלימוד: /Users/guy/kali-course/courses/mechanics/units/ep${nn}.md
3. כתוב קובץ JSON תקין ל: /Users/guy/kali-course/courses/mechanics/quiz/ep${nn}.json

מבנה ה-JSON המדויק (JSON תקין לחלוטין, בלי טקסט מסביב):
{
  "episode": ${n},
  "title": "<כותרת הפרק בעברית>",
  "questions": [
    { "q": "<שאלה>", "options": ["<א>","<ב>","<ג>","<ד>"], "answer": <0-3>, "explain": "<הסבר קצר>" }
  ]
}

דרישות:
- **5 שאלות** בדיוק, כל אחת **4 מסיחים**, אחד נכון. ערבב את מיקום התשובה הנכונה.
- שאלות שבודקות **הבנה פיזיקלית אמיתית**: מה אומר חוק/עיקרון, יחס בין גדלים (אם מכפילים את המהירות פי 2, מה קורה לאנרגיה הקינטית?), כיוון של וקטור (כוח, תאוצה, torque), מתי גודל נשמר, ניתוח של תרחיש. כלול לפחות שאלה חישובית/כמותית אחת.
- המסיחים השגויים **סבירים** — תפיסות מוטעות נפוצות בפיזיקה (בלבול מסה/משקל, "הכוח בכיוון התנועה", שכחת רכיב וקטורי), לא אבסורד.
- עברית טבעית; מונחים פיזיקליים אפשר באנגלית בסוגריים. הסתמך על התמלול/היחידה — אל תמציא.
- אם זה פרק "Exam Review", בנה שאלות חזרה על מגוון הנושאים שנסקרו.

ודא JSON חוקי. החזר משפט אחד: "ep${n} OK" או "ep${n} FAIL: <סיבה>".
`
}

phase('Build quizzes')
const results = await parallel(
  eps.map((n) => () =>
    agent(SPEC(n), { label: `mech-q${n}`, phase: 'Build quizzes', agentType: 'general-purpose' })
  )
)
const oks = results.filter(Boolean).filter((r) => /OK/.test(r)).length
log(`Built ${oks}/${eps.length} mechanics quizzes`)
return { built: oks, total: eps.length, results }
