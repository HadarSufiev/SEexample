# Dockerfile
# השתמש בתמונה רשמית של פייתון
FROM python:3.11-slim

# הגדר את תיקיית העבודה בתוך המיכל
WORKDIR /app

# העתק את קובץ התלויות והתקן אותן
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# העתק את שאר קבצי הפרויקט
COPY . /app

# חשיפת הפורט שעליו רץ ה-Flask (3000)
EXPOSE 3000

# הפקודה להפעלת השרת
# וודאי שהאפליקציה רצה על כל הממשקים
CMD ["flask", "run", "--host=0.0.0.0", "--port=3000"]
