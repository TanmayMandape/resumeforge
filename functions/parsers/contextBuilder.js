const roleMappings = require('../data/roleMappings.json');

function findRoleCategory(role) {
    const r = role.toLowerCase();
    if (r.includes('frontend')) return { key: 'frontend-developer', category: 'Frontend Engineering' };
    if (r.includes('backend')) return { key: 'backend-developer', category: 'Backend Engineering' };
    return { key: 'software-engineer', category: 'Software Engineering' };
}

function getRoleMapping(key) {
    return roleMappings[key] || roleMappings['software-engineer'];
}

module.exports = { findRoleCategory, getRoleMapping };
