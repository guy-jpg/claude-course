export const meta = {
  name: 'kali-build-quizzes',
  description: 'Generate interactive Hebrew multiple-choice quizzes (JSON) for Kali episodes 13-72',
  phases: [{ title: 'Build quizzes' }],
}

const eps = Array.from({ length: 60 }, (_, i) => i + 13)

const SPEC = (n) => {
  const nn = String(n).padStart(2, '0')
  return `
אתה בונה בוחן אמריקאי איכותי בעברית עבור פרק ${n} בקורס "Learn Kali Linux".

צעדים:
1. קרא את התמלול: /Users/guy/kali-course/transcripts/ep${nn}.txt
2. קרא את יחידת הלימוד: /Users/guy/kali-course/units/ep${nn}.md
3. כתוב קובץ JSON תקין ל: /Users/guy/kali-course/data/quiz/ep${nn}.json

מבנה ה-JSON המדויק (חובה JSON תקין לחלוטין, ללא הערות, ללא טקסט מסביב):
{
  "episode": ${n},
  "title": "<כותרת הפרק בעברית>",
  "questions": [
    {
      "q": "<שאלה ברורה בעברית>",
      "options": ["<מסיח 1>", "<מסיח 2>", "<מסיח 3>", "<מסיח 4>"],
      "answer": <אינדקס התשובה הנכונה 0-3>,
      "explain": "<הסבר קצר בעברית למה זו התשובה הנכונה>"
    }
  ]
}

דרישות איכות:
- **5 שאלות** בדיוק.
- כל שאלה עם **4 מסיחים**, אחד נכון. ערבב את מיקום התשובה הנכונה (לא תמיד אותו אינדקס).
- המסיחים השגויים צריכים להיות **סבירים** (טעויות נפוצות), לא אבסורדיים.
- שאלות שבודקות **הבנה אמיתית** מהפרק: מה עושה פקודה, מה ההבדל בין X ל-Y, מתי משתמשים במה, רעיון מרכזי — לא שינון טריוויאלי.
- עברית טבעית. מונחים טכניים (Nmap, payload, hash) אפשר באנגלית.
- אם הפרק מאוד קצר/מושגי, עדיין הפק 5 שאלות איכותיות.

ודא שהקובץ הוא JSON חוקי (אפשר לאמת עם: python3 -c "import json;json.load(open('/Users/guy/kali-course/data/quiz/ep${nn}.json'))").

החזר במשפט אחד: "ep${n} OK" אם הקובץ נכתב ותקין, או "ep${n} FAIL: <סיבה>".
`
}

phase('Build quizzes')
const results = await parallel(
  eps.map((n) => () =>
    agent(SPEC(n), { label: `quiz${n}`, phase: 'Build quizzes', agentType: 'general-purpose' })
  )
)

const oks = results.filter(Boolean).filter((r) => /OK/.test(r)).length
log(`Built ${oks}/${eps.length} quizzes`)
return { built: oks, total: eps.length, results }
