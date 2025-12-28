import React, { useState } from 'react';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { ArrowRight, Send, CheckCircle } from 'lucide-react';

interface ContactProps {
  onBack: () => void;
}

interface FormData {
  name: string;
  phone: string;
  email: string;
  description: string;
}

const Contact: React.FC<ContactProps> = ({ onBack }) => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    email: '',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        console.error("Server Error:", await response.json());
        setIsSubmitting(false);
        alert("שגיאה בשליחה. נסי שוב.");
        return;
      }

      setIsSubmitted(true);
    } catch (error) {
      console.error("Network Error:", error);
      alert("השרת לא זמין כרגע.");
    }

    setIsSubmitting(false);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-primary-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full animate-fade-in-up">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">הפניה נשלחה בהצלחה!</h2>
          <p className="text-gray-600 mb-6">
            תודה שפנית אלינו. פרטי הפניה נקלטו במערכת וצוות Kallah Connect יחזור אליך בהקדם.
          </p>
          <Button onClick={onBack} className="w-full">
            חזרה לדף הבית
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg p-8 rounded-2xl shadow-xl animate-fade-in-up">
        <button
          onClick={onBack}
          className="flex items-center text-gray-500 hover:text-gray-900 mb-6 text-sm transition-colors"
        >
          <ArrowRight className="w-4 h-4 ml-1" />
          חזרה לדף הבית
        </button>

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">פניה למערכת</h2>
          <p className="text-gray-500">
            יש לך שאלה? נתקלת בבעיה? מלאי את הפרטים ונחזור אליך בהקדם.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="שם מלא"
              type="text"
              placeholder="ישראלה ישראלי"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
            <Input
              label="מספר טלפון"
              type="tel"
              placeholder="050-0000000"
              required
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
          </div>

          {/* *** קטע זה תוקן כדי לסגור את פונקציית ה-onChange *** */}
          <Input
            label="כתובת אימייל"
            type="email"
            placeholder="example@email.com"
            required
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
          {/* -------------------------------------------------- */}

          <Input
            label="פרטי הפניה (אופציונלי)"
            type="textarea" // מניח שקומפוננטת Input יכולה לקבל type="textarea" או שזו קומפוננטה אחרת
            placeholder="תיאור קצר של הפניה"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />

          <Button type="submit" disabled={isSubmitting} className="w-full mt-6">
            <Send className="w-4 h-4 ml-2" />
            {isSubmitting ? 'שולח...' : 'שליחת פניה'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Contact;