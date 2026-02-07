/**
 * Job Description Parser Module
 * Extracts keywords and requirements from job descriptions
 */

const roleMappings = require('../data/roleMappings.json');

// Common stopwords to filter out
const STOPWORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
    'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need',
    'dare', 'ought', 'used', 'it', 'its', 'this', 'that', 'these', 'those',
    'i', 'you', 'he', 'she', 'we', 'they', 'what', 'which', 'who', 'whom',
    'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few',
    'more', 'most', 'other', 'some', 'such', 'no', 'not', 'only', 'own',
    'same', 'so', 'than', 'too', 'very', 'just', 'about', 'after', 'before',
    'between', 'into', 'through', 'during', 'above', 'below', 'up', 'down',
    'out', 'off', 'over', 'under', 'again', 'further', 'then', 'once',
    'here', 'there', 'any', 'etc', 'also', 'our', 'your', 'their',
    'looking', 'seeking', 'hiring', 'join', 'team', 'company', 'role',
    'position', 'opportunity', 'work', 'working', 'job', 'candidate',
    'ideal', 'required', 'requirements', 'qualifications', 'skills',
    'experience', 'years', 'year', 'ability', 'able', 'strong', 'good',
    'excellent', 'proficient', 'familiar', 'knowledge', 'understanding'
]);

// Requirement indicator phrases with weights
const REQUIREMENT_PATTERNS = [
    { pattern: /must have/gi, weight: 3 },
    { pattern: /required/gi, weight: 3 },
    { pattern: /experience with/gi, weight: 2 },
    { pattern: /proficiency in/gi, weight: 2 },
    { pattern: /expertise in/gi, weight: 2 },
    { pattern: /strong (knowledge|understanding|skills) (in|of|with)/gi, weight: 2 },
    { pattern: /minimum \d+ years/gi, weight: 2 },
    { pattern: /at least \d+ years/gi, weight: 2 },
    { pattern: /hands-on experience/gi, weight: 2 },
    { pattern: /working knowledge/gi, weight: 1.5 },
    { pattern: /familiar with/gi, weight: 1 },
    { pattern: /nice to have/gi, weight: 0.5 },
    { pattern: /preferred/gi, weight: 0.5 },
    { pattern: /bonus/gi, weight: 0.5 },
    { pattern: /plus/gi, weight: 0.5 }
];

/**
 * Parses job description and extracts keywords
 * @param {string} jobDescription - The job description text
 * @param {Object} roleMapping - The role mapping object with primary/secondary skills
 * @returns {Object} - { primary: string[], secondary: string[], source: string }
 */
function parseJobDescription(jobDescription, roleMapping) {
    // If no job description, fall back to role mappings
    if (!jobDescription || jobDescription.trim().length < 50) {
        return extractFromRoleMapping(roleMapping);
    }

    // Tokenize and extract
    const tokens = tokenize(jobDescription);
    const filteredTokens = removeStopwords(tokens);

    // Get skills from role mapping to match against
    const roleSkills = new Set([
        ...(roleMapping.primarySkills || []).map(s => s.toLowerCase()),
        ...(roleMapping.secondarySkills || []).map(s => s.toLowerCase())
    ]);

    // Extract technical terms and skills
    const extractedSkills = extractSkills(filteredTokens, jobDescription, roleSkills);

    // Detect requirement phrases and boost keyword weights
    const weightedSkills = applyRequirementWeights(jobDescription, extractedSkills);

    // Sort by weight and categorize
    const sortedSkills = Object.entries(weightedSkills)
        .sort((a, b) => b[1] - a[1])
        .map(([skill]) => skill);

    // Split into primary (top 60%) and secondary (rest)
    const splitIndex = Math.ceil(sortedSkills.length * 0.6);
    const primary = sortedSkills.slice(0, Math.max(5, splitIndex));
    const secondary = sortedSkills.slice(splitIndex);

    // If we didn't extract enough, supplement from role mapping
    if (primary.length < 3) {
        const supplementPrimary = (roleMapping.primarySkills || [])
            .filter(s => !primary.map(p => p.toLowerCase()).includes(s.toLowerCase()))
            .slice(0, 5 - primary.length);
        primary.push(...supplementPrimary);
    }

    if (secondary.length < 2) {
        const supplementSecondary = (roleMapping.secondarySkills || [])
            .filter(s => !secondary.map(p => p.toLowerCase()).includes(s.toLowerCase()))
            .slice(0, 4 - secondary.length);
        secondary.push(...supplementSecondary);
    }

    return {
        primary: [...new Set(primary)],
        secondary: [...new Set(secondary)],
        source: 'jobDescription'
    };
}

/**
 * Tokenizes text into words
 * @param {string} text - Input text
 * @returns {string[]} - Array of tokens
 */
function tokenize(text) {
    // Split on whitespace and punctuation, keeping compound words
    return text
        .toLowerCase()
        .replace(/[^\w\s\-\.#\+]/g, ' ')
        .split(/\s+/)
        .filter(token => token.length > 1);
}

/**
 * Removes stopwords from token array
 * @param {string[]} tokens - Array of tokens
 * @returns {string[]} - Filtered tokens
 */
function removeStopwords(tokens) {
    return tokens.filter(token => !STOPWORDS.has(token.toLowerCase()));
}

/**
 * Extracts skills from tokens and text
 * @param {string[]} tokens - Filtered tokens
 * @param {string} fullText - Full job description
 * @param {Set} roleSkills - Known skills from role mapping
 * @returns {Object} - { skill: count }
 */
function extractSkills(tokens, fullText, roleSkills) {
    const skills = {};
    const lowerText = fullText.toLowerCase();

    // Check for known role skills in the text
    roleSkills.forEach(skill => {
        if (lowerText.includes(skill)) {
            skills[skill] = (skills[skill] || 0) + 2;
        }
    });

    // Common tech skills patterns
    const techPatterns = [
        // Programming languages
        /\b(javascript|typescript|python|java|c\+\+|c#|ruby|go|golang|rust|php|swift|kotlin|scala)\b/gi,
        // Frameworks
        /\b(react|angular|vue\.?js|next\.?js|node\.?js|express\.?js|django|flask|spring|rails|laravel)\b/gi,
        // Databases
        /\b(sql|mysql|postgresql|mongodb|redis|elasticsearch|dynamodb|firebase|oracle)\b/gi,
        // Cloud/DevOps
        /\b(aws|azure|gcp|docker|kubernetes|jenkins|ci\/cd|terraform|ansible)\b/gi,
        // Tools
        /\b(git|github|gitlab|jira|figma|sketch|postman|webpack|babel|npm|yarn)\b/gi,
        // Concepts
        /\b(rest\s?api|graphql|microservices|agile|scrum|tdd|oop|mvc|solid)\b/gi
    ];

    techPatterns.forEach(pattern => {
        const matches = fullText.match(pattern) || [];
        matches.forEach(match => {
            const normalized = match.toLowerCase().trim();
            skills[normalized] = (skills[normalized] || 0) + 1;
        });
    });

    // Count repeated tokens (likely important)
    const tokenCounts = {};
    tokens.forEach(token => {
        if (token.length >= 3 && !STOPWORDS.has(token)) {
            tokenCounts[token] = (tokenCounts[token] || 0) + 1;
        }
    });

    // Add tokens that appear multiple times
    Object.entries(tokenCounts).forEach(([token, count]) => {
        if (count >= 2) {
            skills[token] = (skills[token] || 0) + count * 0.5;
        }
    });

    return skills;
}

/**
 * Applies requirement phrase weights to extracted skills
 * @param {string} text - Full job description
 * @param {Object} skills - Extracted skills with counts
 * @returns {Object} - Skills with adjusted weights
 */
function applyRequirementWeights(text, skills) {
    const lowerText = text.toLowerCase();
    const weighted = { ...skills };

    // Find sentences containing requirement phrases
    const sentences = text.split(/[.!?]+/);

    sentences.forEach(sentence => {
        const lowerSentence = sentence.toLowerCase();

        REQUIREMENT_PATTERNS.forEach(({ pattern, weight }) => {
            if (pattern.test(sentence)) {
                // Boost skills mentioned in this sentence
                Object.keys(weighted).forEach(skill => {
                    if (lowerSentence.includes(skill.toLowerCase())) {
                        weighted[skill] = (weighted[skill] || 0) + weight;
                    }
                });
            }
        });
    });

    return weighted;
}

/**
 * Extracts keywords from role mapping when no JD is provided
 * @param {Object} roleMapping - Role mapping object
 * @returns {Object} - { primary: string[], secondary: string[], source: string }
 */
function extractFromRoleMapping(roleMapping) {
    return {
        primary: roleMapping.primarySkills || [],
        secondary: roleMapping.secondarySkills || [],
        source: 'roleMapping'
    };
}

module.exports = {
    parseJobDescription,
    tokenize,
    removeStopwords,
    extractSkills,
    applyRequirementWeights,
    extractFromRoleMapping,
    STOPWORDS,
    REQUIREMENT_PATTERNS
};
