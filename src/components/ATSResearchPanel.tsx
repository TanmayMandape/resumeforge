import React from 'react';

const ATSResearchPanel: React.FC = () => {
    return (
        <div className="bg-white p-8 lg:p-12 h-full flex flex-col justify-center animate-fadeInUp">
            <div className="max-w-md mx-auto space-y-12">
                <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">How Hiring Actually Works</h2>
                    <ul className="space-y-3 text-gray-600">
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Most companies use Applicant Tracking Systems (ATS) before human review.</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Resumes are scanned and ranked by keyword relevance.</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Recruiters spend only seconds on initial screening.</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Formatting impacts whether content is parsed correctly.</span>
                        </li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">What ATS Systems Prioritize</h2>
                    <ul className="space-y-3 text-gray-600">
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Alignment with job description keywords</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Clear section hierarchy</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Action-driven bullet points</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Clean, machine-readable formatting</span>
                        </li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Common Resume Mistakes</h2>
                    <ul className="space-y-3 text-gray-600">
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Multi-column layouts and tables</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Decorative graphics and icons</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Weak verbs like “Worked on…”</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span>Lack of measurable outcomes</span>
                        </li>
                    </ul>
                </section>
            </div>
        </div>
    );
};

export default ATSResearchPanel;
