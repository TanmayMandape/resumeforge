/**
 * Resume API Service
 * 
 * Handles all communication with the Firebase backend for resume generation.
 * This service transforms frontend form data to match backend schema and
 * processes the response for frontend consumption.
 */

import { GENERATE_RESUME_ENDPOINT, REQUEST_TIMEOUT } from '../config/api';
import { ResumeFormData, BackendResumeResponse, ApiError } from '../types';

// =====================================================
// REQUEST TRANSFORMATION
// =====================================================

/**
 * Transforms frontend form data to match backend API schema
 * Ensures all arrays are always sent (empty array if no data)
 * Handles data normalization and cleanup
 */
function transformFormDataToRequest(formData: ResumeFormData): object {
    return {
        // Required fields
        targetRole: formData.targetRole.trim(),
        experienceLevel: formData.experienceLevel.toLowerCase().trim(),
        skills: formData.skills.filter(skill => skill.trim().length > 0),

        // Education array - transform to backend format (remove frontend-only 'id')
        education: formData.education
            .filter(edu => edu.degree.trim() && edu.institution.trim())
            .map(edu => ({
                degree: edu.degree.trim(),
                institution: edu.institution.trim(),
                graduationYear: edu.graduationYear.trim() || new Date().getFullYear().toString(),
                gpa: edu.gpa?.trim() || undefined
            })),

        // Projects array - transform to backend format
        projects: formData.projects
            .filter(project => project.name.trim() && project.description.trim())
            .map(project => ({
                name: project.name.trim(),
                description: project.description.trim(),
                techStack: project.techStack.filter(tech => tech.trim().length > 0),
                // Backend expects highlights as array, frontend stores as newline-separated string
                highlights: project.highlights
                    ? project.highlights.split('\n').map(h => h.trim()).filter(h => h.length > 0)
                    : []
            })),

        // Experience array - transform to backend format
        experience: formData.experience
            .filter(exp => exp.role.trim() && exp.organization.trim())
            .map(exp => ({
                role: exp.role.trim(),
                organization: exp.organization.trim(),
                duration: exp.duration.trim(),
                // Backend expects contributions as array, frontend stores as newline-separated string
                contributions: exp.contributions
                    ? exp.contributions.split('\n').map(c => c.trim()).filter(c => c.length > 0)
                    : []
            })),

        // Optional job description
        jobDescription: formData.jobDescription?.trim() || ''
    };
}

// =====================================================
// VALIDATION
// =====================================================

/**
 * Validates form data before sending to backend
 * Returns array of error messages (empty if valid)
 */
export function validateFormData(formData: ResumeFormData): string[] {
    const errors: string[] = [];

    // Validate targetRole
    if (!formData.targetRole || formData.targetRole.trim().length === 0) {
        errors.push('Target role is required');
    }

    // Validate experienceLevel
    if (!formData.experienceLevel || formData.experienceLevel.trim().length === 0) {
        errors.push('Experience level is required');
    }

    // Validate skills
    const validSkills = formData.skills.filter(skill => skill.trim().length > 0);
    if (validSkills.length === 0) {
        errors.push('At least one skill is required');
    }

    // Validate at least one education entry has data
    const validEducation = formData.education.filter(
        edu => edu.degree.trim() && edu.institution.trim()
    );
    if (validEducation.length === 0) {
        errors.push('At least one education entry is required');
    }

    return errors;
}

// =====================================================
// API CALLS
// =====================================================

/**
 * Generates a resume by calling the backend API
 * 
 * @param formData - The resume form data from the frontend
 * @returns Promise<BackendResumeResponse> - The generated resume response
 * @throws ApiError - If the request fails
 */
export async function generateResume(formData: ResumeFormData): Promise<BackendResumeResponse> {
    // Transform form data to backend schema
    const requestBody = transformFormDataToRequest(formData);

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
        // Make POST request to backend
        const response = await fetch(GENERATE_RESUME_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        // Parse response
        const data = await response.json();

        // Handle error responses
        if (!response.ok) {
            const error: ApiError = {
                status: response.status,
                message: data.error || 'An error occurred while generating your resume',
                errors: data.errors || []
            };
            throw error;
        }

        // Handle backend validation errors
        if (data.status === 'error') {
            const error: ApiError = {
                status: 400,
                message: data.error || 'Validation failed',
                errors: data.errors || []
            };
            throw error;
        }

        // Return successful response
        return data as BackendResumeResponse;

    } catch (error) {
        clearTimeout(timeoutId);

        // Handle abort (timeout)
        if (error instanceof Error && error.name === 'AbortError') {
            const timeoutError: ApiError = {
                status: 408,
                message: 'Request timed out. Please try again.',
                errors: []
            };
            throw timeoutError;
        }

        // Handle network errors
        if (error instanceof TypeError && error.message.includes('fetch')) {
            const networkError: ApiError = {
                status: 0,
                message: 'Unable to connect to the server. Please check your internet connection or ensure the backend is running.',
                errors: []
            };
            throw networkError;
        }

        // Re-throw ApiError
        if ((error as ApiError).status !== undefined) {
            throw error;
        }

        // Handle unknown errors
        const unknownError: ApiError = {
            status: 500,
            message: error instanceof Error ? error.message : 'An unexpected error occurred',
            errors: []
        };
        throw unknownError;
    }
}

/**
 * Checks if the backend is available
 */
export async function checkBackendHealth(): Promise<boolean> {
    try {
        const response = await fetch(GENERATE_RESUME_ENDPOINT.replace('/generateResume', '/healthCheck'), {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        return response.ok;
    } catch {
        return false;
    }
}

export default {
    generateResume,
    validateFormData,
    checkBackendHealth
};
