# db.py
import psycopg2
# *** מייבאים את הפונקציה המרכזית ממקור יחיד! ***
from server_utils import get_db_connection 
# ה-DB_CONFIG כנראה נדרש רק ב-server_utils, אבל נשאיר את הייבוא שלו אם הוא נחוץ במקומות אחרים ב-db.py
from config import DB_CONFIG 

# *** הפונקציה def get_db() הוסרה! ***

def run_query(query, params=(), fetchone=False, fetchall=False, commit=False):
    # הפונקציה run_query קוראת כעת למקור האמת
    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute(query, params)

    result = None
    if fetchone:
        result = cur.fetchone()
    elif fetchall:
        result = cur.fetchall()

    if commit:
        conn.commit()

    cur.close()
    conn.close()
    return result