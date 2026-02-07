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

import { useRef } from 'react';
import { AlertCircle, Printer, CheckCircle, Copy, RotateCcw } from 'lucide-react';
import { GeneratedResume, ResumeSection, ResumeProjectItem, ResumeExperienceItem, ResumeEducationItem } from '../types';
// Import the raw CSS content for injection
import resumeStyles from '../resume.css?inline';

interface ResultsSectionProps {
    result: GeneratedResume;
    onGenerateAnother: () => void;
}

export default function ResultsSection({ result, onGenerateAnother }: ResultsSectionProps) {
    const resumeRef = useRef<HTMLDivElement>(null);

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
     * Generates PDF using browser's print functionality
     * This creates an ATS-friendly PDF without special characters or complex styling
     */
    const handleDownloadPDF = () => {
        if (!resumeRef.current) return;

        // Create a new window with just the resume content
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Please allow pop-ups to download PDF');
            return;
        }

        // Get resume HTML
        const resumeHTML = resumeRef.current.innerHTML;

        // Write print-optimized HTML to new window
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>ATS Resume - ${result.metadata?.targetRole || 'Resume'}</title>
                <style>
                    ${resumeStyles}
                </style>
            </head>
            <body>
                <div class="resume-container">
                    ${resumeHTML}
                </div>
            </body>
            </html>
        `);

        printWindow.document.close();

        // Wait for content to load then trigger print
        printWindow.onload = () => {
            printWindow.print();
            // Close window after print dialog closes
            printWindow.onafterprint = () => printWindow.close();
        };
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
     * Renders skills section with categories
     */
    const renderSkillsSection = (section: ResumeSection) => {
        if (section.subsections && section.subsections.length > 0) {
            return (
                <div className="resume-section-content">
                    {section.subsections.map((subsection, idx) => (
                        <div key={idx} className="resume-skills-list">
                            <span className="resume-skills-category">{subsection.category}:</span>
                            {subsection.skills.join(', ')}
                        </div>
                    ))}
                </div>
            );
        }

        // Fallback to allSkills if no subsections
        if (section.allSkills && section.allSkills.length > 0) {
            return (
                <p className="resume-skills-list">{section.allSkills.join(', ')}</p>
            );
        }

        return null;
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
                <div className="resume-item-subtitle">
                    {item.institution}
                    {item.gpa && ` | GPA: ${item.gpa}`}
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
        return (
            <p className="resume-summary">
                {section.content}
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

    // =====================================================
    // RENDER
    // =====================================================

    return (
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
                        <div className="mb-12 space-y-4">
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
                        <div className="mb-8 p-6 glass rounded-2xl border border-blue-100">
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
                    <div className="mb-12 p-8 glass rounded-2xl border border-blue-100">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold text-gray-900">Resume Preview</h2>
                            <div className="text-sm text-gray-500 flex items-center gap-2">
                                <Printer size={16} />
                                <span>Print-Optimized View</span>
                            </div>
                        </div>

                        <div
                            className="bg-gray-200 rounded-lg p-8 border border-gray-300 shadow-inner overflow-y-auto flex justify-center"
                            style={{ maxHeight: '800px' }}
                        >
                            {/* ATS-Safe Resume HTML Wrapper matching PDF structure */}
                            <div className="resume-container shadow-2xl">
                                <div ref={resumeRef}>
                                    {/* Header */}
                                    <div className="resume-header">
                                        <h1 className="resume-name">
                                            {result.metadata?.targetRole || 'Professional Resume'}
                                        </h1>
                                        {result.metadata?.targetRole && (
                                            <h2 className="resume-role">{result.metadata.targetRole}</h2>
                                        )}
                                    </div>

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

                                    {/* Fallback if no sections */}
                                    {(!result.sections || result.sections.length === 0) && (
                                        <p className="text-gray-600 text-center py-10">
                                            Resume preview not available. Please download the PDF.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <button
                            onClick={handleDownloadPDF}
                            className="btn-premium group relative flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-gray-900 to-gray-800 text-white font-semibold rounded-xl hover:from-gray-800 hover:to-gray-700 transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:-translate-y-1"
                        >
                            <Printer size={20} />
                            <span>Download PDF</span>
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
    );
}
