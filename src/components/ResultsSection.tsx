/**
 * Results Section Component
 * 
 * Displays the generated resume with:
 * - ATS Score visualization
 * - Warnings and recommendations
 * - ATS-safe HTML resume preview
 * - PDF download (browser-based using window.print)
 * - Copy to clipboard functionality
 */

import { useRef, useState } from 'react';
import { AlertCircle, Printer, CheckCircle, Copy, RotateCcw } from 'lucide-react';
import { GeneratedResume, ResumeFormData, ResumeSection, ResumeProjectItem, ResumeExperienceItem, ResumeEducationItem } from '../types';
import html2pdf from 'html2pdf.js';
import PaywallModal from './PaywallModal';
import { checkPayment } from '../lib/payment';
// Import the raw CSS content for injection
import resumeStyles from '../resume.css?inline';

interface ResultsSectionProps {
    result: GeneratedResume;
    formData: ResumeFormData;
    onGenerateAnother: () => void;
    isPremiumUser: boolean;
    onPremiumUnlock: () => void;
    uid: string;
    email: string;
}

export default function ResultsSection({ result, formData, onGenerateAnother, isPremiumUser, onPremiumUnlock, uid, email }: ResultsSectionProps) {
    const resumeRef = useRef<HTMLDivElement>(null);
    const [showPaywallModal, setShowPaywallModal] = useState(false);

    // =====================================================
    // SCORE STYLING
    // =====================================================

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-blue-600';
        return 'text-amber-600';
    };

    const getScoreBg = (score: number) => {
        if (score >= 80) return 'bg-green-50 border-green-200';
        if (score >= 60) return 'bg-blue-50 border-blue-200';
        return 'bg-amber-50 border-amber-200';
    };

    const getScoreLabel = (score: number) => {
        if (score >= 80) return 'Excellent';
        if (score >= 70) return 'Good';
        if (score >= 60) return 'Fair';
        return 'Needs Improvement';
    };

    // =====================================================
    // PDF GENERATION (Browser-based)
    // =====================================================

    /**
     * Generates PDF using html2pdf.js for direct download
     */
    const handleDownloadClick = async () => {
        if (isPremiumUser) {
            handleDownloadPDF();
            return;
        }

        // Double-check with backend
        const paid = await checkPayment(email);
        if (paid) {
            onPremiumUnlock();
            handleDownloadPDF();
            return;
        }

        setShowPaywallModal(true);
    };

    const handlePaywallUnlock = () => {
        setShowPaywallModal(false);
        onPremiumUnlock();
        // Trigger download after unlock
        setTimeout(() => handleDownloadPDF(), 300);
    };

    const handleDownloadPDF = () => {
        if (!resumeRef.current) return;

        const element = resumeRef.current;
        const userName = result.metadata?.targetRole ? result.metadata.targetRole.replace(/\s+/g, '_') : 'Resume';

        const opt = {
            margin: 0.5,
            filename: `${userName}_ResumeForge.pdf`,
            image: { type: 'jpeg' as const, quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' as const }
        };

        // Add the resume styles to the cloned element for proper rendering
        const style = document.createElement('style');
        style.innerHTML = resumeStyles;

        // Use html2pdf to generate and save
        html2pdf().set(opt).from(element).toContainer().toCanvas().toPdf().save();
    };

    /**
     * Copies resume text to clipboard
     */
    const handleCopyToClipboard = async () => {
        if (!resumeRef.current) return;

        try {
            const text = resumeRef.current.innerText;
            await navigator.clipboard.writeText(text);
            alert('Resume copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy:', err);
            alert('Failed to copy resume. Please try again.');
        }
    };

    // =====================================================
    // RESUME SECTION RENDERERS
    // =====================================================

    /**
     * Renders skills section with clean inline bar-separated layout
     */
    const renderSkillsSection = (section: ResumeSection) => {
        const allSkills: string[] = [];

        if (section.subsections && section.subsections.length > 0) {
            section.subsections.forEach(sub => {
                sub.skills.forEach(skill => allSkills.push(skill));
            });
        } else if (section.allSkills && section.allSkills.length > 0) {
            allSkills.push(...section.allSkills);
        }

        if (allSkills.length === 0) return null;

        // Normalize, trim, deduplicate, and title-case skills
        const seen = new Set<string>();
        const normalized: string[] = [];

        const toTitleCase = (value: string) => {
            const lower = value.toLowerCase();
            return lower.split(' ').map(word => {
                if (!word) return '';
                if (word.length <= 4 && word === word.toUpperCase()) return word;
                return word.charAt(0).toUpperCase() + word.slice(1);
            }).join(' ');
        };

        allSkills.forEach(raw => {
            if (!raw) return;
            raw.split(',').forEach(piece => {
                const trimmed = piece.trim();
                if (!trimmed) return;
                const key = trimmed.toLowerCase();
                if (seen.has(key)) return;
                seen.add(key);
                normalized.push(toTitleCase(trimmed));
            });
        });

        if (normalized.length === 0) return null;

        return (
            <p className="resume-skills-list">
                {normalized.map((skill, index) => (
                    <span key={skill}>
                        {skill}
                        {index < normalized.length - 1 && ' | '}
                    </span>
                ))}
            </p>
        );
    };

    /**
     * Renders education section
     */
    const renderEducationSection = (section: ResumeSection) => {
        const items = section.items as ResumeEducationItem[] | undefined;
        if (!items) return null;

        return items.map((item, idx) => (
            <div key={idx} className="resume-item resume-education-item">
                <div className="resume-item-header">
                    <span className="resume-item-title">{item.degree}</span>
                    <span className="resume-item-date">{item.graduationYear}</span>
                </div>
                <div className="resume-item-subtitle-row">
                    <span className="resume-item-subtitle">{item.institution}</span>
                    {item.gpa && (
                        <span className="resume-item-gpa">GPA: {item.gpa}</span>
                    )}
                </div>
                {item.bullets && item.bullets.length > 0 && (
                    <ul className="resume-bullets">
                        {item.bullets.map((bullet, bIdx) => (
                            <li key={bIdx}>{bullet}</li>
                        ))}
                    </ul>
                )}
            </div>
        ));
    };

    /**
     * Renders projects section
     */
    const renderProjectsSection = (section: ResumeSection) => {
        const items = section.items as ResumeProjectItem[] | undefined;
        if (!items) return null;

        return items.map((item, idx) => (
            <div key={idx} className="resume-item">
                <div className="resume-item-header">
                    <span className="resume-item-title">{item.name}</span>
                </div>
                {item.techStack && item.techStack.length > 0 && (
                    <span className="resume-tech-stack">Tech Stack: {item.techStack.join(', ')}</span>
                )}
                {item.description && (
                    <p className="text-sm italic mb-1">{item.description}</p>
                )}
                {item.bullets && item.bullets.length > 0 && (
                    <ul className="resume-bullets">
                        {item.bullets.map((bullet, bIdx) => (
                            <li key={bIdx}>{bullet}</li>
                        ))}
                    </ul>
                )}
            </div>
        ));
    };

    /**
     * Renders experience section
     */
    const renderExperienceSection = (section: ResumeSection) => {
        const items = section.items as ResumeExperienceItem[] | undefined;
        if (!items) return null;

        return items.map((item, idx) => (
            <div key={idx} className="resume-item">
                <div className="resume-item-header">
                    <span className="resume-item-title">{item.role}</span>
                    <span className="resume-item-date">{item.duration}</span>
                </div>
                <span className="resume-item-subtitle">{item.organization}</span>
                {item.bullets && item.bullets.length > 0 && (
                    <ul className="resume-bullets">
                        {item.bullets.map((bullet, bIdx) => (
                            <li key={bIdx}>{bullet}</li>
                        ))}
                    </ul>
                )}
            </div>
        ));
    };

    /**
     * Renders summary section
     */
    const renderSummarySection = (section: ResumeSection) => {
        if (!section.content) return null;
        const trimmed = section.content.trim();
        if (!trimmed) return null;
        return (
            <p className="resume-summary">
                {trimmed}
            </p>
        );
    };

    /**
     * Renders a section based on its type
     */
    const renderSection = (section: ResumeSection) => {
        switch (section.type) {
            case 'summary':
                return renderSummarySection(section);
            case 'skills':
                return renderSkillsSection(section);
            case 'education':
                return renderEducationSection(section);
            case 'projects':
                return renderProjectsSection(section);
            case 'experience':
                return renderExperienceSection(section);
            default:
                return null;
        }
    };

    /**
     * Build cleaned contact line values
     */
    const buildContactParts = () => {
        const parts: string[] = [];
        const seen = new Set<string>();

        const add = (value?: string | null) => {
            if (!value) return;
            const trimmed = value.trim();
            if (!trimmed) return;
            const key = trimmed.toLowerCase();
            if (seen.has(key)) return;
            seen.add(key);
            parts.push(trimmed);
        };

        add(formData.location);
        add(formData.phone);
        add(formData.email);
        add(formData.linkedin);
        add(formData.portfolio);

        return parts;
    };

    const contactParts = buildContactParts();

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <>
            <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-blue-50">
                {/* Inject styles for on-screen preview scoped to this component or global if preferred */}
                <style>{resumeStyles}</style>

                <div className="max-w-4xl mx-auto px-6 py-16">
                    <div className="animate-scaleIn">
                        {/* ATS Score Display */}
                        <div className="text-center mb-16">
                            <div className={`inline-flex flex-col items-center justify-center w-36 h-36 ${getScoreBg(result.atsScore)} rounded-full mb-8 border-2 animate-pulse-ring`}>
                                <div className={`text-5xl font-bold ${getScoreColor(result.atsScore)}`}>
                                    {result.atsScore}
                                </div>
                                <div className={`text-sm font-medium ${getScoreColor(result.atsScore)}`}>
                                    {getScoreLabel(result.atsScore)}
                                </div>
                            </div>
                            <h1 className="text-4xl font-bold text-gray-900 mb-3">Resume Generated Successfully</h1>
                            <p className="text-xl text-gray-600">
                                Your resume is now ATS-optimized and ready for submission
                            </p>
                            {result.processingTime && (
                                <p className="text-sm text-gray-500 mt-2">
                                    Generated in {result.processingTime}
                                </p>
                            )}
                        </div>

                        {/* Pass/Fail Status */}
                        {result.atsPassed !== undefined && (
                            <div className={`mb-8 p-4 rounded-xl flex items-center gap-3 ${result.atsPassed ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
                                <CheckCircle size={24} className={result.atsPassed ? 'text-green-600' : 'text-amber-600'} />
                                <div>
                                    <span className={`font-semibold ${result.atsPassed ? 'text-green-800' : 'text-amber-800'}`}>
                                        {result.atsPassed ? 'ATS Check Passed' : 'ATS Check Needs Attention'}
                                    </span>
                                    <span className="text-gray-600 ml-2">
                                        (Score: {result.atsScore}/100, Passing: 70+)
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Warnings and Recommendations */}
                        {result.warnings && result.warnings.length > 0 && (
                            <div className="mb-12 space-y-4 transform-gpu transition-transform duration-500 hover:-translate-y-1">
                                <h2 className="text-lg font-semibold text-gray-900 mb-6">Insights & Recommendations</h2>
                                <div className="space-y-3">
                                    {result.warnings.map((warning, index) => (
                                        <div
                                            key={index}
                                            className="glass rounded-lg p-4 flex items-start gap-3 card-hover"
                                            style={{ animationDelay: `${index * 100}ms` }}
                                        >
                                            <AlertCircle size={20} className="text-blue-500 flex-shrink-0 mt-0.5" />
                                            <p className="text-gray-700">{warning}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Keywords Matched */}
                        {result.keywordsMatched && (
                            <div className="mb-8 p-6 glass rounded-2xl border border-blue-100 transform-gpu transition-transform duration-500 hover:-translate-y-1">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Keywords Matched</h2>
                                <div className="space-y-3">
                                    {result.keywordsMatched.primary.length > 0 && (
                                        <div>
                                            <span className="font-medium text-gray-700">Primary Keywords: </span>
                                            <span className="text-gray-600">
                                                {result.keywordsMatched.primary.join(', ')}
                                            </span>
                                        </div>
                                    )}
                                    {result.keywordsMatched.secondary.length > 0 && (
                                        <div>
                                            <span className="font-medium text-gray-700">Secondary Keywords: </span>
                                            <span className="text-gray-600">
                                                {result.keywordsMatched.secondary.join(', ')}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Resume Preview */}
                        <div className="mb-12 p-8 glass rounded-2xl border border-blue-100 transform-gpu transition-transform duration-500 hover:-translate-y-1">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-semibold text-gray-900">Resume Preview</h2>
                                <div className="text-sm text-gray-500 flex items-center gap-2">
                                    <Printer size={16} />
                                    <span>Print-Optimized View</span>
                                </div>
                            </div>

                            <div
                                className="preview-3d-shell bg-gradient-to-br from-slate-100 via-white to-slate-100 rounded-3xl p-8 border border-slate-200 shadow-xl overflow-y-auto flex justify-center"
                                style={{ maxHeight: '800px' }}
                            >
                                {/* ATS-Safe Resume HTML Wrapper matching PDF structure */}
                                <div className="resume-container preview-3d-card" ref={resumeRef}>
                                    {/* Header */}
                                    <div className="resume-header">
                                        {(formData.targetRole || result.metadata?.targetRole) && (
                                            <h1 className="resume-role">
                                                {(formData.targetRole || result.metadata?.targetRole || '').toString().toUpperCase()}
                                            </h1>
                                        )}
                                        {formData.fullName && (
                                            <h2 className="resume-name">
                                                {formData.fullName.trim()}
                                            </h2>
                                        )}
                                        {contactParts.length > 0 && (
                                            <p className="resume-contact">
                                                {contactParts.map((part, index) => (
                                                    <span key={index} className="resume-contact-item">
                                                        {part}
                                                        {index < contactParts.length - 1 && (
                                                            <span className="resume-contact-separator">|</span>
                                                        )}
                                                    </span>
                                                ))}
                                            </p>
                                        )}
                                    </div>

                                    <div className="resume-body">
                                        {/* Sections - rendered in backend priority order */}
                                        {result.sections && result.sections
                                            .sort((a, b) => (a.order || 0) - (b.order || 0))
                                            .map((section, idx) => (
                                                <div key={idx} className="resume-section">
                                                    <h3 className="resume-section-title">
                                                        {section.title}
                                                    </h3>
                                                    {renderSection(section)}
                                                </div>
                                            ))}
                                    </div>

                                    {/* Fallback if no sections */}
                                    {(!result.sections || result.sections.length === 0) && (
                                        <p className="text-gray-600 text-center py-10">
                                            Resume preview not available. Please download the PDF.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                            <button
                                onClick={handleDownloadClick}
                                className="btn-premium group relative flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-gray-900 to-gray-800 text-white font-semibold rounded-xl hover:from-gray-800 hover:to-gray-700 transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:-translate-y-1"
                            >
                                <Printer size={20} />
                                <span>{isPremiumUser ? 'Download PDF' : '🔒 Download PDF'}</span>
                            </button>
                            <button
                                onClick={handleCopyToClipboard}
                                className="btn-premium group relative flex items-center justify-center gap-3 px-8 py-4 border-2 border-gray-900 text-gray-900 font-semibold rounded-xl hover:bg-gray-900 hover:text-white transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-1"
                            >
                                <Copy size={20} />
                                <span>Copy Text</span>
                            </button>
                            <button
                                onClick={onGenerateAnother}
                                className="btn-premium group relative flex items-center justify-center gap-3 px-8 py-4 border-2 border-blue-600 text-blue-600 font-semibold rounded-xl hover:bg-blue-600 hover:text-white transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-1"
                            >
                                <RotateCcw size={20} />
                                <span>New Resume</span>
                            </button>
                        </div>

                        {/* Tip */}
                        <div className="text-center text-gray-500 text-sm">
                            <p>Tip: For best ATS compatibility, use the PDF download and submit directly to job applications.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Paywall Modal */}
            {showPaywallModal && (
                <PaywallModal
                    uid={uid}
                    email={email}
                    onClose={() => setShowPaywallModal(false)}
                    onUnlocked={handlePaywallUnlock}
                />
            )}
        </>
    );
}
