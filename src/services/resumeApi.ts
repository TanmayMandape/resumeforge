/**
 * Resume API Service
 * 
 * Handles all communication with the FastAPI backend for resume generation.
 */

import { GENERATE_RESUME_ENDPOINT, REQUEST_TIMEOUT } from '../config/api';
import { ResumeFormData, BackendResumeResponse, ApiError } from '../types';

/**
 * Transforms frontend form data to match backend API schema
 */
function transformFormDataToRequest(formData: ResumeFormData): object {
    return {
        targetRole: formData.targetRole.trim(),
        experienceLevel: formData.experienceLevel.toLowerCase().trim(),
        skills: formData.skills.filter(skill => skill.trim().length > 0),
        education: formData.education
            .filter(edu => edu.degree.trim() && edu.institution.trim())
            .map(edu => ({
                degree: edu.degree.trim(),
                institution: edu.institution.trim(),
                graduationYear: edu.graduationYear.trim() || new Date().getFullYear().toString(),
                gpa: edu.gpa?.trim() || undefined
            })),
        projects: formData.projects
            .filter(project => project.name.trim() && project.description.trim())
            .map(project => ({
                name: project.name.trim(),
                description: project.description.trim(),
                techStack: project.techStack.filter(tech => tech.trim().length > 0),
                highlights: project.highlights
                    ? project.highlights.split('\n').map(h => h.trim()).filter(h => h.length > 0)
                    : []
            })),
        experience: formData.experience
            .filter(exp => exp.role.trim() && exp.organization.trim())
            .map(exp => ({
                role: exp.role.trim(),
                organization: exp.organization.trim(),
                duration: exp.duration.trim(),
                contributions: exp.contributions
                    ? exp.contributions.split('\n').map(c => c.trim()).filter(c => c.length > 0)
                    : []
            })),
        jobDescription: formData.jobDescription?.trim() || ''
    };
}

export function validateFormData(formData: ResumeFormData): string[] {
    const errors: string[] = [];
    if (!formData.targetRole?.trim()) errors.push('Target role is required');
    if (!formData.experienceLevel?.trim()) errors.push('Experience level is required');
    if (formData.skills.filter(s => s.trim()).length === 0) errors.push('At least one skill is required');
    const validEdu = formData.education.filter(e => e.degree.trim() && e.institution.trim());
    if (validEdu.length === 0) errors.push('At least one education entry is required');
    return errors;
}

export async function generateResume(formData: ResumeFormData): Promise<BackendResumeResponse> {
    const requestBody = transformFormDataToRequest(formData);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
        const response = await fetch(GENERATE_RESUME_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody),
            signal: controller.signal
        });

        clearTimeout(timeoutId);
        const data = await response.json();

        if (!response.ok) {
            throw {
                status: response.status,
                message: data.message || data.error || 'Generation failed',
                errors: data.errors || []
            } as ApiError;
        }

        return data as BackendResumeResponse;
    } catch (error) {
        clearTimeout(timeoutId);
        if (error instanceof Error && error.name === 'AbortError') {
            throw { status: 408, message: 'Request timed out', errors: [] } as ApiError;
        }
        throw error;
    }
}

export default {
    generateResume,
    validateFormData
};

