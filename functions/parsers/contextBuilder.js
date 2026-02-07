/**
 * Context Builder Module
 * Builds the Resume Context Object from user input
 */

const roleMappings = require('../data/roleMappings.json');

/**
 * Builds the resume context object from validated input
 * @param {Object} input - Validated user input
 * @returns {Object} - Resume context object
 */
function buildContext(input) {
    const normalizedInput = normalizeInput(input);
    const roleCategory = findRoleCategory(normalizedInput.targetRole);

    return {
        metadata: {
            targetRole: normalizedInput.targetRole,
            experienceLevel: normalizedInput.experienceLevel,
            generatedAt: new Date().toISOString(),
            roleCategory: roleCategory.category,
            roleKey: roleCategory.key
        },
        rawInput: {
            skills: normalizedInput.skills,
            education: normalizedInput.education,
            projects: normalizedInput.projects,
            experience: normalizedInput.experience,
            jobDescription: normalizedInput.jobDescription
        },
        keywords: {
            primary: [],
            secondary: [],
            source: null
        },
        sections: [],
        atsCompliance: {
            score: 0,
            passed: false,
            issues: []
        }
    };
}

/**
 * Normalizes user input (trims strings, lowercases where needed)
 * @param {Object} input - Raw user input
 * @returns {Object} - Normalized input
 */
function normalizeInput(input) {
    return {
        targetRole: input.targetRole.trim(),
        experienceLevel: input.experienceLevel.toLowerCase().trim(),
        skills: (input.skills || []).map(s => s.trim()).filter(s => s.length > 0),
        education: (input.education || []).map(normalizeEducation),
        projects: (input.projects || []).map(normalizeProject),
        experience: (input.experience || []).map(normalizeExperience),
        jobDescription: (input.jobDescription || '').trim()
    };
}

/**
 * Normalizes education entry
 * @param {Object} edu - Education object
 * @returns {Object} - Normalized education
 */
function normalizeEducation(edu) {
    return {
        degree: (edu.degree || '').trim(),
        institution: (edu.institution || '').trim(),
        graduationYear: String(edu.graduationYear || '').trim(),
        gpa: (edu.gpa || '').trim()
    };
}

/**
 * Normalizes project entry
 * @param {Object} project - Project object
 * @returns {Object} - Normalized project
 */
function normalizeProject(project) {
    // Handle highlights as either array or newline-separated string
    let highlights = [];
    if (Array.isArray(project.highlights)) {
        highlights = project.highlights.map(h => h.trim()).filter(h => h.length > 0);
    } else if (typeof project.highlights === 'string') {
        highlights = project.highlights
            .split('\n')
            .map(h => h.trim())
            .filter(h => h.length > 0);
    }

    return {
        name: (project.name || '').trim(),
        description: (project.description || '').trim(),
        techStack: (project.techStack || []).map(t => t.trim()).filter(t => t.length > 0),
        highlights
    };
}

/**
 * Normalizes experience entry
 * @param {Object} exp - Experience object
 * @returns {Object} - Normalized experience
 */
function normalizeExperience(exp) {
    // Handle contributions as either array or newline-separated string
    let contributions = [];
    if (Array.isArray(exp.contributions)) {
        contributions = exp.contributions.map(c => c.trim()).filter(c => c.length > 0);
    } else if (typeof exp.contributions === 'string') {
        contributions = exp.contributions
            .split('\n')
            .map(c => c.trim())
            .filter(c => c.length > 0);
    }

    return {
        role: (exp.role || '').trim(),
        organization: (exp.organization || '').trim(),
        duration: (exp.duration || '').trim(),
        contributions
    };
}

/**
 * Finds the matching role category from roleMappings
 * @param {string} targetRole - User's target role
 * @returns {Object} - { key: string, category: string, mapping: Object }
 */
function findRoleCategory(targetRole) {
    const normalizedRole = targetRole.toLowerCase().replace(/[^a-z0-9\s]/g, '');

    // Search through all roles and their aliases
    for (const [roleKey, roleData] of Object.entries(roleMappings.roles)) {
        // Check exact match with role key
        const keyNormalized = roleKey.replace(/-/g, ' ');
        if (normalizedRole.includes(keyNormalized) || keyNormalized.includes(normalizedRole)) {
            return {
                key: roleKey,
                category: roleData.category,
                mapping: roleData
            };
        }

        // Check aliases
        if (roleData.aliases) {
            for (const alias of roleData.aliases) {
                const aliasNormalized = alias.toLowerCase().replace(/[^a-z0-9\s]/g, '');
                if (normalizedRole.includes(aliasNormalized) || aliasNormalized.includes(normalizedRole)) {
                    return {
                        key: roleKey,
                        category: roleData.category,
                        mapping: roleData
                    };
                }
            }
        }
    }

    // Return default if no match found
    return {
        key: 'default',
        category: roleMappings.defaultRole.category,
        mapping: roleMappings.defaultRole
    };
}

/**
 * Gets role mapping data for a role key
 * @param {string} roleKey - Role key from roleMappings
 * @returns {Object} - Role mapping data
 */
function getRoleMapping(roleKey) {
    if (roleKey === 'default' || !roleMappings.roles[roleKey]) {
        return roleMappings.defaultRole;
    }
    return roleMappings.roles[roleKey];
}

module.exports = {
    buildContext,
    normalizeInput,
    normalizeEducation,
    normalizeProject,
    normalizeExperience,
    findRoleCategory,
    getRoleMapping
};
