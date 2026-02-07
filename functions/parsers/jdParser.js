function parseJobDescription(jd, mapping) {
    if (!jd) return mapping.keywords;
    const jdLower = jd.toLowerCase();
    const primary = mapping.keywords.primary.filter(k => jdLower.includes(k.toLowerCase()));
    const secondary = mapping.keywords.secondary.filter(k => jdLower.includes(k.toLowerCase()));
    return {
        primary: primary.length ? primary : mapping.keywords.primary.slice(0, 5),
        secondary: secondary.length ? secondary : mapping.keywords.secondary.slice(0, 5),
        source: primary.length || secondary.length ? 'jobDescription' : 'roleMapping'
    };
}

module.exports = { parseJobDescription };
