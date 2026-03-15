// Paste your ExperienceBlock code here
import { useState } from 'react';
import { Trash2, Sparkles, RefreshCw } from 'lucide-react';
import { Experience } from '../types';
import { rewriteBullets } from '../services/aiService';

interface ExperienceBlockProps {
    experience: Experience;
    onChange: (experience: Experience) => void;
    onRemove: () => void;
}

export default function ExperienceBlock({ experience, onChange, onRemove }: ExperienceBlockProps) {
    const [isRewriting, setIsRewriting] = useState(false);

    const handleAIRewrite = async () => {
        if (!experience.contributions.trim() || isRewriting) return;
        setIsRewriting(true);
        try {
            const improved = await rewriteBullets(experience.contributions);
            onChange({ ...experience, contributions: improved });
        } catch (err) {
            console.warn('AI rewrite failed, keeping original text:', err);
        } finally {
            setIsRewriting(false);
        }
    };

    return (
        <div className="border border-gray-200 rounded p-4 bg-gray-50">
            <div className="flex justify-between items-start mb-4">
                <h4 className="text-sm font-medium text-gray-700">Experience Entry</h4>
                <button
                    type="button"
                    onClick={onRemove}
                    className="text-gray-400 hover:text-gray-600"
                >
                    <Trash2 size={18} />
                </button>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Role / Position <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={experience.role}
                        onChange={(e) => onChange({ ...experience, role: e.target.value })}
                        placeholder="Software Development Intern"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Organization <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={experience.organization}
                        onChange={(e) => onChange({ ...experience, organization: e.target.value })}
                        placeholder="Company Name"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Duration <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={experience.duration}
                        onChange={(e) => onChange({ ...experience, duration: e.target.value })}
                        placeholder="June 2023 - August 2023"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        required
                    />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1">
                        <label className="block text-sm font-medium text-gray-700">
                            Key Contributions (one per line) <span className="text-red-500">*</span>
                        </label>
                        <button
                            type="button"
                            onClick={handleAIRewrite}
                            disabled={isRewriting || !experience.contributions.trim()}
                            className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isRewriting ? (
                                <><RefreshCw size={12} className="animate-spin" /> Improving...</>
                            ) : (
                                <><Sparkles size={12} /> Improve with AI</>
                            )}
                        </button>
                    </div>
                    <textarea
                        value={experience.contributions}
                        onChange={(e) => onChange({ ...experience, contributions: e.target.value })}
                        placeholder={"Developed REST APIs for user authentication\nOptimized database queries reducing response time by 30%\nCollaborated with cross-functional team of 5 developers"}
                        rows={5}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400 resize-none"
                        required
                    />
                </div>
            </div>
        </div>
    );
}
