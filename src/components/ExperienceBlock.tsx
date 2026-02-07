// Paste your ExperienceBlock code here
import { Trash2 } from 'lucide-react';
import { Experience } from '../types';

interface ExperienceBlockProps {
    experience: Experience;
    onChange: (experience: Experience) => void;
    onRemove: () => void;
}

export default function ExperienceBlock({ experience, onChange, onRemove }: ExperienceBlockProps) {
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Key Contributions (one per line) <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        value={experience.contributions}
                        onChange={(e) => onChange({ ...experience, contributions: e.target.value })}
                        placeholder="Developed REST APIs for user authentication&#10;Optimized database queries reducing response time by 30%&#10;Collaborated with cross-functional team of 5 developers"
                        rows={5}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400 resize-none"
                        required
                    />
                </div>
            </div>
        </div>
    );
}
