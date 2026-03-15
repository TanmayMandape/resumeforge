/**
 * ATS Resume Generator - Main Application Component
 * 
 * This component handles:
 * - Resume form data collection
 * - Form validation before submission
 * - Backend API integration for resume generation
 * - Loading states during API call
 * - Error handling and display
 * - Routing between form, loading, and results views
 */

import { useEffect, useState, FormEvent } from 'react';
import { Plus, AlertTriangle, LogOut, Sparkles, RefreshCw } from 'lucide-react';
import { ResumeFormData, Education, Project, Experience, GeneratedResume } from './types';
import { generateResume, validateFormData } from './services/resumeApi';
import { rewriteBullets } from './services/aiService';
import { checkPremiumStatus } from './services/premiumService';
import { auth } from './firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import SkillSelector from './components/SkillSelector';
import EducationBlock from './components/EducationBlock';
import ProjectBlock from './components/ProjectBlock';
import ExperienceBlock from './components/ExperienceBlock';
import HeroSection from './components/HeroSection';
import LoadingStateComponent from './components/LoadingState';
import ResultsSection from './components/ResultsSection';
import FeatureHighlights from './components/FeatureHighlights';
import Login from './components/Login';

// Loading state type for the multi-step loading animation
type LoadingPhase = 'parsing' | 'extracting' | 'generating' | 'applying' | null;

function App() {
    // =====================================================
    // STATE MANAGEMENT
    // =====================================================

    // Form data state
    const [formData, setFormData] = useState<ResumeFormData>({
        fullName: '',
        targetRole: '',
        location: '',
        phone: '',
        email: '',
        linkedin: '',
        portfolio: '',
        experienceLevel: 'Student',
        skills: [],
        education: [{
            id: crypto.randomUUID(),
            degree: '',
            institution: '',
            graduationYear: '',
            gpa: ''
        }],
        projects: [],
        experience: [],
        jobDescription: ''
    });

    // UI state
    const [loadingPhase, setLoadingPhase] = useState<LoadingPhase>(null);
    const [result, setResult] = useState<GeneratedResume | null>(null);
    const [showForm, setShowForm] = useState(true);

    // Auth state
    const [user, setUser] = useState<User | null>(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Error state
    const [formErrors, setFormErrors] = useState<string[]>([]);
    const [apiError, setApiError] = useState<string | null>(null);

    // AI Rewriting state
    const [isRewritingJobDescription, setIsRewritingJobDescription] = useState(false);

    // Premium state
    const [isPremiumUser, setIsPremiumUser] = useState(false);

    // =====================================================
    // AUTHENTICATION SESSION
    // =====================================================

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            setAuthLoading(false);
            if (currentUser && currentUser.email) {
                // Check premium status from backend
                const premium = await checkPremiumStatus(currentUser.email);
                setIsPremiumUser(premium);
            } else {
                setIsPremiumUser(false);
            }
        });
        return () => unsubscribe();
    }, []);

    const handleSignOut = () => signOut(auth);

    const handlePremiumUnlock = async () => {
        // Set immediately for instant UI response
        setIsPremiumUser(true);
        // Re-verify from backend to confirm persistence
        if (user?.email) {
            const verified = await checkPremiumStatus(user.email);
            setIsPremiumUser(verified);
        }
    };

    // =====================================================
    // LOCAL STORAGE PERSISTENCE
    // =====================================================

    // Load draft on mount
    useEffect(() => {
        const savedDraft = localStorage.getItem('resumeDraft');
        if (savedDraft) {
            try {
                const parsed = JSON.parse(savedDraft);
                // Backward compatibility: default new fields to empty string
                setFormData({
                    fullName: '',
                    location: '',
                    phone: '',
                    email: '',
                    linkedin: '',
                    portfolio: '',
                    ...parsed
                });
            } catch (e) {
                console.error('Failed to load draft:', e);
            }
        }
    }, []);

    // Save draft when formData changes
    useEffect(() => {
        localStorage.setItem('resumeDraft', JSON.stringify(formData));
    }, [formData]);

    // =====================================================
    // EDUCATION HANDLERS
    // =====================================================

    const addEducation = () => {
        setFormData({
            ...formData,
            education: [...formData.education, {
                id: crypto.randomUUID(),
                degree: '',
                institution: '',
                graduationYear: '',
                gpa: ''
            }]
        });
    };

    const updateEducation = (index: number, education: Education) => {
        const newEducation = [...formData.education];
        newEducation[index] = education;
        setFormData({ ...formData, education: newEducation });
    };

    const removeEducation = (index: number) => {
        setFormData({
            ...formData,
            education: formData.education.filter((_, i) => i !== index)
        });
    };

    // =====================================================
    // PROJECT HANDLERS
    // =====================================================

    const addProject = () => {
        setFormData({
            ...formData,
            projects: [...formData.projects, {
                id: crypto.randomUUID(),
                name: '',
                description: '',
                techStack: [],
                highlights: ''
            }]
        });
    };

    const updateProject = (index: number, project: Project) => {
        const newProjects = [...formData.projects];
        newProjects[index] = project;
        setFormData({ ...formData, projects: newProjects });
    };

    const removeProject = (index: number) => {
        setFormData({
            ...formData,
            projects: formData.projects.filter((_, i) => i !== index)
        });
    };

    // =====================================================
    // EXPERIENCE HANDLERS
    // =====================================================

    const addExperience = () => {
        setFormData({
            ...formData,
            experience: [...formData.experience, {
                id: crypto.randomUUID(),
                role: '',
                organization: '',
                duration: '',
                contributions: ''
            }]
        });
    };

    const updateExperience = (index: number, experience: Experience) => {
        const newExperience = [...formData.experience];
        newExperience[index] = experience;
        setFormData({ ...formData, experience: newExperience });
    };

    const removeExperience = (index: number) => {
        setFormData({
            ...formData,
            experience: formData.experience.filter((_, i) => i !== index)
        });
    };

    // =====================================================
    // JOB DESCRIPTION AI HANDLER
    // =====================================================

    const handleJobDescriptionAI = async () => {
        if (!formData.jobDescription.trim() || isRewritingJobDescription) return;
        setIsRewritingJobDescription(true);
        try {
            const improved = await rewriteBullets(formData.jobDescription);
            setFormData({ ...formData, jobDescription: improved });
        } catch (err) {
            console.warn('AI rewrite failed, keeping original text:', err);
        } finally {
            setIsRewritingJobDescription(false);
        }
    };

    // =====================================================
    // FORM SUBMISSION HANDLER
    // =====================================================

    /**
     * Handles form submission:
     * 1. Validates form data
     * 2. Shows loading animation phases
     * 3. Calls backend API
     * 4. Handles success/error responses
     */
    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        // Clear previous errors
        setFormErrors([]);
        setApiError(null);

        // Step 1: Validate form data before submission
        const validationErrors = validateFormData(formData);
        if (validationErrors.length > 0) {
            setFormErrors(validationErrors);
            // Scroll to top to show errors
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        // Step 2: Hide form and start loading animation
        setShowForm(false);

        // Loading phases to simulate progress while waiting for backend
        const loadingPhases: LoadingPhase[] = ['parsing', 'extracting', 'generating', 'applying'];

        // Start API call
        const apiPromise = generateResume(formData);

        // Show loading phases with timing
        // Each phase shows for ~500ms, total ~2s which matches expected backend latency
        let phaseIndex = 0;
        const phaseInterval = setInterval(() => {
            if (phaseIndex < loadingPhases.length) {
                setLoadingPhase(loadingPhases[phaseIndex]);
                phaseIndex++;
            }
        }, 500);

        // Start with first phase immediately
        setLoadingPhase('parsing');

        try {
            // Wait for API response
            const response = await apiPromise;

            // Clear loading interval
            clearInterval(phaseInterval);

            // Show final phase briefly
            setLoadingPhase('applying');
            await new Promise(resolve => setTimeout(resolve, 300));

            // Step 3: Process successful response
            // Map backend response to frontend GeneratedResume type
            setResult({
                atsScore: response.resume.atsScore,
                atsPassed: response.resume.atsPassed,
                warnings: response.resume.warnings || [],
                metadata: response.resume.metadata,
                sections: response.resume.sections,
                keywordsMatched: response.resume.keywordsMatched,
                processingTime: response.processingTime
            });

            // Log success in development
            console.log('Resume generated successfully:', response);

        } catch (error: unknown) {
            // Clear loading interval
            clearInterval(phaseInterval);

            // Step 4: Handle errors
            const errorObj = error as { message?: string; errors?: string[] };

            // Set error message
            let errorMessage = 'An unexpected error occurred. Please try again.';
            if (errorObj.message) {
                errorMessage = errorObj.message;
            }
            if (errorObj.errors && errorObj.errors.length > 0) {
                errorMessage = errorObj.errors.join('. ');
            }

            setApiError(errorMessage);

            // Log error in development
            console.error('Resume generation failed:', error);

            // Re-enable form for retry
            setShowForm(true);
        } finally {
            // Clear loading state
            setLoadingPhase(null);
        }
    };

    // =====================================================
    // RESET HANDLER
    // =====================================================

    const handleGenerateAnother = () => {
        setResult(null);
        setShowForm(true);
        setFormErrors([]);
        setApiError(null);
        setFormData({
            fullName: '',
            targetRole: '',
            location: '',
            phone: '',
            email: '',
            linkedin: '',
            portfolio: '',
            experienceLevel: 'Student',
            skills: [],
            education: [{
                id: crypto.randomUUID(),
                degree: '',
                institution: '',
                graduationYear: '',
                gpa: ''
            }],
            projects: [],
            experience: [],
            jobDescription: ''
        });
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // =====================================================
    // RENDER LOGIC
    // =====================================================



    // Show auth loading
    if (authLoading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!user) {
        return <Login />;
    }



    // Show loading state during API call
    if (loadingPhase) {
        return <LoadingStateComponent currentState={loadingPhase} />;
    }

    // Show results after successful generation
    if (result) {
        return (
            <ResultsSection
                result={result}
                formData={formData}
                onGenerateAnother={handleGenerateAnother}
                isPremiumUser={isPremiumUser}
                onPremiumUnlock={handlePremiumUnlock}
                uid={user?.uid || ''}
                email={user?.email || ''}
            />
        );
    }

    // Show form
    return (
        <div className="min-h-screen bg-white">
            {showForm && (
                <>
                    <HeroSection />

                    {/* Sign Out Button - Placed overlay for quick access */}
                    <div className="fixed top-6 right-6 z-50">
                        <button
                            onClick={handleSignOut}
                            className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-full text-sm font-medium text-gray-600 hover:bg-white hover:text-red-600 transition-all shadow-sm"
                        >
                            <LogOut size={16} />
                            Sign Out
                        </button>
                    </div>

                    <div className="relative py-16 px-6 bg-gradient-to-b from-white to-gray-50">
                        <div className="max-w-4xl mx-auto">
                            {/* Error Display */}
                            {(formErrors.length > 0 || apiError) && (
                                <div className="mb-8 p-6 bg-red-50 border border-red-200 rounded-xl animate-fadeInUp">
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle className="text-red-500 flex-shrink-0 mt-0.5" size={24} />
                                        <div>
                                            <h3 className="font-semibold text-red-800 mb-2">
                                                {apiError ? 'Error' : 'Please fix the following issues'}
                                            </h3>
                                            {apiError ? (
                                                <p className="text-red-700">{apiError}</p>
                                            ) : (
                                                <ul className="list-disc list-inside text-red-700 space-y-1">
                                                    {formErrors.map((error, index) => (
                                                        <li key={index}>{error}</li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-12">
                                {/* Personal Information Section */}
                                <section className="animate-fadeInUp">
                                    <div className="glass rounded-2xl p-10 border border-blue-100 shadow-lg">
                                        <h2 className="text-2xl font-bold text-gray-900 mb-8">Personal Information</h2>

                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                    Full Name <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.fullName}
                                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                                    placeholder="John Doe"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                    required
                                                    disabled={loadingPhase !== null}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                    Target Role / Job Title <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.targetRole}
                                                    onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                                                    placeholder="Frontend Developer Intern"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                    required
                                                    disabled={loadingPhase !== null}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                    Location (City, Country) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.location}
                                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                                    placeholder="New Delhi, India"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                    required
                                                    disabled={loadingPhase !== null}
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                        Phone Number <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        value={formData.phone}
                                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                        placeholder="+91 98765 43210"
                                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                        required
                                                        disabled={loadingPhase !== null}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                        Email Address <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        type="email"
                                                        value={formData.email}
                                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                        placeholder="john.doe@email.com"
                                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                        required
                                                        disabled={loadingPhase !== null}
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                    LinkedIn URL
                                                </label>
                                                <input
                                                    type="url"
                                                    value={formData.linkedin}
                                                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                                                    placeholder="https://linkedin.com/in/johndoe"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                    disabled={loadingPhase !== null}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                    GitHub / Portfolio URL
                                                </label>
                                                <input
                                                    type="url"
                                                    value={formData.portfolio}
                                                    onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                                                    placeholder="https://github.com/johndoe"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                    disabled={loadingPhase !== null}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Basic Information Section */}
                                <section className="animate-fadeInUp" style={{ animationDelay: '50ms' }}>
                                    <div className="glass rounded-2xl p-10 border border-blue-100 shadow-lg">
                                        <h2 className="text-2xl font-bold text-gray-900 mb-8">Basic Information</h2>

                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                    Experience Level <span className="text-red-500">*</span>
                                                </label>
                                                <select
                                                    value={formData.experienceLevel}
                                                    onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
                                                    required
                                                    disabled={loadingPhase !== null}
                                                >
                                                    <option value="Student">Student</option>
                                                    <option value="Fresher">Fresher</option>
                                                    <option value="1-3 Years">1–3 Years</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                    Skills <span className="text-red-500">*</span>
                                                </label>
                                                <SkillSelector
                                                    selectedSkills={formData.skills}
                                                    onChange={(skills) => setFormData({ ...formData, skills })}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Education Section */}
                                <section className="animate-fadeInUp" style={{ animationDelay: '100ms' }}>
                                    <div className="glass rounded-2xl p-10 border border-gray-200 shadow-lg">
                                        <div className="flex items-center justify-between mb-8">
                                            <h2 className="text-2xl font-bold text-gray-900">Education</h2>
                                            <button
                                                type="button"
                                                onClick={addEducation}
                                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                                                disabled={loadingPhase !== null}
                                            >
                                                <Plus size={18} />
                                                Add Education
                                            </button>
                                        </div>

                                        <div className="space-y-4">
                                            {formData.education.map((edu, index) => (
                                                <EducationBlock
                                                    key={edu.id}
                                                    education={edu}
                                                    onChange={(updatedEdu) => updateEducation(index, updatedEdu)}
                                                    onRemove={() => removeEducation(index)}
                                                    showRemove={formData.education.length > 1}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </section>

                                {/* Projects Section */}
                                <section className="animate-fadeInUp" style={{ animationDelay: '200ms' }}>
                                    <div className="glass rounded-2xl p-10 border border-gray-200 shadow-lg">
                                        <div className="flex items-center justify-between mb-8">
                                            <div>
                                                <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
                                                <p className="text-sm text-gray-500 mt-2">Optional, but recommended</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={addProject}
                                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                                                disabled={loadingPhase !== null}
                                            >
                                                <Plus size={18} />
                                                Add Project
                                            </button>
                                        </div>

                                        {formData.projects.length > 0 && (
                                            <div className="space-y-4">
                                                {formData.projects.map((project, index) => (
                                                    <ProjectBlock
                                                        key={project.id}
                                                        project={project}
                                                        onChange={(updatedProject) => updateProject(index, updatedProject)}
                                                        onRemove={() => removeProject(index)}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </section>

                                {/* Experience Section */}
                                <section className="animate-fadeInUp" style={{ animationDelay: '300ms' }}>
                                    <div className="glass rounded-2xl p-10 border border-gray-200 shadow-lg">
                                        <div className="flex items-center justify-between mb-8">
                                            <div>
                                                <h2 className="text-2xl font-bold text-gray-900">Experience</h2>
                                                <p className="text-sm text-gray-500 mt-2">Optional</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={addExperience}
                                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                                                disabled={loadingPhase !== null}
                                            >
                                                <Plus size={18} />
                                                Add Experience
                                            </button>
                                        </div>

                                        {formData.experience.length > 0 && (
                                            <div className="space-y-4">
                                                {formData.experience.map((exp, index) => (
                                                    <ExperienceBlock
                                                        key={exp.id}
                                                        experience={exp}
                                                        onChange={(updatedExp) => updateExperience(index, updatedExp)}
                                                        onRemove={() => removeExperience(index)}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </section>

                                {/* Job Description Section */}
                                <section className="animate-fadeInUp" style={{ animationDelay: '400ms' }}>
                                    <div className="glass rounded-2xl p-10 border border-gray-200 shadow-lg">
                                        <div className="flex items-center justify-between mb-3">
                                            <h2 className="text-2xl font-bold text-gray-900">Job Description</h2>
                                            <button
                                                type="button"
                                                onClick={handleJobDescriptionAI}
                                                disabled={isRewritingJobDescription || !formData.jobDescription.trim()}
                                                className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isRewritingJobDescription ? (
                                                    <><RefreshCw size={14} className="animate-spin" /> Improving...</>
                                                ) : (
                                                    <><Sparkles size={14} /> Improve Description with AI</>
                                                )}
                                            </button>
                                        </div>
                                        <p className="text-sm text-gray-600 mb-6">
                                            Paste the full job description (used for ATS keyword extraction and role-specific optimization)
                                        </p>
                                        <textarea
                                            value={formData.jobDescription}
                                            onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                                            placeholder="Paste the full job description here. This helps extract relevant keywords and optimize your resume for ATS systems."
                                            rows={8}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
                                            disabled={loadingPhase !== null}
                                        />
                                    </div>
                                </section>

                                {/* Submit Button */}
                                <div className="pt-4 animate-fadeInUp" style={{ animationDelay: '500ms' }}>
                                    <button
                                        type="submit"
                                        disabled={loadingPhase !== null}
                                        className="w-full btn-premium px-8 py-5 bg-gradient-to-r from-gray-900 to-gray-800 text-white font-bold text-lg rounded-xl hover:from-gray-800 hover:to-gray-700 transition-all duration-300 shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                    >
                                        Generate ATS Resume
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    <FeatureHighlights />

                    <footer className="text-center text-gray-400 text-sm py-6">
                        © 2026 ResumeForge • Built for job seekers
                    </footer>
                </>
            )}
        </div>
    );
}

export default App;
