const atsRules = require('../data/atsRules.json');

function validateATS(context) {
    let score = 75;
    const issues = [];

    const hasSkills = context.sections.some(s => s.type === 'skills');
    if (!hasSkills) {
        score -= 20;
        issues.push('Missing Technical Skills section');
    }

    return {
        score: Math.max(0, Math.min(100, score)),
        passed: score >= 70,
        issues: issues
    };
}

module.exports = { validateATS };
