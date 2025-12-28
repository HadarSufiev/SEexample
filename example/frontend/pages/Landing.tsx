import React from 'react';
import { Heart, BookOpen, Users, Sparkles, Mail } from 'lucide-react';
import { Button } from '@/components/Button';
import { UserRole } from '@/types';

interface LandingProps {
  onNavigate: (page: string, role?: UserRole) => void;
}

export const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white flex flex-col">
      {/* Hero Section */}
      <div className="relative overflow-hidden flex-1">
        <div className="max-w-6xl mx-auto px-4 pt-20 pb-12 text-center relative z-10">

          {/* ======================================================= */}
          {/* השינוי כאן: "בואי כלה" עם גרדיאנט שחור-סגול ובאותיות גדולות */}
          {/* ======================================================= */}
          <div className="mb-6 animate-fade-in-up">
            <h2 className="text-4xl md:text-6xl font-extrabold mb-1">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-purple-800">
                בואי  כלה
              </span>
            </h2>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            המסע שלך לחופה <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-gold-600">
              מתחיל כאן
            </span>
          </h1>
          {/* ======================================================= */}


          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            פלטפורמה המחברת בין כלות למדריכות מקצועיות. מצאי את ההדרכה המתאימה לך או הצטרפי כמדריכה והובילי כלות בדרכן.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              variant="primary"
              className="w-full sm:w-auto text-lg px-8 py-4 h-auto"
              onClick={() => onNavigate('register', UserRole.BRIDE)}
            >
              אני כלה - רוצה להירשם
            </Button>
            <Button
              variant="secondary"
              className="w-full sm:w-auto text-lg px-8 py-4 h-auto"
              onClick={() => onNavigate('register', UserRole.INSTRUCTOR)}
            >
              אני מדריכה - הצטרפות
            </Button>
          </div>

          <div className="mt-6">
            <button
              onClick={() => onNavigate('login')}
              className="text-gray-500 hover:text-primary-600 underline decoration-1 underline-offset-4"
            >
              כבר רשומה? התחברי כאן
            </button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-50">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mb-6">
              <Users className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold mb-3">חיבור אישי</h3>
            <p className="text-gray-600">
              מגוון מדריכות מכל הסגנונות, המאפשר לך למצוא את החיבור המדויק עבורך.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-50">
            <div className="w-12 h-12 bg-gold-200 rounded-xl flex items-center justify-center mb-6">
              <BookOpen className="w-6 h-6 text-gold-600" />
            </div>
            <h3 className="text-xl font-bold mb-3">למידה משמעותית</h3>
            <p className="text-gray-600">
              מסלולי למידה מותאמים אישית, המעניקים ידע והדרכה מקצועית.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-50">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
              <Sparkles className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold mb-3">חוויה מעצימה</h3>
            <p className="text-gray-600">
              ממשק נוח ונגיש המאפשר לך להתמקד במה שחשוב בתקופה המרגשת הזו.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Footer Area */}
      <div className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-right">
            <h3 className="font-bold text-lg text-gray-900 mb-1">נתקלת בבעיה? יש לך שאלה?</h3>
            <p className="text-gray-500">אנחנו כאן לכל פניה. צוות Kallah Connect ישמח לעזור.</p>
          </div>
          <Button
            variant="outline"
            onClick={() => onNavigate('contact')}
            className="px-8"
          >
            <Mail className="w-4 h-4 ml-2" />
            פניה כללית למערכת
          </Button>
        </div>
      </div>

      <div className="w-full h-48 bg-[url('https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-20"></div>
    </div>
  );
};