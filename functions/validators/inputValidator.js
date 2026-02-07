/**
 * Input Validator Module
 * Validates incoming resume generation requests
 */

// Valid experience levels
const VALID_EXPERIENCE_LEVELS = ['student', 'fresher', 'experienced', '1-3 years'];

/**
 * Validates the resume generation request payload
 * @param {Object} data - The request body
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
function validateInput(data) {
    const errors = [];

    // Check if data exists
    if (!data || typeof data !== 'object') {
        return {
            isValid: false,
            errors: ['Request body must be a valid JSON object']
        };
    }

    // Validate targetRole (required)
    if (!data.targetRole) {
        errors.push('targetRole is required');
    } else if (typeof data.targetRole !== 'string') {
        errors.push('targetRole must be a string');
    } else if (data.targetRole.trim().length < 2) {
        errors.push('targetRole must be at least 2 characters');
    } else if (data.targetRole.length > 100) {
        errors.push('targetRole must not exceed 100 characters');
    }

    // Validate experienceLevel (required)
    if (!data.experienceLevel) {
        errors.push('experienceLevel is required');
    } else if (typeof data.experienceLevel !== 'string') {
        errors.push('experienceLevel must be a string');
    } else {
        const normalizedLevel = data.experienceLevel.toLowerCase().trim();
        if (!VALID_EXPERIENCE_LEVELS.includes(normalizedLevel)) {
            errors.push(`experienceLevel must be one of: ${VALID_EXPERIENCE_LEVELS.join(', ')}`);
        }
    }

    // Validate skills (required, must be non-empty array)
    if (!data.skills) {
        errors.push('skills is required');
    } else if (!Array.isArray(data.skills)) {
        errors.push('skills must be an array');
    } else if (data.skills.length === 0) {
        errors.push('skills must contain at least one skill');
    } else {
        // Validate each skill is a non-empty string
        const invalidSkills = data.skills.filter(
            skill => typeof skill !== 'string' || skill.trim().length === 0
        );
        if (invalidSkills.length > 0) {
            errors.push('All skills must be non-empty strings');
        }
    }

    // Validate education (optional but must be valid if provided)
    if (data.education !== undefined) {
        if (!Array.isArray(data.education)) {
            errors.push('education must be an array');
        } else {
            data.education.forEach((edu, index) => {
                const eduErrors = validateEducation(edu, index);
                errors.push(...eduErrors);
            });
        }
    }

    // Validate projects (optional but must be valid if provided)
    if (data.projects !== undefined) {
        if (!Array.isArray(data.projects)) {
            errors.push('projects must be an array');
        } else {
            data.projects.forEach((project, index) => {
                const projectErrors = validateProject(project, index);
                errors.push(...projectErrors);
            });
        }
    }

    // Validate experience (optional but must be valid if provided)
    if (data.experience !== undefined) {
        if (!Array.isArray(data.experience)) {
            errors.push('experience must be an array');
        } else {
            data.experience.forEach((exp, index) => {
                const expErrors = validateExperience(exp, index);
                errors.push(...expErrors);
            });
        }
    }

    // Validate jobDescription (optional)
    if (data.jobDescription !== undefined) {
        if (typeof data.jobDescription !== 'string') {
            errors.push('jobDescription must be a string');
        } else if (data.jobDescription.length > 10000) {
            errors.push('jobDescription must not exceed 10000 characters');
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validates a single education entry
 * @param {Object} edu - Education object
 * @param {number} index - Index in array
 * @returns {string[]} - Array of error messages
 */
function validateEducation(edu, index) {
    const errors = [];
    const prefix = `education[${index}]`;

    if (!edu || typeof edu !== 'object') {
        errors.push(`${prefix} must be an object`);
        return errors;
    }

    if (!edu.degree || typeof edu.degree !== 'string') {
        errors.push(`${prefix}.degree is required and must be a string`);
    }

    if (!edu.institution || typeof edu.institution !== 'string') {
        errors.push(`${prefix}.institution is required and must be a string`);
    }

    if (!edu.graduationYear) {
        errors.push(`${prefix}.graduationYear is required`);
    } else {
        const year = parseInt(edu.graduationYear, 10);
        if (isNaN(year) || year < 1950 || year > 2035) {
            errors.push(`${prefix}.graduationYear must be a valid year between 1950 and 2035`);
        }
    }

    // GPA is optional
    if (edu.gpa !== undefined && typeof edu.gpa !== 'string') {
        errors.push(`${prefix}.gpa must be a string`);
    }

    return errors;
}

/**
 * Validates a single project entry
 * @param {Object} project - Project object
 * @param {number} index - Index in array
 * @returns {string[]} - Array of error messages
 */
function validateProject(project, index) {
    const errors = [];
    const prefix = `projects[${index}]`;

    if (!project || typeof project !== 'object') {
        errors.push(`${prefix} must be an object`);
        return errors;
    }

    if (!project.name || typeof project.name !== 'string') {
        errors.push(`${prefix}.name is required and must be a string`);
    }

    if (!project.description || typeof project.description !== 'string') {
        errors.push(`${prefix}.description is required and must be a string`);
    }

    if (!project.techStack || !Array.isArray(project.techStack)) {
        errors.push(`${prefix}.techStack is required and must be an array`);
    }

    // highlights is optional
    if (project.highlights !== undefined) {
        if (!Array.isArray(project.highlights) && typeof project.highlights !== 'string') {
            errors.push(`${prefix}.highlights must be an array or string`);
        }
    }

    return errors;
}

/**
 * Validates a single experience entry
 * @param {Object} exp - Experience object
 * @param {number} index - Index in array
 * @returns {string[]} - Array of error messages
 */
function validateExperience(exp, index) {
    const errors = [];
    const prefix = `experience[${index}]`;

    if (!exp || typeof exp !== 'object') {
        errors.push(`${prefix} must be an object`);
        return errors;
    }

    if (!exp.role || typeof exp.role !== 'string') {
        errors.push(`${prefix}.role is required and must be a string`);
    }

    if (!exp.organization || typeof exp.organization !== 'string') {
        errors.push(`${prefix}.organization is required and must be a string`);
    }

    if (!exp.duration || typeof exp.duration !== 'string') {
        errors.push(`${prefix}.duration is required and must be a string`);
    }

    // contributions is optional
    if (exp.contributions !== undefined) {
        if (!Array.isArray(exp.contributions) && typeof exp.contributions !== 'string') {
            errors.push(`${prefix}.contributions must be an array or string`);
        }
    }

    return errors;
}

module.exports = {
    validateInput,
    validateEducation,
    validateProject,
    validateExperience,
    VALID_EXPERIENCE_LEVELS
};
