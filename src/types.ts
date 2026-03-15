/**
 * TypeScript Type Definitions
 * 
 * Contains all types for frontend form data and backend response mapping
 */

// =====================================================
// FRONTEND FORM TYPES
// =====================================================

export interface Education {
    id: string;
    degree: string;
    institution: string;
    graduationYear: string;
    gpa?: string;
}

export interface Project {
    id: string;
    name: string;
    description: string;
    techStack: string[];
    highlights: string; // Newline-separated in frontend
}

export interface Experience {
    id: string;
    role: string;
    organization: string;
    duration: string;
    contributions: string; // Newline-separated in frontend
}

export interface ResumeFormData {
    fullName: string;
    targetRole: string;
    location: string;
    phone: string;
    email: string;
    linkedin: string;
    portfolio: string;
    experienceLevel: string;
    skills: string[];
    education: Education[];
    projects: Project[];
    experience: Experience[];
    jobDescription: string;
}

// =====================================================
// BACKEND RESPONSE TYPES
// =====================================================

/**
 * Resume metadata from backend
 */
export interface ResumeMetadata {
    targetRole: string;
    experienceLevel: string;
    roleCategory: string;
    generatedAt: string;
    keywordSource: 'jobDescription' | 'roleMapping';
}

/**
 * Skills subsection from backend
 */
export interface SkillsSubsection {
    category: string;
    skills: string[];
}

/**
 * Education item from backend
 */
export interface ResumeEducationItem {
    degree: string;
    institution: string;
    graduationYear: string;
    gpa: string | null;
    bullets: string[];
}

/**
 * Project item from backend
 */
export interface ResumeProjectItem {
    name: string;
    description: string;
    techStack: string[];
    bullets: string[];
}

/**
 * Experience item from backend
 */
export interface ResumeExperienceItem {
    role: string;
    organization: string;
    duration: string;
    bullets: string[];
}

/**
 * Generic resume section from backend
 */
export interface ResumeSection {
    type: 'summary' | 'skills' | 'education' | 'projects' | 'experience';
    title: string;
    subtitle: string | null;
    order: number;
    items?: (ResumeEducationItem | ResumeProjectItem | ResumeExperienceItem)[];
    subsections?: SkillsSubsection[];
    allSkills?: string[];
    content?: string;
}

/**
 * Keywords matched in resume
 */
export interface KeywordsMatched {
    primary: string[];
    secondary: string[];
}

/**
 * Complete resume object from backend
 */
export interface BackendResume {
    metadata: ResumeMetadata;
    sections: ResumeSection[];
    atsScore: number;
    atsPassed: boolean;
    warnings: string[];
    keywordsMatched: KeywordsMatched;
}

/**
 * Full backend API response
 */
export interface BackendResumeResponse {
    status: 'success' | 'error';
    resume: BackendResume;
    processingTime: string;
}

// =====================================================
// ERROR TYPES
// =====================================================

/**
 * API error object
 */
export interface ApiError {
    status: number;
    message: string;
    errors: string[];
}

// =====================================================
// LEGACY TYPE (for backwards compatibility)
// =====================================================

/**
 * @deprecated Use BackendResume instead
 * Keeping for component compatibility during transition
 */
export interface GeneratedResume {
    atsScore: number;
    atsPassed?: boolean;
    warnings?: string[];
    metadata?: ResumeMetadata;
    sections?: ResumeSection[];
    keywordsMatched?: KeywordsMatched;
    processingTime?: string;
}

declare global {
    interface Window {
        Razorpay: any;
    }
}
