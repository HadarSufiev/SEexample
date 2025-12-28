// הקובץ InstructorDashboard.tsx המלא והתקין

import React, { useState, useEffect } from 'react';
import { User, InstructorProfile, Meeting, Message } from '@/types';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
// 💡 שינוי: מייבאים את הפונקציה החדשה
import { fetchGeneratedBio } from '@/services/geminiService';
import {
    Upload,
    Sparkles,
    MapPin,
    Award,
    Book,
    Users,
    Calendar,
    MessageCircle,
    Clock,
    Check,
    X,
    Send,
    ChevronRight,
    Star,
    User as UserIcon
} from 'lucide-react';

interface InstructorDashboardProps {
    user: User;
    onLogout: () => void;
}

type TabView = 'profile' | 'brides' | 'schedule' | 'ratings';

interface RatingReview {
    brideName: string;
    satisfaction: number;
    text: string;
    date: string;
    average: number;
}

export const InstructorDashboard: React.FC<InstructorDashboardProps> = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState<TabView>('profile');

    // -- Profile State --
    const [profile, setProfile] = useState<InstructorProfile>({
        userId: user.id,
        displayName: user.name,
        bio: '',
        location: '',
        experienceYears: 0,
        learningPaths: [],
        imageUrl: 'https://picsum.photos/400/400',
        certificateUrl: '',
        phoneNumber: '',
    });
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [isGeneratingBio, setIsGeneratingBio] = useState(false);
    const [generationParams, setGenerationParams] = useState({ style: '', keyPoints: '' });
    const [learningPathInput, setLearningPathInput] = useState('');

    // -- Management State --
    const [myBrides, setMyBrides] = useState<User[]>([]);
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [reviews, setReviews] = useState<RatingReview[]>([]); // Reviews State

    // -- Chat State --
    const [selectedBrideId, setSelectedBrideId] = useState<string | null>(null);
    const [chatInput, setChatInput] = useState('');

    // Load Data
    useEffect(() => {
        // 1. Fetch Profile (API)
        fetch(`/api/instructors/${user.id}`)
            .then(res => {
                if (res.ok) return res.json();
                setIsEditingProfile(true); // If not found/error, force edit
                throw new Error("Profile not found");
            })
            .then(data => setProfile(data))
            .catch(err => console.log("Profile fetch:", err));

        // 2. Fetch Brides (API)
        fetch(`/api/brides?instructorId=${user.id}`)
            .then(res => res.json())
            .then(data => setMyBrides(data))
            .catch(err => console.error("Failed to fetch brides:", err));

        // 3. Load Meetings (Local Storage for simplicity)
        const allMeetings = JSON.parse(localStorage.getItem('kallah_meetings') || '[]');
        const myMeetings = allMeetings.filter((m: Meeting) => m.instructorId === user.id);
        setMeetings(myMeetings);

        // 4. Load Messages (Local Storage for simplicity)
        const allMessages = JSON.parse(localStorage.getItem('kallah_messages') || '[]');
        const myMessages = allMessages.filter((m: Message) => m.instructorId === user.id);
        setMessages(myMessages);

        // 5. Load Ratings
        if (activeTab === 'ratings') {
            fetch(`/api/ratings/instructor/${user.id}`)
                .then(res => res.json())
                .then(data => setReviews(data))
                .catch(err => console.error("Failed to load reviews:", err));
        }

    }, [user.id, activeTab]); // Reload when tab changes to refresh data

    // -- Actions --

    const handleSaveProfile = async () => {
        try {
            const res = await fetch(`/api/instructors/${user.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(profile)
            });

            if (!res.ok) throw new Error("Update failed");

            setIsEditingProfile(false);
            alert("הפרופיל עודכן בהצלחה!");
        } catch (err) {
            console.error(err);
            alert("שגיאה בעדכון הפרופיל");
        }
    };

    // 💡 הפונקציה המעודכנת: קוראת ל-fetchGeneratedBio המפנה לשרת ה-Backend
    const handleGenerateBio = async () => {
        setIsGeneratingBio(true);

        // קריאה לפונקציה המעודכנת
        const bio = await fetchGeneratedBio({
            name: profile.displayName,
            experience: profile.experienceYears,
            style: generationParams.style,
            keyPoints: generationParams.keyPoints
        });

        // טיפול בתוצאה (עדכון או הצגת שגיאה)
        if (bio && !bio.startsWith('שגיאה') && !bio.startsWith('אירעה שגיאה')) {
            setProfile(prev => ({ ...prev, bio }));
        } else {
            // אם התוצאה היא הודעת שגיאה
            alert(bio || "שגיאה בלתי צפויה.");
        }

        setIsGeneratingBio(false);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'imageUrl' | 'certificateUrl') => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfile(prev => ({ ...prev, [field]: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const addLearningPath = () => {
        if (learningPathInput.trim()) {
            setProfile(prev => ({
                ...prev,
                learningPaths: [...prev.learningPaths, learningPathInput.trim()]
            }));
            setLearningPathInput('');
        }
    };

    const removeLearningPath = (index: number) => {
        // *** תיקון: ודאי שכל שאר המאפיינים נשמרים באמצעות spread operator ***
        setProfile(prev => ({
            ...prev,
            learningPaths: prev.learningPaths.filter((_, i) => i !== index)
        }));
    };

    const handleUpdateMeetingStatus = (meetingId: string, newStatus: Meeting['status']) => {
        const updatedMeetings = meetings.map(m => m.id === meetingId ? { ...m, status: newStatus } : m);
        setMeetings(updatedMeetings);

        // Update LocalStorage
        const allMeetings = JSON.parse(localStorage.getItem('kallah_meetings') || '[]');
        const updatedAllMeetings = allMeetings.map((m: Meeting) => m.id === meetingId ? { ...m, status: newStatus } : m);
        localStorage.setItem('kallah_meetings', JSON.stringify(updatedAllMeetings));
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedBrideId || !chatInput.trim()) return;

        const newMessage: Message = {
            id: crypto.randomUUID(),
            brideId: selectedBrideId,
            instructorId: user.id,
            senderId: user.id,
            content: chatInput,
            timestamp: Date.now()
        };

        const updatedMessages = [...messages, newMessage];
        setMessages(updatedMessages);

        const allMessages = JSON.parse(localStorage.getItem('kallah_messages') || '[]');
        localStorage.setItem('kallah_messages', JSON.stringify([...allMessages, newMessage]));

        setChatInput('');
    };

    // -- Render Methods --
    // ** הפונקציות המלאות שהיו חסרות בקובץ המקורי **

    const renderProfileTab = () => {
        if (!isEditingProfile) {
            return (
                <div className="bg-white rounded-2xl shadow-sm p-8 flex flex-col md:flex-row gap-8 border border-gray-100 animate-fade-in-up">
                    <div className="w-full md:w-1/3 flex flex-col items-center">
                        <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-primary-100 mb-4 shadow-md">
                            <img src={profile.imageUrl} alt={profile.displayName} className="w-full h-full object-cover" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 text-center">{profile.displayName}</h2>
                        <div className="flex items-center text-gray-500 mt-2">
                            <MapPin className="w-4 h-4 ml-1" />
                            {profile.location || 'לא צוין מיקום'}
                        </div>
                        <Button onClick={() => setIsEditingProfile(true)} className="mt-6 w-full" variant="outline">
                            עריכת פרופיל
                        </Button>
                    </div>

                    <div className="w-full md:w-2/3 space-y-6">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2 border-b pb-2">אודות</h3>
                            <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{profile.bio || 'טרם נכתב תיאור.'}</p>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2 border-b pb-2">מסלולי לימוד</h3>
                            <div className="flex flex-wrap gap-2">
                                {profile.learningPaths.length > 0 ? (
                                    profile.learningPaths.map((path, idx) => (
                                        <span key={idx} className="bg-gold-100 text-gold-800 px-3 py-1 rounded-full text-sm font-medium">
                                            {path}
                                        </span>
                                    ))
                                ) : (
                                    <p className="text-gray-400 text-sm">לא הוגדרו מסלולים</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-primary-100 animate-fade-in-up">
                <h2 className="text-2xl font-bold mb-6 text-primary-800">עריכת פרטי מדריכה</h2>
                <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        <Input label="שם לתצוגה" value={profile.displayName} onChange={(e) => setProfile({ ...profile, displayName: e.target.value })} />
                        <Input label="מספר טלפון" value={profile.phoneNumber} onChange={(e) => setProfile({ ...profile, phoneNumber: e.target.value })} />
                        <Input label="עיר/אזור בארץ" value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} />
                        <Input label="שנות ניסיון" type="number" value={profile.experienceYears} onChange={(e) => setProfile({ ...profile, experienceYears: parseInt(e.target.value) || 0 })} />
                    </div>

                    <div className="bg-gradient-to-br from-primary-50 to-white p-4 rounded-xl border border-primary-100">
                        <div className="flex items-center gap-2 mb-3 text-primary-700">
                            <Sparkles className="w-5 h-5" />
                            <h3 className="font-bold">עוזר כתיבה חכם (AI)</h3>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4 mb-3">
                            <Input label="סגנון לימוד" value={generationParams.style} onChange={(e) => setGenerationParams({ ...generationParams, style: e.target.value })} />
                            <Input label="נקודות לציון" value={generationParams.keyPoints} onChange={(e) => setGenerationParams({ ...generationParams, keyPoints: e.target.value })} />
                        </div>
                        {/* 💡 לחיצה על הכפתור מפעילה את הקריאה לשרת ה-Flask */}
                        <Button variant="secondary" onClick={handleGenerateBio} isLoading={isGeneratingBio} type="button">
                            צור תיאור אוטומטי
                        </Button>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">תיאור (אודות)</label>
                        <textarea className="px-4 py-2 border rounded-lg h-32 resize-none" value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">מסלולי לימוד</label>
                        <div className="flex gap-2 mb-2">
                            <input className="px-4 py-2 border rounded-lg flex-1" placeholder="הוסיפי מסלול" value={learningPathInput} onChange={(e) => setLearningPathInput(e.target.value)} />
                            <Button type="button" onClick={addLearningPath} variant="outline">הוספה</Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {profile.learningPaths.map((path, idx) => (
                                <span key={idx} className="bg-gray-100 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                                    {path} <button onClick={() => removeLearningPath(idx)} className="text-gray-400 hover:text-red-500">×</button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">תמונת פרופיל</label>
                            <label className="cursor-pointer bg-white border border-gray-300 rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-50 flex items-center gap-2 justify-center">
                                <Upload className="w-4 h-4" /> העלאת תמונה
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'imageUrl')} />
                            </label>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">תעודת הסמכה</label>
                            <label className="cursor-pointer bg-white border border-gray-300 rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-50 flex items-center gap-2 justify-center">
                                <Upload className="w-4 h-4" /> העלאת מסמך
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'certificateUrl')} />
                            </label>
                        </div>
                    </div>

                    <div className="flex gap-4 pt-6 border-t">
                        <Button onClick={handleSaveProfile} className="flex-1">שמירת שינויים</Button>
                        <Button variant="ghost" onClick={() => setIsEditingProfile(false)}>ביטול</Button>
                    </div>
                </div>
            </div>
        );
    };

    const renderRatingsTab = () => {
        const avgScore = reviews.length ? (reviews.reduce((acc, curr) => acc + curr.average, 0) / reviews.length) : 0;

        return (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fade-in-up">
                <div className="flex items-center justify-between mb-8 pb-4 border-b">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-900">דרוגי תלמידות</h3>
                        <p className="text-gray-500 text-sm">מה חושבות עלייך הכלות שלך</p>
                    </div>
                    <div className="text-center bg-gray-50 px-6 py-3 rounded-xl">
                        <div className="text-3xl font-bold text-primary-600">{avgScore.toFixed(1)}</div>
                        <div className="flex text-yellow-400 text-sm justify-center my-1">
                            {[1, 2, 3, 4, 5].map(s => (
                                <Star key={s} className={`w-4 h-4 ${s <= Math.round(avgScore) ? 'fill-current' : 'text-gray-300'}`} />
                            ))}
                        </div>
                        <span className="text-xs text-gray-400">{reviews.length} חוות דעת</span>
                    </div>
                </div>

                {reviews.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                        <Star className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p>טרם התקבלו דירוגים.</p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {reviews.map((review, idx) => (
                            <div key={idx} className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-bold text-primary-300 border border-primary-100">
                                            {review.brideName.charAt(0)}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800">{review.brideName}</h4>
                                            <span className="text-xs text-gray-400">{review.date}</span>
                                        </div>
                                    </div>
                                    <div className="bg-white px-2 py-1 rounded-full border text-xs font-bold text-primary-600 flex items-center gap-1">
                                        {review.average.toFixed(1)} <Star className="w-3 h-3 fill-current text-yellow-400" />
                                    </div>
                                </div>
                                <p className="text-gray-600 text-sm leading-relaxed">
                                    {review.text || "ללא הערה מילולית."}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const renderBridesTab = () => {
        if (selectedBrideId) {
            // -- Chat View --
            const bride = myBrides.find(b => b.id === selectedBrideId);
            const chatMessages = messages.filter(m => m.brideId === selectedBrideId).sort((a, b) => a.timestamp - b.timestamp);

            return (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 h-[600px] flex flex-col animate-fade-in-up">
                    <div className="p-4 border-b flex items-center gap-4 bg-gray-50 rounded-t-2xl">
                        <button onClick={() => setSelectedBrideId(null)} className="p-2 hover:bg-gray-200 rounded-full">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                        <div>
                            <h2 className="text-lg font-bold text-gray-800">{bride?.name}</h2>
                            <p className="text-xs text-gray-500">שיחה פרטית</p>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {chatMessages.length === 0 ? (
                            <div className="text-center text-gray-400 py-10">אין הודעות עדיין.</div>
                        ) : (
                            chatMessages.map(msg => {
                                const isMe = msg.senderId === user.id;
                                return (
                                    <div key={msg.id} className={`flex ${isMe ? 'justify-start' : 'justify-end'}`}>
                                        <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${isMe ? 'bg-primary-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                                            <p className="text-sm">{msg.content}</p>
                                            <span className={`text-[10px] block mt-1 ${isMe ? 'text-primary-200' : 'text-gray-400'}`}>
                                                {new Date(msg.timestamp).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="p-4 border-t">
                        <form onSubmit={handleSendMessage} className="flex gap-2">
                            <input
                                type="text"
                                className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-100"
                                placeholder="כתבי הודעה..."
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                            />
                            <Button type="submit" className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                                <Send className="w-4 h-4 ml-1" />
                            </Button>
                        </form>
                    </div>
                </div>
            );
        }

        // -- List View --
        return (
            <div className="space-y-6 animate-fade-in-up">
                {myBrides.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                        <div className="bg-primary-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Users className="w-8 h-8 text-primary-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">עדיין אין לך כלות רשומות</h3>
                        <p className="text-gray-500 max-w-sm mx-auto mt-2">
                            ברגע שכלות יבחרו בך כמדריכה שלהן, הן יופיעו כאן ותוכלי ליצור איתן קשר.
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {myBrides.map(bride => (
                            <div key={bride.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-gold-100 to-primary-100 rounded-full flex items-center justify-center font-bold text-primary-700 text-lg">
                                        {bride.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800">{bride.name}</h3>
                                        <p className="text-xs text-gray-500">{bride.email}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        className="w-full text-sm"
                                        onClick={() => setSelectedBrideId(bride.id)}
                                    >
                                        <MessageCircle className="w-4 h-4 ml-2" />
                                        הודעות ושאלות
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const renderScheduleTab = () => {
        const sortedMeetings = [...meetings].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        return (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fade-in-up">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Calendar className="text-primary-500" />
                    יומן פגישות
                </h3>

                {sortedMeetings.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                        <p>אין פגישות מתוכננות ביומן.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {sortedMeetings.map(meeting => {
                            const brideName = myBrides.find(b => b.id === meeting.brideId)?.name || 'כלה';
                            return (
                                <div key={meeting.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <div className="flex items-center gap-4 mb-3 md:mb-0">
                                        <div className="bg-white p-3 rounded-lg border text-center min-w-[60px]">
                                            <span className="block text-xs text-gray-500">{meeting.date.split('-')[0]}</span>
                                            <span className="block text-lg font-bold text-gray-800">{meeting.date.split('-')[2]}/{meeting.date.split('-')[1]}</span>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800">{brideName} - {meeting.topic}</h4>
                                            <p className="text-sm text-gray-500 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {meeting.time}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {meeting.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleUpdateMeetingStatus(meeting.id, 'confirmed')}
                                                    className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-sm hover:bg-green-200 transition-colors"
                                                >
                                                    <Check className="w-4 h-4" /> אישור
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateMeetingStatus(meeting.id, 'completed')} // Using 'completed' loosely as cancel/reject for simplicity or just hide it
                                                    className="flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-sm hover:bg-red-200 transition-colors"
                                                >
                                                    <X className="w-4 h-4" /> דחייה
                                                </button>
                                            </>
                                        )}
                                        {meeting.status === 'confirmed' && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-green-600 text-sm font-medium flex items-center gap-1 bg-white px-2 py-1 rounded border">
                                                    <Check className="w-3 h-3" /> מאושר
                                                </span>
                                                <button
                                                    onClick={() => handleUpdateMeetingStatus(meeting.id, 'completed')}
                                                    className="text-xs text-gray-500 underline"
                                                >
                                                    סמן כבוצע
                                                </button>
                                            </div>
                                        )}
                                        {meeting.status === 'completed' && (
                                            <span className="text-gray-400 text-sm bg-gray-100 px-2 py-1 rounded">הסתיים</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Navbar - הוספתי קוד NavBar מלא */}
            <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-50">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                        {user.name.charAt(0)}
                    </div>
                    <span className="font-medium text-gray-700">שלום, {user.name}</span>
                </div>

                {/* Desktop Tabs */}
                <div className="hidden md:flex bg-gray-100 p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'profile' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        פרופיל אישי
                    </button>
                    <button
                        onClick={() => { setActiveTab('brides'); setSelectedBrideId(null); }}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'brides' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        הכלות שלי
                    </button>
                    <button
                        onClick={() => setActiveTab('schedule')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'schedule' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        יומן פגישות
                    </button>
                    <button
                        onClick={() => setActiveTab('ratings')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'ratings' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        דירוגים
                    </button>
                </div>

                <Button variant="ghost" onClick={onLogout}>התנתקות</Button>
            </nav>

            {/* Mobile Tabs - הוספתי קוד לשוניות מובייל מלא */}
            <div className="md:hidden bg-white border-b px-4 py-2 flex justify-between text-xs gap-2 overflow-x-auto">
                <button
                    onClick={() => setActiveTab('profile')}
                    className={`flex-1 py-2 rounded-md font-medium whitespace-nowrap ${activeTab === 'profile' ? 'bg-primary-50 text-primary-700' : 'text-gray-500'}`}
                >
                    פרופיל
                </button>
                <button
                    onClick={() => { setActiveTab('brides'); setSelectedBrideId(null); }}
                    className={`flex-1 py-2 rounded-md font-medium whitespace-nowrap ${activeTab === 'brides' ? 'bg-primary-50 text-primary-700' : 'text-gray-500'}`}
                >
                    הכלות
                </button>
                <button
                    onClick={() => setActiveTab('schedule')}
                    className={`flex-1 py-2 rounded-md font-medium whitespace-nowrap ${activeTab === 'schedule' ? 'bg-primary-50 text-primary-700' : 'text-gray-500'}`}
                >
                    פגישות
                </button>
                <button
                    onClick={() => setActiveTab('ratings')}
                    className={`flex-1 py-2 rounded-md font-medium whitespace-nowrap ${activeTab === 'ratings' ? 'bg-primary-50 text-primary-700' : 'text-gray-500'}`}
                >
                    דירוגים
                </button>
            </div>

            <main className="max-w-5xl w-full mx-auto p-4 md:p-8 flex-1">
                {activeTab === 'profile' && renderProfileTab()}
                {activeTab === 'brides' && renderBridesTab()}
                {activeTab === 'schedule' && renderScheduleTab()}
                {activeTab === 'ratings' && renderRatingsTab()}
            </main>
        </div>
    );
};