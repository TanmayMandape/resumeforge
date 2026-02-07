const { findRoleCategory, getRoleMapping } = require('./parsers/contextBuilder');
const { parseJobDescription } = require('./parsers/jdParser');
const { generateSummary } = require('./generators/summaryGenerator');
const { matchSkills, prioritizeSkills, formatSkillsSection } = require('./generators/skillsMatcher');
const { generateProjectBullets, generateExperienceBullets } = require('./generators/bulletGenerator');
const { determineSectionsToInclude, applySectionPrioritization } = require('./generators/sectionPrioritizer');
const { validateATS } = require('./validators/atsValidator');

function handleResumeGeneration(input) {
    const roleCategory = findRoleCategory(input.targetRole);
    const roleMapping = getRoleMapping(roleCategory.key);
    const keywords = parseJobDescription(input.jobDescription, roleMapping);

    const summarySkills = [...keywords.primary, ...keywords.secondary].slice(0, 5);
    const summary = generateSummary(input.targetRole, input.experienceLevel, summarySkills.length ? summarySkills : input.skills);

    const sectionsToInclude = determineSectionsToInclude(input, input.experienceLevel);
    let sections = [];

    if (summary) {
        sections.push({
            type: 'summary',
            title: 'Professional Summary',
            order: 0,
            content: summary
        });
    }

    if (sectionsToInclude.includes('skills')) {
        const match = matchSkills(input.skills, keywords);
        const prioritized = prioritize_skills(match, keywords, 25);
        sections.push(formatSkillsSection(prioritized));
    }

    if (sectionsToInclude.includes('education') && input.education) {
        sections.push({
            type: 'education',
            title: 'Education',
            items: input.education.map(e => ({ ...e, bullets: [] }))
        });
    }

    if (sectionsToInclude.includes('projects') && input.projects) {
        const allKw = [...keywords.primary, ...keywords.secondary];
        sections.push({
            type: 'projects',
            title: 'Projects',
            items: input.projects.map(p => ({
                ...p,
                bullets: generateProjectBullets(p, input.experienceLevel, allKw)
            }))
        });
    }

    if (sectionsToInclude.includes('experience') && input.experience) {
        const allKw = [...keywords.primary, ...keywords.secondary];
        sections.push({
            type: 'experience',
            title: 'Professional Experience',
            items: input.experience.map(e => ({
                ...e,
                bullets: generateExperienceBullets(e, input.experienceLevel, allKw)
            }))
        });
    }

    let context = {
        metadata: {
            targetRole: input.targetRole,
            experienceLevel: input.experienceLevel,
            roleCategory: roleCategory.category,
            generatedAt: new Date().toISOString()
        },
        sections: sections
    };

    context = applySectionPrioritization(context);
    const atsResult = validateATS(context);

    return {
        status: 'success',
        resume: {
            metadata: context.metadata,
            sections: context.sections,
            atsScore: atsResult.score,
            atsPassed: atsResult.passed,
            warnings: atsResult.issues,
            keywordsMatched: keywords
        }
    };
}

module.exports = { handleResumeGeneration };
