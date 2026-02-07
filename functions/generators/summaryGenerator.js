function generateSummary(role, level, skills) {
    const s = skills.slice(0, 3).join(', ');
    return `Experienced ${role} specializing in ${s}. Strong track record of delivering high-quality solutions.`;
}

module.exports = { generateSummary };
