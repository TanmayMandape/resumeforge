import { ResumeFormData, BackendResumeResponse } from "../types";
import ResumeEngine from "../logic/ats-engine";
import { auth } from "../firebase";

/**
 * Client-side validation
 */
export function validateFormData(formData: ResumeFormData): string[] {
    const errors: string[] = [];
    if (!formData.fullName?.trim()) errors.push("Full name is required");
    if (!formData.targetRole?.trim()) errors.push("Target role is required");
    if (!formData.location?.trim()) errors.push("Location is required");
    if (!formData.phone?.trim()) {
        errors.push("Phone number is required");
    } else if (!/^[\d\s+\-()]+$/.test(formData.phone.trim())) {
        errors.push("Phone number must contain only digits, spaces, +, -, or parentheses");
    }
    if (!formData.email?.trim()) {
        errors.push("Email address is required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        errors.push("Please enter a valid email address");
    }
    if (!formData.experienceLevel?.trim()) errors.push("Experience level is required");
    if (formData.skills.filter(s => s.trim()).length === 0) errors.push("At least one skill is required");
    const validEducation = formData.education.filter(e => e.degree.trim() && e.institution.trim());
    if (validEducation.length === 0) errors.push("At least one education entry is required");
    return errors;
}

/**
 * Generate Resume (Local Engine)
 * 
 * Simulated latency of 1s to maintain UI feel
 */
export async function generateResume(formData: ResumeFormData): Promise<BackendResumeResponse> {
    if (!auth.currentUser) {
        throw new Error("User must be logged in to generate a resume");
    }

    return new Promise((resolve) => {
        setTimeout(() => {
            const result = ResumeEngine.run(formData);
            resolve(result as BackendResumeResponse);
        }, 1000);
    });
}

export default {
    generateResume,
    validateFormData
};
