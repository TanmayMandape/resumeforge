function determineSectionsToInclude(input, level) {
    const sections = ['summary', 'skills', 'education'];
    if (input.projects && input.projects.length) sections.push('projects');
    if (input.experience && input.experience.length) sections.push('experience');
    return sections;
}

function applySectionPrioritization(context) {
    return context; // Simplified for now
}

module.exports = { determineSectionsToInclude, applySectionPrioritization };
