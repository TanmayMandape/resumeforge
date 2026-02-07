// Paste your EducationBlock code here
import { Trash2 } from 'lucide-react';
import { Education } from '../types';

interface EducationBlockProps {
    education: Education;
    onChange: (education: Education) => void;
    onRemove: () => void;
    showRemove: boolean;
}

export default function EducationBlock({ education, onChange, onRemove, showRemove }: EducationBlockProps) {
    return (
        <div className="border border-gray-200 rounded p-4 bg-gray-50">
            <div className="flex justify-between items-start mb-4">
                <h4 className="text-sm font-medium text-gray-700">Education Entry</h4>
                {showRemove && (
                    <button
                        type="button"
                        onClick={onRemove}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <Trash2 size={18} />
                    </button>
                )}
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Degree <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={education.degree}
                        onChange={(e) => onChange({ ...education, degree: e.target.value })}
                        placeholder="Bachelor of Technology in Computer Science"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Institution / University <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={education.institution}
                        onChange={(e) => onChange({ ...education, institution: e.target.value })}
                        placeholder="University Name"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Graduation Year <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={education.graduationYear}
                            onChange={(e) => onChange({ ...education, graduationYear: e.target.value })}
                            placeholder="2024"
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            GPA (Optional)
                        </label>
                        <input
                            type="text"
                            value={education.gpa || ''}
                            onChange={(e) => onChange({ ...education, gpa: e.target.value })}
                            placeholder="3.8/4.0"
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
