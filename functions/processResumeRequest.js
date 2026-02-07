/**
 * Process Resume Request Module
 * Main orchestration logic for resume generation
 */

const { buildContext, getRoleMapping } = require('./parsers/contextBuilder');
const { parseJobDescription } = require('./parsers/jdParser');
const { generateProjectBullets, generateExperienceBullets } = require('./generators/bulletGenerator');
const { matchSkills, prioritizeSkills, formatSkillsSection } = require('./generators/skillsMatcher');
const { applySectionPrioritization, determineSectionsToInclude } = require('./generators/sectionPrioritizer');
const { validateATS } = require('./validators/atsValidator');
const { generateSummary } = require('./generators/summaryGenerator');

/**
 * Main function to process resume generation request
 * @param {Object} validatedInput - Validated user input
 * @returns {Object} - Generated resume response
 */
function processResumeRequest(validatedInput) {
    const startTime = Date.now();

    // Step 1: Build initial resume context
    let resumeContext = buildContext(validatedInput);

    // Step 2: Get role mapping for keyword extraction
    const roleMapping = getRoleMapping(resumeContext.metadata.roleKey);

    // Step 3: Extract keywords from job description or role mapping
    const keywords = parseJobDescription(
        resumeContext.rawInput.jobDescription,
        roleMapping
    );
    resumeContext.keywords = keywords;

    // Step 4: Generate Professional Summary
    // Use top extracted keywords for better professional terms
    const summarySkills = [...keywords.primary, ...keywords.secondary].slice(0, 5);
    const summary = generateSummary(
        resumeContext.metadata.targetRole,
        resumeContext.metadata.experienceLevel,
        summarySkills.length > 0 ? summarySkills : resumeContext.rawInput.skills
    );
    resumeContext.summary = summary; // Add summary to context

    // Step 5: Generate resume sections
    resumeContext = generateSections(resumeContext, roleMapping, summary);

    // Step 6: Apply section prioritization based on experience level
    resumeContext = applySectionPrioritization(resumeContext);

    // Step 7: Validate ATS compliance
    const atsResult = validateATS(resumeContext);
    resumeContext.atsCompliance = atsResult;

    // Step 8: Format final output
    const processingTime = ((Date.now() - startTime) / 1000).toFixed(2) + 's';

    return formatResponse(resumeContext, processingTime);
}

/**
 * Generates all resume sections
 * @param {Object} resumeContext - Resume context object
 * @param {Object} roleMapping - Role mapping data
 * @param {string} summary - Generated summary
 * @returns {Object} - Updated resume context with sections
 */
function generateSections(resumeContext, roleMapping, summary) {
    const { rawInput, keywords, metadata } = resumeContext;
    const experienceLevel = metadata.experienceLevel;
    const sections = [];

    // Determine which sections to include
    const sectionsToInclude = determineSectionsToInclude(rawInput, experienceLevel);

    // 1. Add Summary Section (Always first if generated)
    if (summary) {
        sections.push({
            type: 'summary',
            title: 'Professional Summary',
            order: 0,
            content: summary // Special field for summary text
        });
    }

    // 2. Generate Skills Section
    if (sectionsToInclude.includes('skills')) {
        const skillsSection = generateSkillsSection(rawInput.skills, keywords);
        sections.push(skillsSection);
    }

    // 3. Generate Education Section
    if (sectionsToInclude.includes('education')) {
        const educationSection = generateEducationSection(rawInput.education);
        sections.push(educationSection);
    }

    // 4. Generate Projects Section
    if (sectionsToInclude.includes('projects') && rawInput.projects.length > 0) {
        const projectsSection = generateProjectsSection(
            rawInput.projects,
            experienceLevel,
            keywords
        );
        sections.push(projectsSection);
    }

    // 5. Generate Experience Section
    if (sectionsToInclude.includes('experience') && rawInput.experience.length > 0) {
        const experienceSection = generateExperienceSection(
            rawInput.experience,
            experienceLevel,
            keywords
        );
        sections.push(experienceSection);
    }

    return {
        ...resumeContext,
        sections
    };
}

/**
 * Generates skills section
 * @param {string[]} userSkills - User's skills
 * @param {Object} keywords - Extracted keywords
 * @returns {Object} - Skills section object
 */
function generateSkillsSection(userSkills, keywords) {
    // Match skills against keywords
    const matchResult = matchSkills(userSkills, keywords);

    // Prioritize skills (matched first, then additional)
    const prioritizedSkills = prioritizeSkills(matchResult, keywords, 20); // Increased limit

    // Format into section with categories
    return formatSkillsSection(prioritizedSkills, keywords);
}

/**
 * Generates education section
 * @param {Object[]} education - Education entries
 * @returns {Object} - Education section object
 */
function generateEducationSection(education) {
    const items = education.map(edu => ({
        degree: edu.degree,
        institution: edu.institution,
        graduationYear: edu.graduationYear,
        gpa: edu.gpa || null,
        bullets: [] // Education usually doesn't need bullet expansion unless explicitly requested
    }));

    return {
        type: 'education',
        title: 'Education',
        items
    };
}

/**
 * Generates projects section
 * @param {Object[]} projects - Project entries
 * @param {string} experienceLevel - Experience level
 * @param {Object} keywords - Extracted keywords
 * @returns {Object} - Projects section object
 */
function generateProjectsSection(projects, experienceLevel, keywords) {
    const allKeywords = [...keywords.primary, ...keywords.secondary];

    const items = projects.map(project => {
        const bullets = generateProjectBullets(project, experienceLevel, allKeywords);

        return {
            name: project.name,
            description: project.description,
            techStack: project.techStack,
            bullets
        };
    });

    return {
        type: 'projects',
        title: 'Projects',
        items
    };
}

/**
 * Generates experience section
 * @param {Object[]} experience - Experience entries
 * @param {string} experienceLevel - Experience level
 * @param {Object} keywords - Extracted keywords
 * @returns {Object} - Experience section object
 */
function generateExperienceSection(experience, experienceLevel, keywords) {
    const allKeywords = [...keywords.primary, ...keywords.secondary];

    const items = experience.map(exp => {
        const bullets = generateExperienceBullets(exp, experienceLevel, allKeywords);

        return {
            role: exp.role,
            organization: exp.organization,
            duration: exp.duration,
            bullets
        };
    });

    return {
        type: 'experience',
        title: 'Professional Experience',
        items
    };
}

/**
 * Formats the final API response
 * @param {Object} resumeContext - Completed resume context
 * @param {string} processingTime - Processing time string
 * @returns {Object} - API response object
 */
function formatResponse(resumeContext, processingTime) {
    // Extract warnings (non-critical ATS issues)
    const warnings = resumeContext.atsCompliance.issues.filter(issue =>
        !issue.toLowerCase().includes('missing') &&
        !issue.toLowerCase().includes('avoid')
    );

    // Extract improvement suggestions
    const suggestions = resumeContext.atsCompliance.issues.filter(issue =>
        issue.toLowerCase().includes('consider') ||
        issue.toLowerCase().includes('adding')
    );

    return {
        status: 'success',
        resume: {
            metadata: {
                targetRole: resumeContext.metadata.targetRole,
                experienceLevel: resumeContext.metadata.experienceLevel,
                roleCategory: resumeContext.metadata.roleCategory,
                generatedAt: resumeContext.metadata.generatedAt,
                keywordSource: resumeContext.keywords.source
            },
            sections: resumeContext.sections.map(section => ({
                type: section.type,
                title: section.title,
                subtitle: section.subtitle || null,
                order: section.order,
                content: section.content || null, // For summary
                items: section.items || null,
                subsections: section.subsections || null,
                allSkills: section.allSkills || null
            })),
            atsScore: resumeContext.atsCompliance.score,
            atsPassed: resumeContext.atsCompliance.passed,
            warnings: [...warnings, ...suggestions],
            keywordsMatched: {
                primary: resumeContext.keywords.primary,
                secondary: resumeContext.keywords.secondary
            }
        },
        processingTime
    };
}

module.exports = {
    processResumeRequest,
    generateSections,
    generateSkillsSection,
    generateEducationSection,
    generateProjectsSection,
    generateExperienceSection,
    formatResponse
};
