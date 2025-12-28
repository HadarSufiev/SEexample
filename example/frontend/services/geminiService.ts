// הנחה: הקובץ נמצא בנתיב כמו 'frontend/src/services/geminiService.ts'

interface BioParams {
  name: string;
  experience: number;
  style: string;
  keyPoints: string;
}

/**
 * שולח בקשת POST לשרת ה-Backend (Flask) בנקודת הקצה /api/generate-bio.
 * שרת ה-Flask משמש כמתווך (Proxy) המאובטח לשירות Gemini AI.
 * * @param params - פרמטרים הדרושים ליצירת הביו.
 * @returns הבטחה (Promise) עם הטקסט של הביו שנוצר, או הודעת שגיאה.
 */
export const fetchGeneratedBio = async (params: BioParams): Promise<string> => {
  // נקודת הקצה ב-Backend, אליה ה-Frontend יפנה דרך ה-NGINX Gateway
  const ENDPOINT = '/api/generate-bio';

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // שליחת הנתונים כגוף JSON
      body: JSON.stringify({
        name: params.name,
        experience: params.experience,
        style: params.style,
        keyPoints: params.keyPoints
      }),
    });

    // בדיקה אם הקריאה לשרת הצליחה (סטטוס 200-299)
    if (!response.ok) {
      console.error("Backend error response status:", response.status);

      // מנסה לחלץ הודעת שגיאה מפורטת מגוף התשובה
      let errorMessage = "שגיאה: השרת לא הצליח ליצור את הטקסט.";
      try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
      } catch (e) {
          // אם גוף התשובה אינו JSON תקין
          console.error("Failed to parse error response as JSON:", e);
      }
      return errorMessage;
    }

    const data = await response.json();

    // אנו מצפים שה-Backend יחזיר אובייקט עם השדה 'bio'
    if (data && typeof data.bio === 'string') {
      return data.bio;
    } else {
      console.error("Invalid data received from server:", data);
      return "שגיאה: השרת החזיר נתונים לא תקינים.";
    }

  } catch (error) {
    // טיפול בשגיאות רשת (כשל בחיבור)
    console.error("Frontend network error:", error);
    return "אירעה שגיאת רשת. בדקי אם השרת פעיל ואם ה-NGINX מוגדר כראוי.";
  }
};