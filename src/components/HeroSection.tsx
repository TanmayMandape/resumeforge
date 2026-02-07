// Paste your HeroSection code here
import { Zap, CheckCircle } from 'lucide-react';

export default function HeroSection() {
    return (
        <div className="relative pt-20 pb-24 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-gray-50" />
            <div className="absolute top-20 right-0 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-gray-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20" />

            <div className="relative max-w-4xl mx-auto px-6">
                <div className="text-center mb-12 animate-fadeInUp">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-200 mb-6">
                        <Zap size={16} className="text-blue-600" />
                        <span className="text-sm font-medium text-blue-700">ATS-First Resume Compilation</span>
                    </div>

                    <h1 className="text-6xl font-bold mb-6 leading-tight">
                        Generate <span className="gradient-text">ATS-Optimized</span> Resumes for Your Target Role
                    </h1>

                    <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
                        This tool compiles role-specific resumes using deterministic ATS rules. No templates. No fluff. Just pure, optimized content that passes applicant tracking systems.
                    </p>

                    <div className="flex flex-wrap justify-center gap-6 pt-4">
                        <div className="flex items-center gap-2 text-gray-700">
                            <CheckCircle size={20} className="text-green-500" />
                            <span className="font-medium">ATS Keyword Matching</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-700">
                            <CheckCircle size={20} className="text-green-500" />
                            <span className="font-medium">Instant Score Calculation</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-700">
                            <CheckCircle size={20} className="text-green-500" />
                            <span className="font-medium">PDF & DOCX Download</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-6 mt-16 max-w-xl mx-auto">
                    <div className="glass rounded-xl p-6 text-center card-hover">
                        <div className="text-4xl font-bold text-gray-900 mb-2">87%</div>
                        <p className="text-sm text-gray-600">Average ATS Score</p>
                    </div>
                    <div className="glass rounded-xl p-6 text-center card-hover">
                        <div className="text-4xl font-bold text-gray-900 mb-2">2min</div>
                        <p className="text-sm text-gray-600">Resume Generation</p>
                    </div>
                    <div className="glass rounded-xl p-6 text-center card-hover">
                        <div className="text-4xl font-bold text-gray-900 mb-2">100%</div>
                        <p className="text-sm text-gray-600">Free Forever</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
