export const meta = {
  name: 'ccie-build-quizzes',
  description: 'Generate Hebrew multiple-choice quizzes (JSON) for CCIE course lessons 1-65',
  phases: [{ title: 'Build quizzes' }],
}

const eps = Array.from({ length: 65 }, (_, i) => i + 1)

const SPEC = (n) => {
  const nn = String(n).padStart(2, '0')
  return `
אתה בונה בוחן אמריקאי איכותי בעברית עבור שיעור ${n} בקורס "CCIE Enterprise Infrastructure" (רשתות Cisco מתקדמות).

צעדים:
1. קרא את התמלול: /Users/guy/kali-course/courses/ccie/transcripts/ep${nn}.txt
2. קרא את יחידת הלימוד: /Users/guy/kali-course/courses/ccie/units/ep${nn}.md
3. כתוב קובץ JSON תקין ל: /Users/guy/kali-course/courses/ccie/quiz/ep${nn}.json

מבנה ה-JSON המדויק (JSON תקין לחלוטין, בלי טקסט מסביב):
{
  "episode": ${n},
  "title": "<כותרת השיעור בעברית>",
  "questions": [
    { "q": "<שאלה>", "options": ["<א>","<ב>","<ג>","<ד>"], "answer": <0-3>, "explain": "<הסבר קצר>" }
  ]
}

דרישות:
- **5 שאלות** בדיוק, כל אחת **4 מסיחים**, אחד נכון. ערבב את מיקום התשובה הנכונה.
- שאלות שבודקות **הבנה אמיתית של רשתות**: מה עושה פקודה/פרוטוקול, מה ההבדל בין X ל-Y (למשל iBGP מול eBGP, classic מול named EIGRP), ערכי ברירת מחדל (AD, timers), best-path logic, מתי משתמשים במה.
- המסיחים השגויים **סבירים** — טעויות נפוצות של לומדי CCNA/CCIE, לא אבסורד.
- עברית טבעית; מונחים טכניים (OSPF, LSA, BGP) באנגלית. הסתמך על התמלול/היחידה — אל תמציא.

ודא JSON חוקי. החזר משפט אחד: "ep${n} OK" או "ep${n} FAIL: <סיבה>".
`
}

phase('Build quizzes')
const results = await parallel(
  eps.map((n) => () =>
    agent(SPEC(n), { label: `ccie-q${n}`, phase: 'Build quizzes', agentType: 'general-purpose' })
  )
)
const oks = results.filter(Boolean).filter((r) => /OK/.test(r)).length
log(`Built ${oks}/${eps.length} CCIE quizzes`)
return { built: oks, total: eps.length, results }
