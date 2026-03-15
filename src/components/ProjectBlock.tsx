// Paste your ProjectBlock code here
import { useState } from 'react';
import { Trash2, Sparkles, RefreshCw } from 'lucide-react';
import { Project } from '../types';
import TagInput from './TagInput';
import { rewriteBullets } from '../services/aiService';

interface ProjectBlockProps {
    project: Project;
    onChange: (project: Project) => void;
    onRemove: () => void;
}

export default function ProjectBlock({ project, onChange, onRemove }: ProjectBlockProps) {
    const [isRewriting, setIsRewriting] = useState(false);

    const handleAIRewrite = async () => {
        if (!project.highlights.trim() || isRewriting) return;
        setIsRewriting(true);
        try {
            const improved = await rewriteBullets(project.highlights);
            onChange({ ...project, highlights: improved });
        } catch (err) {
            console.warn('AI rewrite failed, keeping original text:', err);
        } finally {
            setIsRewriting(false);
        }
    };

    return (
        <div className="border border-gray-200 rounded p-4 bg-gray-50">
            <div className="flex justify-between items-start mb-4">
                <h4 className="text-sm font-medium text-gray-700">Project Entry</h4>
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
                        Project Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={project.name}
                        onChange={(e) => onChange({ ...project, name: e.target.value })}
                        placeholder="E-commerce Platform"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Short Description <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={project.description}
                        onChange={(e) => onChange({ ...project, description: e.target.value })}
                        placeholder="Full-stack web application for online shopping"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tech Stack <span className="text-red-500">*</span>
                    </label>
                    <TagInput
                        tags={project.techStack}
                        onChange={(techStack) => onChange({ ...project, techStack })}
                        placeholder="React, Node.js, MongoDB"
                    />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1">
                        <label className="block text-sm font-medium text-gray-700">
                            Highlights (one per line, include metrics)
                        </label>
                        <button
                            type="button"
                            onClick={handleAIRewrite}
                            disabled={isRewriting || !project.highlights.trim()}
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
                        value={project.highlights}
                        onChange={(e) => onChange({ ...project, highlights: e.target.value })}
                        placeholder={"Improved page load time by 40%\nImplemented secure payment gateway\nDesigned responsive UI for mobile devices"}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400 resize-none"
                    />
                </div>
            </div>
        </div>
    );
}
