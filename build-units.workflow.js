export const meta = {
  name: 'kali-build-units',
  description: 'Build Hebrew learning units for Kali course episodes 13-72 from local transcripts',
  phases: [
    { title: 'Build units' },
  ],
}

// Episodes 13..72 inclusive (60 episodes).
const eps = Array.from({ length: 60 }, (_, i) => i + 13)

const SPEC = (n) => {
  const nn = String(n).padStart(2, '0')
  return `
אתה בונה יחידת לימוד בעברית עבור פרק ${n} בקורס "Learn Kali Linux".

צעדים:
1. קרא את קובץ הגולד-סטנדרט לעיצוב: /Users/guy/kali-course/units/ep13.md — היחידה שלך חייבת לעקוב אחרי אותו מבנה ורמת איכות בדיוק.
2. קרא את התמלול: /Users/guy/kali-course/transcripts/ep${nn}.txt
3. מצא את הכותרת וה-id של הפרק עם: grep -P "^${n}\\t" /Users/guy/kali-course/playlist.tsv
   (הפורמט: index<TAB>id<TAB>title; ה-URL הוא https://www.youtube.com/watch?v=<id>)
4. כתוב את היחידה לקובץ: /Users/guy/kali-course/units/ep${nn}.md

דרישות תוכן (בעברית, RTL, איכותי וחד — לא תרגום מילולי של הפטפוט):
- כותרת: "# פרק ${n} — <שם הפרק בעברית או במקור>"
- שורת מטא: לינק יוטיוב (🎬), משך משוער (⏱️), ומשפט מטרה אחד (🎯).
- "## 📌 תקציר (30 שניות)" — 2-4 משפטים, מה הרעיון ולמה זה חשוב.
- "## 🧾 צ'יט-שיט" — טבלת markdown של הפקודות/הדגלים האמיתיים שמופיעים בפרק, עם עמודות: פקודה | מה עושה | דוגמה. אם הפרק מושגי בלי פקודות, החלף ב-"## 🧠 מושגי מפתח" עם נקודות.
- "## 🧪 מעבדה — תרגל ב-Kali" — צעדי תרגול קונקרטיים שאפשר להקליד ב-Kali. ציין במפורש אם נדרשת **מכונת מטרה** או **אדפטר WiFi** (הרבה פרקים דורשים), ואם כן — הצע חלופה חוקית (מעבדה מבודדת / Metasploitable / DVWA / TryHackMe).
- אם הפרק עוסק בתקיפה (WiFi, MITM, DoS, Metasploit, sqlmap, הנדסה חברתית וכו') — הוסף "## ⚠️ אתיקה וחוקיות" עם משפט-שניים: רק על מערכות שלך/עם אישור, במעבדה סגורה.
- "## ❓ חזרה פעילה" — 3-4 שאלות שמאלצות את הלומד להיזכר.
- "## ➡️ הבא בתור" — שורה על הפרק הבא.

כתוב עברית טבעית וזורמת. השתמש באמוג'ים בדיוק כמו ב-ep13.md. אל תמציא פקודות שלא קשורות לפרק — הסתמך על התמלול.

החזר במשפט אחד בלבד: "ep${n} OK" אם כתבת את הקובץ בהצלחה, או "ep${n} FAIL: <סיבה>" אם לא.
`
}

phase('Build units')
const results = await parallel(
  eps.map((n) => () =>
    agent(SPEC(n), { label: `ep${n}`, phase: 'Build units', agentType: 'general-purpose' })
  )
)

const oks = results.filter(Boolean).filter((r) => /OK/.test(r)).length
log(`Built ${oks}/${eps.length} units`)
return { built: oks, total: eps.length, results }
