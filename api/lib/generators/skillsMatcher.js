/**
 * Skills Matcher Module
 * Matches user skills against job keywords and categorizes them
 */

// Skill Categories Dictionary
const SKILL_CATEGORIES = {
    languages: ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'php', 'swift', 'kotlin', 'sql', 'html', 'css', 'bash', 'shell'],
    frameworks: ['react', 'react.js', 'node', 'node.js', 'express', 'next.js', 'vue', 'angular', 'django', 'flask', 'spring', 'laravel', 'flutter', 'react native', 'tensorflow', 'pytorch'],
    tools: ['git', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'jenkins', 'jira', 'figma', 'postman', 'webpack', 'babel', 'redux', 'mongodb', 'postgresql', 'mysql', 'firebase'],
    concepts: ['agile', 'scrum', 'rest api', 'graphql', 'ci/cd', 'tdd', 'oop', 'dsa', 'system design', 'microservices', 'cloud computing', 'responsive design']
};

/**
 * Normalizes skill names for consistent matching and display
 * @param {string} skill - Raw skill name
 * @returns {string} - Normalized skill name
 */
function normalizeSkill(skill) {
    const lower = skill.toLowerCase().trim();
    const map = {
        'js': 'JavaScript',
        'ts': 'TypeScript',
        'react': 'React.js',
        'reactjs': 'React.js',
        'node': 'Node.js',
        'nodejs': 'Node.js',
        'express': 'Express.js',
        'expressjs': 'Express.js',
        'next': 'Next.js',
        'nextjs': 'Next.js',
        'vue': 'Vue.js',
        'angular': 'Angular',
        'py': 'Python',
        'cpp': 'C++',
        'cplusplus': 'C++',
        'c#': 'C#',
        'csharp': 'C#',
        'aws': 'AWS',
        'gcp': 'Google Cloud Platform',
        'azure': 'Azure',
        'ml': 'Machine Learning',
        'ai': 'Artificial Intelligence',
        'db': 'Database Management',
        'git': 'Git',
        'github': 'GitHub',
        'rest': 'REST APIs',
        'api': 'API Development'
    };
    return map[lower] || skill.charAt(0).toUpperCase() + skill.slice(1);
}

/**
 * Matches user skills against extracted keywords
 * @param {string[]} userSkills - List of user skills
 * @param {Object} keywords - Extracted keywords from JD or Role
 * @returns {Object} - Match result { matched: [], additional: [] }
 */
function matchSkills(userSkills, keywords) {
    const allKeywords = new Set([
        ...keywords.primary.map(k => k.toLowerCase()),
        ...keywords.secondary.map(k => k.toLowerCase())
    ]);

    const matched = [];
    const additional = [];

    userSkills.forEach(skill => {
        if (allKeywords.has(skill.toLowerCase())) {
            matched.push(normalizeSkill(skill));
        } else {
            additional.push(normalizeSkill(skill));
        }
    });

    return { matched, additional };
}

/**
 * Prioritizes skills based on match status and importance
 * @param {Object} matchResult - Result from matchSkills
 * @param {Object} keywords - Extracted keywords
 * @param {number} limit - Max skills to return
 * @returns {string[]} - Prioritized list of skills
 */
function prioritizeSkills(matchResult, keywords, limit = 15) {
    // 1. Matched Primary Keywords
    // 2. Matched Secondary Keywords
    // 3. Unmatched User Skills
    // 4. Missing Primary Keywords (optional, if we want to suggest adding them)

    const priorityList = [
        ...matchResult.matched,
        ...matchResult.additional
    ];

    // Remove duplicates
    const uniqueSkills = [...new Set(priorityList)];

    return uniqueSkills.slice(0, limit);
}

/**
 * Categorizes a list of skills into subsections
 * @param {string[]} skills - List of normalized skills
 * @returns {Object[]} - List of subsections { category: 'Languages', skills: [] }
 */
function categorizeSkills(skills) {
    const categories = {
        Languages: [],
        Frameworks: [],
        Tools: [],
        Concepts: [],
        Other: []
    };

    skills.forEach(skill => {
        const lower = skill.toLowerCase();
        if (SKILL_CATEGORIES.languages.includes(lower)) categories.Languages.push(skill);
        else if (SKILL_CATEGORIES.frameworks.includes(lower)) categories.Frameworks.push(skill);
        else if (SKILL_CATEGORIES.tools.includes(lower)) categories.Tools.push(skill);
        else if (SKILL_CATEGORIES.concepts.includes(lower)) categories.Concepts.push(skill);
        else categories.Other.push(skill);
    });

    // Convert to array format and filter empty categories
    return Object.entries(categories)
        .filter(([_, items]) => items.length > 0)
        .map(([category, items]) => ({
            category,
            skills: items
        }));
}

/**
 * Formats skills into a resume section object
 * @param {string[]} prioritizedSkills - List of prioritized skills
 * @param {Object} keywords - Keywords object (unused in simple format but kept for compatibility)
 * @returns {Object} - Section object
 */
function formatSkillsSection(prioritizedSkills, keywords) {
    const subsections = categorizeSkills(prioritizedSkills);

    return {
        type: 'skills',
        title: 'Technical Skills',
        subsections, // Use categorized subsections
        allSkills: prioritizedSkills // Fallback
    };
}

module.exports = {
    matchSkills,
    prioritizeSkills,
    formatSkillsSection,
    normalizeSkill
};
