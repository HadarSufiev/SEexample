import React, { useState } from 'react';
import { Button } from './Button';
import { Star, X } from 'lucide-react';

interface RatingModalProps {
    instructorName: string;
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (ratings: RatingCategories, review: string) => Promise<void>;
}

export interface RatingCategories {
    professionalism: number;
    availability: number;
    attitude: number;
    content: number;
    satisfaction: number;
}

export const RatingModal: React.FC<RatingModalProps> = ({ instructorName, isOpen, onClose, onSubmit }) => {
    const [ratings, setRatings] = useState<RatingCategories>({
        professionalism: 0,
        availability: 0,
        attitude: 0,
        content: 0,
        satisfaction: 0
    });
    const [review, setReview] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const categories = [
        { key: 'professionalism', label: 'מקצועיות' },
        { key: 'availability', label: 'זמינות' },
        { key: 'attitude', label: 'יחס אישי' },
        { key: 'content', label: 'איכות התוכן' },
        { key: 'satisfaction', label: 'שביעות רצון כללית' },
    ];

    const handleStarClick = (category: keyof RatingCategories, value: number) => {
        setRatings(prev => ({ ...prev, [category]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (Object.values(ratings).some(r => r === 0)) {
            alert('אנא דרגי את כל הקטגוריות');
            return;
        }

        setLoading(true);
        try {
            await onSubmit(ratings, review);
            onClose();
            setRatings({
                professionalism: 0,
                availability: 0,
                attitude: 0,
                content: 0,
                satisfaction: 0
            });
            setReview('');
        } catch (error) {
            console.error(error);
            alert('אירעה שגיאה בשליחת הדירוג');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-fade-in-up">
                <div className="bg-primary-50 px-6 py-4 flex justify-between items-center border-b border-primary-100">
                    <h3 className="font-bold text-lg text-primary-900">
                        דירוג המדריכה {instructorName}
                    </h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[80vh]">
                    <div className="space-y-4 mb-6">
                        {categories.map((cat) => (
                            <div key={cat.key} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                                <span className="font-medium text-gray-700">{cat.label}</span>
                                <div className="flex gap-1" dir="ltr">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            type="button"
                                            key={star}
                                            onClick={() => handleStarClick(cat.key as keyof RatingCategories, star)}
                                            className={`transition-all ${(ratings[cat.key as keyof RatingCategories] || 0) >= star
                                                    ? 'text-yellow-400 scale-110'
                                                    : 'text-gray-300 hover:text-yellow-200'
                                                }`}
                                        >
                                            <Star className="w-6 h-6 fill-current" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">חוות דעת מילולית (רשות)</label>
                        <textarea
                            className="w-full border rounded-xl p-3 h-24 focus:ring-2 focus:ring-primary-200 outline-none resize-none"
                            placeholder="שתפי אותנו בחוויה שלך..."
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                        />
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? 'שולח...' : 'שליחת דירוג'}
                    </Button>
                </form>
            </div>
        </div>
    );
};
