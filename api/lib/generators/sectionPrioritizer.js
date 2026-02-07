/**
 * Section Prioritizer Module
 * Orders resume sections based on experience level
 */

/**
 * Section priority orders by experience level
 */
const SECTION_PRIORITIES = {
    student: ['summary', 'projects', 'skills', 'education', 'experience'],
    fresher: ['summary', 'skills', 'projects', 'education', 'experience'],
    experienced: ['summary', 'experience', 'skills', 'projects', 'education'],
    '1-3 years': ['summary', 'experience', 'skills', 'projects', 'education']
};

/**
 * Default section order
 */
const DEFAULT_ORDER = ['summary', 'skills', 'projects', 'education', 'experience'];

/**
 * Gets section priority order for experience level
 * @param {string} experienceLevel - student | fresher | experienced | 1-3 years
 * @returns {string[]} - Ordered section types
 */
function getSectionOrder(experienceLevel) {
    const normalized = (experienceLevel || '').toLowerCase().trim();
    return SECTION_PRIORITIES[normalized] || DEFAULT_ORDER;
}

/**
 * Prioritizes sections based on experience level
 * @param {Object[]} sections - Array of section objects
 * @param {string} experienceLevel - Experience level
 * @returns {Object[]} - Sorted sections array
 */
function prioritizeSections(sections, experienceLevel) {
    const order = getSectionOrder(experienceLevel);

    // Create a map for quick lookup
    const orderMap = {};
    order.forEach((type, index) => {
        orderMap[type] = index;
    });

    // Sort sections based on priority
    return [...sections].sort((a, b) => {
        const aOrder = orderMap[a.type] ?? 999;
        const bOrder = orderMap[b.type] ?? 999;
        return aOrder - bOrder;
    });
}

/**
 * Filters out empty sections
 * @param {Object[]} sections - Array of section objects
 * @returns {Object[]} - Non-empty sections
 */
function filterEmptySections(sections) {
    return sections.filter(section => {
        // Check for content (summary)
        if (section.content && typeof section.content === 'string' && section.content.trim().length > 0) {
            return true;
        }
        // Check if section has items
        if (section.items && Array.isArray(section.items)) {
            return section.items.length > 0;
        }
        // Check for skills section with allSkills
        if (section.allSkills && Array.isArray(section.allSkills)) {
            return section.allSkills.length > 0;
        }
        // Check for subsections
        if (section.subsections && Array.isArray(section.subsections)) {
            return section.subsections.some(sub => sub.skills && sub.skills.length > 0);
        }
        return false;
    });
}

/**
 * Determines which optional sections to include based on content
 * @param {Object} rawInput - Raw input data
 * @param {string} experienceLevel - Experience level
 * @returns {string[]} - Section types to include
 */
function determineSectionsToInclude(rawInput, experienceLevel) {
    const sections = ['summary', 'skills', 'education']; // Always include summary

    // Include projects if provided or if student/fresher
    if (rawInput.projects && rawInput.projects.length > 0) {
        sections.push('projects');
    } else if (['student', 'fresher'].includes(experienceLevel)) {
        // Still include projects section placeholder for students/freshers
        sections.push('projects');
    }

    // Include experience if provided
    if (rawInput.experience && rawInput.experience.length > 0) {
        sections.push('experience');
    }

    return sections;
}

/**
 * Builds section headers based on experience level
 * @param {string} sectionType - Type of section
 * @param {string} experienceLevel - Experience level
 * @returns {Object} - { title: string, subtitle?: string }
 */
function getSectionHeader(sectionType, experienceLevel) {
    const headers = {
        summary: {
            title: 'Professional Summary',
            subtitle: null
        },
        skills: {
            title: 'Technical Skills',
            subtitle: null
        },
        education: {
            title: 'Education',
            subtitle: null
        },
        projects: {
            student: { title: 'Projects', subtitle: 'Academic & Personal' },
            fresher: { title: 'Projects', subtitle: null },
            experienced: { title: 'Projects', subtitle: 'Selected Projects' },
            default: { title: 'Projects', subtitle: null }
        },
        experience: {
            student: { title: 'Experience', subtitle: 'Internships & Work' },
            fresher: { title: 'Professional Experience', subtitle: null },
            experienced: { title: 'Professional Experience', subtitle: null },
            default: { title: 'Experience', subtitle: null }
        }
    };

    const sectionHeaders = headers[sectionType];
    if (!sectionHeaders) {
        return { title: sectionType.charAt(0).toUpperCase() + sectionType.slice(1), subtitle: null };
    }

    // If section has experience-level specific headers
    if (sectionHeaders.student || sectionHeaders.fresher || sectionHeaders.experienced) {
        return sectionHeaders[experienceLevel] || sectionHeaders.default || sectionHeaders;
    }

    return sectionHeaders;
}

/**
 * Applies section prioritization and formatting to resume context
 * @param {Object} resumeContext - Resume context object
 * @returns {Object} - Updated resume context with prioritized sections
 */
function applySectionPrioritization(resumeContext) {
    const experienceLevel = resumeContext.metadata.experienceLevel;

    // Filter empty sections
    const nonEmptySections = filterEmptySections(resumeContext.sections);

    // Prioritize sections
    const prioritizedSections = prioritizeSections(nonEmptySections, experienceLevel);

    // Add section numbers and headers
    const finalSections = prioritizedSections.map((section, index) => {
        const header = getSectionHeader(section.type, experienceLevel);
        return {
            ...section,
            order: index + 1,
            title: header.title,
            subtitle: header.subtitle
        };
    });

    return {
        ...resumeContext,
        sections: finalSections
    };
}

module.exports = {
    getSectionOrder,
    prioritizeSections,
    filterEmptySections,
    determineSectionsToInclude,
    getSectionHeader,
    applySectionPrioritization,
    SECTION_PRIORITIES,
    DEFAULT_ORDER
};
