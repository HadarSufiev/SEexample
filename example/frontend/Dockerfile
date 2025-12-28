# Dockerfile לשרת פיתוח Vite (Hot Module Replacement)

# שלב 1: שימוש בתמונת Node.js מתאימה
FROM node:18-alpine

# הגדרת תיקיית העבודה (כפי שהוגדר ב-volumes של docker-compose)
WORKDIR /app

# העתקת קבצי ניהול החבילות והתקנתן
# (package.json ו-package-lock.json)
COPY package*.json ./

# התקנת התלויות
# הפקודה הזו תרוץ רק בעת הבנייה
RUN npm install

# אין צורך להעתיק את קבצי הקוד כעת, מכיוון ש-docker-compose יטפל בזה
# באמצעות ה-volume mount: - ./frontend:/app