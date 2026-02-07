function generateProjectBullets(proj, level, keywords) {
    if (proj.highlights && proj.highlights.length) return proj.highlights;
    return [`Developed ${proj.name} using ${proj.techStack.join(', ')}.`];
}

function generateExperienceBullets(exp, level, keywords) {
    if (exp.contributions && exp.contributions.length) return exp.contributions;
    return [`Worked as ${exp.role} at ${exp.organization}.`];
}

module.exports = { generateProjectBullets, generateExperienceBullets };
