function matchSkills(userSkills, keywords) {
    const primarySet = new Set(keywords.primary.map(k => k.toLowerCase()));
    const secondarySet = new Set(keywords.secondary.map(k => k.toLowerCase()));

    const matched = userSkills.filter(s => primarySet.has(s.toLowerCase()) || secondarySet.has(s.toLowerCase()));
    const additional = userSkills.filter(s => !primarySet.has(s.toLowerCase()) && !secondarySet.has(s.toLowerCase()));

    return { matched, additional };
}

function prioritize_skills(match, keywords, limit) {
    return [...match.matched, ...match.additional].slice(0, limit);
}

function formatSkillsSection(skills) {
    return {
        type: 'skills',
        title: 'Technical Skills',
        content: skills.join(', ')
    };
}

module.exports = { matchSkills, prioritize_skills, formatSkillsSection };
