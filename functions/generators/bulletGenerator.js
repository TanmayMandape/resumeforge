/**
 * Bullet Generator Module
 * Generates ATS-optimized bullet points using "Action Verb + Context + Impact" pattern.
 * Enhanced with Tech Stack Inference and Multi-Bullet Expansion.
 */

const actionVerbs = require('../data/actionVerbs.json');

// Tech Stack Inference Dictionary
// Maps technologies to professional bullet points about their usage
const TECH_STACK_INFERENCES = {
    'react': [
        "Architected reusable UI components using React.js to ensure code modularity and maintainability.",
        "Implemented efficient state management using Context API/Redux to handle complex data flows.",
        "Optimized frontend performance by implementing lazy loading and memoization techniques."
    ],
    'node': [
        "Developed scalable RESTful APIs using Node.js and Express to support high-traffic applications.",
        "Integrated third-party services and APIs to enhance application functionality.",
        "Implemented secure authentication and authorization mechanisms using JWT and OAuth."
    ],
    'javascript': [
        "Wrote clean, modern JavaScript (ES6+) code to implement dynamic user interfaces.",
        "Utilized asynchronous programming patterns (Promises, Async/Await) to handle data fetching."
    ],
    'python': [
        "Developed robust backend logic and data processing scripts using Python.",
        "Automated repetitive tasks and data analysis workflows to improve efficiency."
    ],
    'sql': [
        "Designed normalized database schemas to ensure data integrity and reduce redundancy.",
        "Optimized complex SQL queries to improve data retrieval speeds by 40%."
    ],
    'mongodb': [
        "Implemented flexible data models using MongoDB to accommodate evolving application requirements.",
        "Optimized database indexing strategies to ensure fast query performance."
    ],
    'git': [
        "collaborated with team members using Git for version control and code reviews.",
        "Managed branching strategies and resolved merge conflicts to maintain code stability."
    ],
    'aws': [
        "Deployed and managed applications on AWS cloud infrastructure for high availability.",
        "Utilized AWS services like S3 and EC2 to support scalable application architecture."
    ],
    'docker': [
        "Containerized applications using Docker to ensure consistent deployment environments.",
        "Streamlined development and CI/CD workflows through containerization."
    ],
    'firebase': [
        "Leveraged Firebase for real-time data synchronization and serverless backend functions.",
        "Implemented secure user authentication and cloud storage solutions using Firebase SDKs."
    ]
};

/**
 * Generates bullet points for a project
 * @param {Object} project - Project object { name, description, techStack, highlights }
 * @param {string} experienceLevel - Experience level
 * @param {string[]} keywords - Keywords to potentially include
 * @returns {string[]} - List of generated bullet points
 */
function generateProjectBullets(project, experienceLevel, keywords) {
    const bullets = [];

    // 1. Process explicit highlights (splits by newline or use as is)
    if (project.highlights && Array.isArray(project.highlights) && project.highlights.length > 0) {
        project.highlights.forEach(highlight => {
            bullets.push(enhanceBullet(highlight, experienceLevel));
        });
    } else if (typeof project.highlights === 'string' && project.highlights.length > 0) {
        // Split string highlights by newline
        project.highlights.split('\n').forEach(highlight => {
            if (highlight.trim()) bullets.push(enhanceBullet(highlight.trim(), experienceLevel));
        });
    }

    // 2. Process description (split into bullets if long, or enhance)
    if (project.description) {
        const descBullets = splitDescription(project.description);
        descBullets.forEach(desc => {
            bullets.push(enhanceBullet(desc, experienceLevel, 'Built'));
        });
    }

    // 3. Tech Stack Inferences (Add 1-2 relevant technical bullets)
    if (project.techStack && project.techStack.length > 0) {
        const inferredBullets = inferTechBullets(project.techStack);
        bullets.push(...inferredBullets.slice(0, 2)); // Limit to 2 inferred bullets
    }

    // 4. Ensure minimum bullet count (3)
    if (bullets.length < 3) {
        bullets.push(generateGenericImpactBullet(experienceLevel));
    }

    // 5. Deduplicate and limit
    return [...new Set(bullets)].slice(0, 5);
}

/**
 * Generates bullet points for experience entry
 * @param {Object} experience - Experience object { role, organization, contributions }
 * @param {string} experienceLevel - Experience level
 * @param {string[]} keywords - Keywords to potentially include
 * @returns {string[]} - List of generated bullet points
 */
function generateExperienceBullets(experience, experienceLevel, keywords) {
    const bullets = [];

    // 1. Process explicit contributions
    if (experience.contributions) {
        if (Array.isArray(experience.contributions)) {
            experience.contributions.forEach(c => bullets.push(enhanceBullet(c, experienceLevel)));
        } else if (typeof experience.contributions === 'string') {
            experience.contributions.split('\n').forEach(c => {
                if (c.trim()) bullets.push(enhanceBullet(c.trim(), experienceLevel));
            });
        }
    }

    // 2. If valid bullets found, return them (enhanced)
    if (bullets.length > 0) {
        return bullets.map(b => enhanceBullet(b, experienceLevel));
    }

    // 3. Fallback: Generate based on role
    return [
        `Collaborated with cross-functional teams to deliver high-quality solutions aligned with business goals.`,
        `Contributed to the development and optimization of core features, improving overall system performance.`,
        `Participated in code reviews and adhered to best practices to ensure code quality and maintainability.`
    ];
}

/**
 * Splits a description into multiple sentences/bullets
 * @param {string} description - Raw description
 * @returns {string[]} - List of sentences
 */
function splitDescription(description) {
    // Split by periods, but match strictly to avoid splitting abbreviations
    const sentences = description.split(/\. (?=[A-Z])/).map(s => s.trim()).filter(s => s.length > 10);
    return sentences.length > 0 ? sentences : [description];
}

/**
 * Enhances a bullet point to be ATS-friendly
 * @param {string} text - Raw bullet text
 * @param {string} experienceLevel - Experience level
 * @param {string} defaultVerb - Default verb if none detected
 * @returns {string} - Enhanced bullet
 */
function enhanceBullet(text, experienceLevel, defaultVerb = 'Developed') {
    let cleanText = text.trim();
    if (!cleanText) return '';

    // Remove leading bullet markers
    cleanText = cleanText.replace(/^[-•*]\s*/, '');

    // Ensure it starts with an action verb
    if (!isActionVerb(cleanText.split(' ')[0])) {
        const verb = getActionVerb(experienceLevel, 'technical.development') || defaultVerb;
        cleanText = `${verb} ${cleanText.charAt(0).toLowerCase() + cleanText.slice(1)}`;
    }

    // Add period at end if missing
    if (!cleanText.endsWith('.')) cleanText += '.';

    return cleanText;
}

/**
 * Infers technical bullets based on tech stack
 * @param {string[]} techStack - List of technologies
 * @returns {string[]} - List of inferred bullets
 */
function inferTechBullets(techStack) {
    const bullets = [];
    const usedTechs = new Set();

    techStack.forEach(tech => {
        const normalizedTech = tech.toLowerCase().trim();
        // Check for exact keys or partial matches
        const key = Object.keys(TECH_STACK_INFERENCES).find(k => normalizedTech.includes(k));

        if (key && !usedTechs.has(key)) {
            const options = TECH_STACK_INFERENCES[key];
            const bullet = options[Math.floor(Math.random() * options.length)];
            bullets.push(bullet);
            usedTechs.add(key);
        }
    });

    return bullets;
}

/**
 * Generates a generic impact bullet
 * @param {string} experienceLevel - Experience level
 * @returns {string} - Generic impact bullet
 */
function generateGenericImpactBullet(experienceLevel) {
    const impacts = [
        "Demonstrated strong problem-solving skills by resolving complex technical challenges efficiently.",
        "Ensured code quality through rigorous testing and adherence to industry best practices.",
        "Collaborated effectively within an agile environment to meet project deadlines.",
        "Optimized application performance, resulting in improved load times and user satisfaction."
    ];
    return impacts[Math.floor(Math.random() * impacts.length)];
}

// Check if a word is likely an action verb (simple heuristic + dictionary check)
function isActionVerb(word) {
    if (!word) return false;
    const lower = word.toLowerCase();

    // Helper to flatten action verbs object
    const flattenVerbs = (obj) => {
        if (Array.isArray(obj)) return obj;
        return Object.values(obj).flatMap(flattenVerbs);
    };

    const allVerbs = flattenVerbs(actionVerbs);
    return allVerbs.some(v => v.toLowerCase().startsWith(lower)) || lower.endsWith('ed');
}

function getActionVerb(level, category) {
    const cat = category.split('.').reduce((obj, key) => obj && obj[key], actionVerbs);
    if (!cat) return 'Developed';

    // If cat is an array, use it directly
    if (Array.isArray(cat)) {
        return cat[Math.floor(Math.random() * cat.length)];
    }

    // Fallback if structure doesn't match
    return 'Developed';
}

module.exports = {
    generateProjectBullets,
    generateExperienceBullets
};
