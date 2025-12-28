import React, { useState, useEffect } from 'react';
import { User, InstructorProfile, Meeting, Message } from '../types';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { MapPin, CheckCircle, Calendar, MessageCircle, Clock, Send, Trash2, User as UserIcon } from 'lucide-react';

interface BrideDashboardProps {
  user: User;
  onLogout: () => void;
}

type TabView = 'profile' | 'meetings' | 'qa';

export const BrideDashboard: React.FC<BrideDashboardProps> = ({ user, onLogout }) => {
  const [instructors, setInstructors] = useState<InstructorProfile[]>([]);
  const [selectedInstructorId, setSelectedInstructorId] = useState<string | null>(user.instructorId || null);
  const [activeTab, setActiveTab] = useState<TabView>('meetings');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Data State
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  // Form State
  const [newMessage, setNewMessage] = useState('');
  const [meetingForm, setMeetingForm] = useState({ date: '', time: '', topic: '' });

  // -------------------------------------------------------
  // API LOADERS
  // -------------------------------------------------------

  // 1. LOAD INSTRUCTORS FROM API
  const loadInstructors = async () => {
    try {
      const res = await fetch(`api/instructors`);

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `Failed to load instructors with status: ${res.status}`);
      }

      const data: InstructorProfile[] = await res.json();
      setInstructors(data);

      if (user.instructorId && !data.find(i => i.userId === user.instructorId)) {
        setSelectedInstructorId(null);
      } else if (user.instructorId) {
        setSelectedInstructorId(user.instructorId);
      }

    } catch (err) {
      console.error("ERROR loading instructors from API:", err);
    }
  };


  // 2. LOAD MEETINGS FROM API (GET)
  const loadBrideMeetings = async () => {
    try {
      const res = await fetch(`/api/meetings/bride/${user.id}`);

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `Failed to load meetings with status: ${res.status}`);
      }

      const data: Meeting[] = await res.json();
      setMeetings(data);
    } catch (err) {
      console.error("ERROR loading meetings from API:", err);
    }
  };


  // 3. LOAD MESSAGES from Local Storage (נשאר זמנית מ-LS)
  const loadBrideMessages = () => {
    const savedMessages = JSON.parse(localStorage.getItem('kallah_messages') || '[]');
    setMessages(savedMessages.filter((m: Message) => m.brideId === user.id));
  }


  // -------------------------------------------------------
  // USE EFFECT (טעינה ראשונית)
  // -------------------------------------------------------
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      // טוען את כל הנתונים במקביל
      await Promise.all([
        loadInstructors(),
        loadBrideMeetings()
      ]);

      loadBrideMessages();
      setIsLoading(false);
    };

    loadData();

  }, [user.id]);


  // -------------------------------------------------------
  // HANDLERS
  // -------------------------------------------------------

  const handleBooking = (instructorId: string) => {
    // TODO: לשלוח ל-API כדי לשייך את הכלה למדריכה ב-DB
    setSelectedInstructorId(instructorId);
  };

  const handleCancelInstructor = () => {
    // TODO: לשלוח ל-API כדי לבטל את השיוך ב-DB
    setSelectedInstructorId(null);
  };


  // =======================================================
  // **השינוי החשוב:** שליחת פגישה חדשה ל-API (POST)
  // =======================================================
  const handleScheduleMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInstructorId) {
      alert("אנא בחרי מדריכה לפני קביעת פגישה.");
      return;
    }

    try {
      // 1. הכנת הנתונים לשליחה (כפי שה-Backend מצפה)
      const meetingDataToSend = {
        brideId: user.id,
        instructorId: selectedInstructorId,
        date: meetingForm.date,
        time: meetingForm.time,
        topic: meetingForm.topic,
        // הסטטוס מוגדר ל-'pending' ב-Backend, אין צורך לשלוח אותו
      };

      // 2. שליחת בקשת POST ל-API
      const res = await fetch('/api/meetings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(meetingDataToSend),
      });

      // 3. טיפול בתגובה
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `Failed to schedule meeting with status: ${res.status}`);
      }

      // 4. ה-Backend מחזיר את אובייקט הפגישה המלא שנוצר (כולל ID וסטטוס)
      const savedMeeting: Meeting = await res.json();

      // 5. עדכון ה-State של הפגישות עם הנתונים מהשרת
      setMeetings(prevMeetings => [...prevMeetings, savedMeeting]);

      // 6. איפוס הטופס והודעה למשתמש
      setMeetingForm({ date: '', time: '', topic: '' });
      alert("הפגישה נקבעה בהצלחה ונשלחה לאישור המדריכה.");

    } catch (err) {
      console.error("ERROR scheduling new meeting:", err);
      alert(`שגיאה בקביעת הפגישה: ${err instanceof Error ? err.message : String(err)}`);
    }
  };
  // =======================================================


  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    // ... לוגיקת LocalStorage קיימת
    setNewMessage('');
  };


  const selectedInstructor = instructors.find(i => i.userId === selectedInstructorId);


  // -------------------------------------------------------
  // RENDER LOGIC
  // -------------------------------------------------------

  // -- 1. RENDER: LOADING STATE --
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent border-solid rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">טוען נתונים מהשרת...</p>
        </div>
      </div>
    );
  }

  // -- 2. RENDER: SEARCH MODE (No instructor selected) --
  if (!selectedInstructor) {
    // ... (קוד הצגת המדריכות) ...
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Navbar... */}
        <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
              {user.name.charAt(0)}
            </div>
            <span className="font-medium text-gray-700">שלום, {user.name}</span>
          </div>
          <Button variant="ghost" onClick={onLogout}>התנתקות</Button>
        </nav>

        <main className="max-w-6xl mx-auto p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">מצאי את המדריכה המושלמת עבורך</h1>
            <p className="text-gray-600">עייני ברשימת המדריכות המומלצות שלנו ובחרי את זו שמתאימה לך ביותר.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {instructors.map((instructor) => (
              <div key={instructor.userId} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all overflow-hidden border border-gray-100">
                <div className="h-32 bg-gradient-to-r from-primary-100 to-gold-100 relative">
                  <div className="absolute -bottom-8 right-6">
                    <img
                      src={instructor.imageUrl}
                      alt={instructor.displayName}
                      className="w-20 h-20 rounded-full border-4 border-white object-cover"
                    />
                  </div>
                </div>
                <div className="pt-10 p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-800">{instructor.displayName}</h3>
                    <span className="bg-gray-100 text-xs px-2 py-1 rounded-full text-gray-600 font-medium">
                      {instructor.experienceYears} שנות ניסיון
                    </span>
                  </div>

                  <div className="flex items-center text-gray-500 text-sm mb-4">
                    <MapPin className="w-4 h-4 ml-1" />
                    {instructor.location}
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-3 h-16">
                    {instructor.bio || 'אין תיאור זמין.'}
                  </p>

                  <Button
                    className="w-full"
                    onClick={() => handleBooking(instructor.userId)}
                  >
                    בחירת מדריכה זו
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // -- 3. RENDER: PERSONAL AREA MODE (Instructor Selected) --
  return (
    // ... (קוד האזור האישי, ללא שינוי ב-UI) ...
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-3 py-1 rounded-full text-sm font-medium">
            האזור האישי
          </div>
          <span className="font-medium text-gray-700 mx-2">|</span>
          <span className="font-medium text-gray-700">שלום, {user.name}</span>
        </div>
        <Button variant="ghost" onClick={onLogout}>התנתקות</Button>
      </nav>

      <div className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 flex flex-col md:flex-row gap-8">

        {/* Sidebar / Instructor Card */}
        <aside className="w-full md:w-1/4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-8">
            <div className="h-24 bg-primary-50"></div>
            <div className="px-6 pb-6 -mt-12 text-center">
              <img
                src={selectedInstructor.imageUrl}
                alt={selectedInstructor.displayName}
                className="w-24 h-24 rounded-full border-4 border-white shadow-sm mx-auto object-cover mb-3"
              />
              <h2 className="text-xl font-bold text-gray-900">{selectedInstructor.displayName}</h2>
              <p className="text-sm text-gray-500 mb-4">{selectedInstructor.location}</p>

              <div className="flex items-center justify-center gap-1 text-green-600 bg-green-50 py-1 px-3 rounded-full text-xs font-medium mb-6">
                <CheckCircle className="w-3 h-3" />
                המדריכה שלך
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full text-right px-4 py-2 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'profile' ? 'bg-primary-50 text-primary-700 font-medium' : 'hover:bg-gray-50 text-gray-600'}`}
                >
                  <UserIcon className="w-4 h-4" />
                  פרטי המדריכה
                </button>
                <button
                  onClick={() => setActiveTab('meetings')}
                  className={`w-full text-right px-4 py-2 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'meetings' ? 'bg-primary-50 text-primary-700 font-medium' : 'hover:bg-gray-50 text-gray-600'}`}
                >
                  <Calendar className="w-4 h-4" />
                  קביעת פגישות
                </button>
                <button
                  onClick={() => setActiveTab('qa')}
                  className={`w-full text-right px-4 py-2 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'qa' ? 'bg-primary-50 text-primary-700 font-medium' : 'hover:bg-gray-50 text-gray-600'}`}
                >
                  <MessageCircle className="w-4 h-4" />
                  שאלות ותשובות
                </button>
              </div>

              <div className="mt-8 border-t pt-4">
                <button onClick={handleCancelInstructor} className="text-xs text-red-400 hover:text-red-600 flex items-center justify-center gap-1 w-full">
                  <Trash2 className="w-3 h-3" />
                  החלפת מדריכה
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="w-full md:w-3/4">

          {/* TAB: PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 animate-fade-in-up">
              <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-4">אודות המדריכה</h2>
              <div className="prose max-w-none text-gray-600">
                <p className="whitespace-pre-wrap text-lg leading-relaxed">{selectedInstructor.bio || 'המדריכה טרם הוסיפה תיאור.'}</p>
              </div>

              <div className="mt-8">
                <h3 className="font-bold text-gray-900 mb-3">מסלולי לימוד</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedInstructor.learningPaths.map((path, idx) => (
                    <span key={idx} className="bg-gold-100 text-gold-800 px-3 py-1 rounded-full text-sm">
                      {path}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-start gap-3">
                <div className="bg-white p-2 rounded-full shadow-sm text-blue-500">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-blue-900">זמינות בטלפון</h4>
                  <p className="text-blue-800 text-sm">{selectedInstructor.phoneNumber}</p>
                  <p className="text-blue-700 text-xs mt-1">מומלץ לתאם שיחה מראש דרך לשונית הפגישות.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: MEETINGS */}
          {activeTab === 'meetings' && (
            <div className="space-y-6 animate-fade-in-up">
              {/* Book New */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                  <Calendar className="text-primary-500" />
                  קביעת פגישה חדשה
                </h2>
                <form onSubmit={handleScheduleMeeting} className="grid md:grid-cols-4 gap-4 items-end">
                  <div className="md:col-span-1">
                    <Input
                      label="תאריך"
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={meetingForm.date}
                      onChange={(e) => setMeetingForm({ ...meetingForm, date: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-1">
                    <Input
                      label="שעה"
                      type="time"
                      required
                      value={meetingForm.time}
                      onChange={(e) => setMeetingForm({ ...meetingForm, time: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">נושא הפגישה</label>
                    <select
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-200 outline-none bg-white"
                      value={meetingForm.topic}
                      onChange={(e) => setMeetingForm({ ...meetingForm, topic: e.target.value })}
                      required
                    >
                      <option value="">בחרי נושא...</option>
                      <option value="היכרות">פגישת היכרות</option>
                      <option value="הדרכה הלכתית">הדרכה הלכתית</option>
                      <option value="זוגיות">הבית היהודי וזוגיות</option>
                      <option value="אחר">אחר</option>
                    </select>
                  </div>
                  <div className="md:col-span-1">
                    <Button type="submit" className="w-full">שרייני ביומן</Button>
                  </div>
                </form>
              </div>

              {/* List */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">הפגישות שלי</h3>
                {meetings.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <Calendar className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    <p>טרם נקבעו פגישות. קבעי את הפגישה הראשונה שלך למעלה!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {meetings.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(meeting => (
                      <div key={meeting.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-white hover:shadow-md transition-all border border-gray-100">
                        <div className="flex items-center gap-4">
                          <div className="bg-white p-3 rounded-lg border text-center min-w-[60px]">
                            <span className="block text-xs text-gray-500">{meeting.date.split('-')[0]}</span>
                            <span className="block text-lg font-bold text-gray-800">{meeting.date.split('-')[2]}/{meeting.date.split('-')[1]}</span>
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-800">{meeting.topic}</h4>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {meeting.time}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 sm:mt-0">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${meeting.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                            meeting.status === 'completed' ? 'bg-gray-100 text-gray-600' :
                              'bg-orange-100 text-orange-700'
                            }`}>
                            {meeting.status === 'confirmed' ? 'מאושר' :
                              meeting.status === 'completed' ? 'הסתיים' : 'ממתין לאישור'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: Q&A */}
          {activeTab === 'qa' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 h-[600px] flex flex-col animate-fade-in-up">
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <MessageCircle className="text-primary-500" />
                  שאלות ותשובות
                </h2>
                <span className="text-xs text-gray-500">השיחות פרטיות ומוגנות</span>
              </div>

              {/* Chat Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-400 text-sm bg-white inline-block px-4 py-2 rounded-full shadow-sm">
                      זה המקום לשאול כל שאלה, להתייעץ או לשתף בתחושות.
                    </p>
                  </div>
                ) : (
                  messages.map(msg => {
                    const isMe = msg.senderId === user.id;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-start' : 'justify-end'}`}>
                        <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${isMe
                          ? 'bg-primary-600 text-white rounded-br-none'
                          : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
                          }`}>
                          <p className="text-sm leading-relaxed">{msg.content}</p>
                          <span className={`text-[10px] block mt-1 ${isMe ? 'text-primary-200' : 'text-gray-400'}`}>
                            {new Date(msg.timestamp).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Input Area */}
              <div className="p-4 border-t bg-white rounded-b-2xl">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 border rounded-full px-6 py-3 focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-400 transition-all"
                    placeholder="כתבי הודעה למדריכה..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <Button type="submit" className="rounded-full w-12 h-12 flex items-center justify-center p-0" disabled={!newMessage.trim()}>
                    <Send className="w-5 h-5 ml-1" />
                  </Button>
                </form>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};