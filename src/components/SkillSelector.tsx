import { useState, KeyboardEvent } from 'react';
import { X, Plus, ChevronDown, ChevronUp } from 'lucide-react';

interface SkillSelectorProps {
    selectedSkills: string[];
    onChange: (skills: string[]) => void;
}

const SKILL_CATEGORIES = [
    {
        name: "Programming Languages",
        skills: ["JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "Go", "Rust", "PHP", "Kotlin", "Swift", "Dart", "R", "MATLAB"]
    },
    {
        name: "Frontend",
        skills: ["React", "Next.js", "Vue", "Angular", "HTML", "CSS", "Tailwind", "Bootstrap", "Redux", "Zustand"]
    },
    {
        name: "Backend",
        skills: ["Node.js", "Express", "Django", "Flask", "Spring Boot", "Laravel", "ASP.NET", "FastAPI"]
    },
    {
        name: "Databases",
        skills: ["MongoDB", "MySQL", "PostgreSQL", "Firebase", "Supabase", "Redis", "SQLite"]
    },
    {
        name: "DevOps & Tools",
        skills: ["Git", "GitHub", "Docker", "Kubernetes", "CI/CD", "AWS", "Azure", "GCP", "Vercel", "Netlify", "Linux"]
    },
    {
        name: "Engineering (Non-CS Support)",
        skills: ["AutoCAD", "SolidWorks", "ANSYS", "PLC", "MATLAB Simulink", "Embedded C", "Altium"]
    }
];

export default function SkillSelector({ selectedSkills, onChange }: SkillSelectorProps) {
    const [customSkill, setCustomSkill] = useState('');
    const [expandedCategories, setExpandedCategories] = useState<string[]>(SKILL_CATEGORIES.map(c => c.name));

    const toggleSkill = (skill: string) => {
        if (selectedSkills.includes(skill)) {
            onChange(selectedSkills.filter(s => s !== skill));
        } else {
            onChange([...selectedSkills, skill]);
        }
    };

    const handleCustomSkillAdd = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const trimmed = customSkill.trim();
            if (trimmed && !selectedSkills.includes(trimmed)) {
                onChange([...selectedSkills, trimmed]);
                setCustomSkill('');
            }
        }
    };

    const toggleCategory = (categoryName: string) => {
        if (expandedCategories.includes(categoryName)) {
            setExpandedCategories(expandedCategories.filter(c => c !== categoryName));
        } else {
            setExpandedCategories([...expandedCategories, categoryName]);
        }
    };

    return (
        <div className="space-y-6">
            {/* Selected Skills Tags */}
            <div className="flex flex-wrap gap-2 min-h-[40px] p-2 bg-gray-50 border border-dashed border-gray-300 rounded-lg">
                {selectedSkills.length === 0 && (
                    <span className="text-gray-400 text-sm italic py-1 px-2">No skills selected. Click buttons below or add custom skills.</span>
                )}
                {selectedSkills.map(skill => (
                    <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-full shadow-sm animate-fadeIn"
                    >
                        {skill}
                        <button
                            type="button"
                            onClick={() => toggleSkill(skill)}
                            className="hover:text-blue-200 transition-colors"
                            aria-label={`Remove ${skill}`}
                        >
                            <X size={14} />
                        </button>
                    </span>
                ))}
            </div>

            {/* Manual Input */}
            <div className="relative">
                <input
                    type="text"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyDown={handleCustomSkillAdd}
                    placeholder="Add custom skill and press Enter"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all pr-10"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Plus size={20} />
                </div>
            </div>

            {/* Skill Categories */}
            <div className="space-y-4">
                {SKILL_CATEGORIES.map(category => (
                    <div key={category.name} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                        <button
                            type="button"
                            onClick={() => toggleCategory(category.name)}
                            className="w-full flex items-center justify-between px-5 py-3 bg-gray-50 hover:bg-gray-100 transition-colors border-b border-gray-200"
                        >
                            <span className="font-semibold text-gray-700 text-sm uppercase tracking-wider">{category.name}</span>
                            {expandedCategories.includes(category.name) ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>

                        {expandedCategories.includes(category.name) && (
                            <div className="p-4 flex flex-wrap gap-2 animate-fadeIn">
                                {category.skills.map(skill => {
                                    const isSelected = selectedSkills.includes(skill);
                                    return (
                                        <button
                                            key={skill}
                                            type="button"
                                            onClick={() => toggleSkill(skill)}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border ${isSelected
                                                ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-inner'
                                                : 'bg-white border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-600 hover:shadow-sm'
                                                }`}
                                        >
                                            {skill}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
