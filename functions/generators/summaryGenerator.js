/**
 * Summary Generator
 * Creates a professional summary based on role, experience, and skills
 */

/**
 * Generates a professional summary
 * @param {string} targetRole - Target job role
 * @param {string} experienceLevel - Experience level (student, fresher, experienced, 1-3 years)
 * @param {string[]} skills - List of skills
 * @returns {string} - Generated summary
 */
function generateSummary(targetRole, experienceLevel, skills) {
    const level = experienceLevel.toLowerCase();
    const role = targetRole || 'Professional';
    const topSkills = skills.slice(0, 3).join(', ');

    // Normalize experience level
    let normalizedLevel = 'fresher';
    if (level.includes('student') || level.includes('intern')) normalizedLevel = 'student';
    else if (level.includes('experienced') || level.includes('year')) normalizedLevel = 'experienced';

    // Select template
    const templates = getTemplates(normalizedLevel);
    const template = templates[Math.floor(Math.random() * templates.length)];

    // Fill template
    return template
        .replace('{{role}}', role)
        .replace('{{skills}}', topSkills);
}

/**
 * Returns summary templates based on experience level
 * @param {string} level - Normalized experience level
 * @returns {string[]} - List of templates
 */
function getTemplates(level) {
    const templates = {
        student: [
            "Motivated {{role}} with a strong academic foundation and hands-on experience in {{skills}}. Eager to apply technical skills and problem-solving abilities to contribute to innovative projects in a dynamic environment.",
            "Aspiring {{role}} with practical knowledge of {{skills}}. Committed to continuous learning and delivering high-quality solutions while working collaboratively in team settings.",
            "Dedicated {{role}} possessing a solid understanding of {{skills}}. Focused on leveraging academic knowledge and project experience to drive business value and achieve organizational goals."
        ],
        fresher: [
            "Results-oriented {{role}} with a passion for building efficient and scalable solutions using {{skills}}. Adept at learning new technologies quickly and applying them to solve real-world problems.",
            "Enthusiastic {{role}} with a strong grasp of {{skills}} and a commitment to code quality. Ready to leverage technical expertise to contribute to project success and organizational growth.",
            "Detail-oriented {{role}} skilled in {{skills}}. Focused on delivering robust software solutions and collaborating effectively within cross-functional teams."
        ],
        experienced: [
            "Experienced {{role}} with a proven track record of delivering high-impact solutions using {{skills}}. Skilled in the full software development lifecycle, from design to deployment, with a focus on performance and scalability.",
            "Proficient {{role}} with extensive experience in {{skills}}. Dedicated to optimizing workflows, enhancing user experiences, and driving technical innovation within agile environments.",
            "Strategic {{role}} with deep expertise in {{skills}}. Committed to mentoring teams, implementing best practices, and delivering robust systems that align with business objectives."
        ]
    };

    return templates[level] || templates.fresher;
}

module.exports = { generateSummary };
