// Paste your FeatureHighlights code here
import { Zap, Shield, Clock, Lightbulb } from 'lucide-react';

export default function FeatureHighlights() {
    const features = [
        {
            icon: Zap,
            title: 'ATS-First Approach',
            description: 'Built specifically for applicant tracking systems, not visual appeal. Your resume passes the first filter.'
        },
        {
            icon: Lightbulb,
            title: 'Intelligent Keyword Matching',
            description: 'Automatically extracts keywords from job descriptions and weaves them naturally into your resume.'
        },
        {
            icon: Clock,
            title: 'Instant Compilation',
            description: 'Generate role-specific resumes in minutes, not hours. Update your resume for each application.'
        },
        {
            icon: Shield,
            title: 'ATS Compliance Score',
            description: 'Get an objective score and recommendations before submitting. Know exactly how ATS-friendly your resume is.'
        }
    ];

    return (
        <div className="py-20 px-6 bg-white">
            <div className="max-w-5xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose This Tool?</h2>
                    <p className="text-xl text-gray-600">Designed for real hiring processes, not template showcases</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {features.map((Feature, index) => (
                        <div
                            key={index}
                            className="glass rounded-xl p-8 card-hover group"
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                                    <Feature.icon size={24} className="text-blue-600" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{Feature.title}</h3>
                                    <p className="text-gray-600">{Feature.description}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
