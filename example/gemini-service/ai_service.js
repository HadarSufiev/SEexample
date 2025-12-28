import { GoogleGenAI } from "@google/genai";
import express from 'express';

// הגדרת פורט פנימי שהמכולה תקשיב לו
const PORT = 3001;

// יצירת מופע של Express
const app = express();
app.use(express.json()); // מאפשר לשרת לקרוא גוף בקשה בפורמט JSON

// פונקציה ליצירת לקוח Gemini עם מפתח API ממשתני הסביבה
const getClient = () => {
  // המפתח מגיע ממשתנה הסביבה שהוגדר ב-docker-compose.yml
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("❌ Gemini API Key is missing. Check your docker-compose.yml file.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

// נקודת קצה (Endpoint) שמקבלת בקשות POST
app.post('/generate-bio', async (req, res) => {
  // קבלת הפרמטרים מגוף הבקשה (JSON)
  const { name, experience, style, keyPoints } = req.body;

  // בדיקה בסיסית של קלט
  if (!name || !experience || !style || !keyPoints) {
    return res.status(400).json({ error: "חסרים פרמטרים נדרשים (name, experience, style, keyPoints)." });
  }

  const ai = getClient();
  if (!ai) return res.status(500).json({ error: "שגיאת שרת: מפתח API חסר." });

  const prompt = `
    תפקידך הוא לכתוב טקסט "אודות" מקצועי, מזמין ומרגש עבור מדריכת כלה לאתר אינטרנט.

    פרטים:
    שם המדריכה: ${name}
    שנות ניסיון: ${experience}
    סגנון לימוד: ${style}
    נקודות חשובות נוספות: ${keyPoints}

    הטקסט צריך להיות בעברית, באורך של כ-3 עד 5 משפטים, בגוף ראשון ("אני").
    הטון צריך להיות מכיל, מקצועי ומחבר.
    אין לכלול כותרות או סימני עיצוב מיוחדים (כמו markdown), רק טקסט נקי.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    // החזרת התוצאה לשרת הפונה (Flask במקרה שלך)
    return res.json({ bio: response.text.trim() });
  } catch (error) {
    console.error("Error generating bio:", error);
    // החזרת שגיאת שרת פנימית אם הקריאה ל-Gemini נכשלה
    return res.status(500).json({ error: "אירעה שגיאה ביצירת הטקסט על ידי מודל ה-AI." });
  }
});

// הפעלת השרת
app.listen(PORT, () => {
  console.log(`🤖 Gemini Microservice running on http://localhost:${PORT} (internal port: ${PORT})`);
});