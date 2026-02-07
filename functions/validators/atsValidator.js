/**
 * ATS Validator Module
 * Validates resume content against ATS compliance rules
 * Returns score and issues
 */

const atsRules = require('../data/atsRules.json');
const actionVerbs = require('../data/actionVerbs.json');

// Flatten all action verbs into a single array for checking
const allActionVerbs = [
    ...actionVerbs.technical.development,
    ...actionVerbs.technical.optimization,
    ...actionVerbs.analytical,
    ...actionVerbs.leadership,
    ...actionVerbs.collaboration
].map(v => v.toLowerCase());

/**
 * Validates resume context against ATS rules
 * @param {Object} resumeContext - The resume context object
 * @returns {Object} - { score: number, passed: boolean, issues: string[] }
 */
function validateATS(resumeContext) {
    const issues = [];
    let score = 0;

    const sections = resumeContext.sections || [];
    const keywords = resumeContext.keywords || { primary: [], secondary: [] };

    // Collect all bullets from all sections
    const allBullets = [];
    sections.forEach(section => {
        if (section.items) {
            section.items.forEach(item => {
                if (item.bullets) {
                    allBullets.push(...item.bullets);
                }
            });
        }
    });

    // 1. Check for action verb starts (15 points)
    const actionVerbScore = checkActionVerbStarts(allBullets, issues);
    score += actionVerbScore;

    // 2. Check for banned phrases (20 points)
    const bannedPhraseScore = checkBannedPhrases(allBullets, issues);
    score += bannedPhraseScore;

    // 3. Check bullet length (15 points)
    const bulletLengthScore = checkBulletLength(allBullets, issues);
    score += bulletLengthScore;

    // 4. Check for metrics (15 points)
    const metricsScore = checkMetrics(allBullets, issues);
    score += metricsScore;

    // 5. Check keyword match (20 points)
    const keywordScore = checkKeywordMatch(resumeContext, keywords, issues);
    score += keywordScore;

    // 6. Check for special characters (10 points)
    const specialCharScore = checkSpecialCharacters(allBullets, issues);
    score += specialCharScore;

    // 7. Check proper structure (5 points)
    const structureScore = checkStructure(sections, issues);
    score += structureScore;

    // Ensure score is between 0 and 100
    score = Math.min(100, Math.max(0, Math.round(score)));

    return {
        score,
        passed: score >= atsRules.scoring.passingScore,
        issues
    };
}

/**
 * Check if bullets start with action verbs
 * @param {string[]} bullets - Array of bullet points
 * @param {string[]} issues - Array to push issues to
 * @returns {number} - Score contribution
 */
function checkActionVerbStarts(bullets, issues) {
    if (bullets.length === 0) return atsRules.scoring.actionVerbStart;

    let verbStartCount = 0;

    bullets.forEach((bullet, index) => {
        const firstWord = bullet.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '');
        if (firstWord && allActionVerbs.includes(firstWord)) {
            verbStartCount++;
        } else if (firstWord) {
            issues.push(`Bullet ${index + 1} should start with an action verb (found: "${firstWord}")`);
        }
    });

    const percentage = verbStartCount / bullets.length;
    return Math.round(atsRules.scoring.actionVerbStart * percentage);
}

/**
 * Check for banned phrases in bullets
 * @param {string[]} bullets - Array of bullet points
 * @param {string[]} issues - Array to push issues to
 * @returns {number} - Score contribution
 */
function checkBannedPhrases(bullets, issues) {
    const bannedFound = [];

    bullets.forEach(bullet => {
        const lowerBullet = bullet.toLowerCase();
        atsRules.bannedPhrases.forEach(phrase => {
            if (lowerBullet.includes(phrase.toLowerCase())) {
                if (!bannedFound.includes(phrase)) {
                    bannedFound.push(phrase);
                    issues.push(`Avoid banned phrase: "${phrase}"`);
                }
            }
        });
    });

    if (bannedFound.length === 0) {
        return atsRules.scoring.noBannedPhrases;
    }

    // Deduct points based on number of banned phrases found
    const deduction = Math.min(bannedFound.length * 5, atsRules.scoring.noBannedPhrases);
    return atsRules.scoring.noBannedPhrases - deduction;
}

/**
 * Check bullet length compliance
 * @param {string[]} bullets - Array of bullet points
 * @param {string[]} issues - Array to push issues to
 * @returns {number} - Score contribution
 */
function checkBulletLength(bullets, issues) {
    if (bullets.length === 0) return atsRules.scoring.properBulletLength;

    let validCount = 0;
    const { minLength, maxLength } = atsRules.bulletRules;

    bullets.forEach((bullet, index) => {
        const length = bullet.trim().length;
        if (length >= minLength && length <= maxLength) {
            validCount++;
        } else if (length < minLength) {
            issues.push(`Bullet ${index + 1} is too short (${length} chars, min: ${minLength})`);
        } else {
            issues.push(`Bullet ${index + 1} is too long (${length} chars, max: ${maxLength})`);
        }
    });

    const percentage = validCount / bullets.length;
    return Math.round(atsRules.scoring.properBulletLength * percentage);
}

/**
 * Check for metrics/quantifiable achievements
 * @param {string[]} bullets - Array of bullet points
 * @param {string[]} issues - Array to push issues to
 * @returns {number} - Score contribution
 */
function checkMetrics(bullets, issues) {
    if (bullets.length === 0) return atsRules.scoring.hasMetrics * 0.5;

    let metricsCount = 0;
    const metricsPatterns = atsRules.metricsPatterns.map(p => new RegExp(p, 'i'));

    bullets.forEach(bullet => {
        const hasMetric = metricsPatterns.some(pattern => pattern.test(bullet));
        if (hasMetric) {
            metricsCount++;
        }
    });

    // We want at least 30% of bullets to have metrics
    const percentage = metricsCount / bullets.length;

    if (percentage < 0.3) {
        issues.push('Consider adding more quantifiable achievements (numbers, percentages, metrics)');
    }

    // Give partial credit even without metrics, full credit if 30%+ have metrics
    const minScore = atsRules.scoring.hasMetrics * 0.3;
    return minScore + Math.round((atsRules.scoring.hasMetrics - minScore) * Math.min(1, percentage / 0.3));
}

/**
 * Check keyword match in resume
 * @param {Object} resumeContext - Resume context
 * @param {Object} keywords - Keywords object
 * @param {string[]} issues - Array to push issues to
 * @returns {number} - Score contribution
 */
function checkKeywordMatch(resumeContext, keywords, issues) {
    // Get all text from resume
    const allText = extractAllText(resumeContext).toLowerCase();

    // Check primary keywords
    const primaryMatches = keywords.primary.filter(kw =>
        allText.includes(kw.toLowerCase())
    );

    // Check secondary keywords
    const secondaryMatches = keywords.secondary.filter(kw =>
        allText.includes(kw.toLowerCase())
    );

    const primaryTotal = keywords.primary.length || 1;
    const secondaryTotal = keywords.secondary.length || 1;

    const primaryPercentage = primaryMatches.length / primaryTotal;
    const secondaryPercentage = secondaryMatches.length / secondaryTotal;

    // Primary keywords are worth 70%, secondary 30%
    const overallPercentage = (primaryPercentage * 0.7) + (secondaryPercentage * 0.3);

    if (primaryPercentage < 0.5) {
        const missingPrimary = keywords.primary.filter(kw =>
            !allText.includes(kw.toLowerCase())
        ).slice(0, 3);
        if (missingPrimary.length > 0) {
            issues.push(`Consider adding key skills: ${missingPrimary.join(', ')}`);
        }
    }

    // Add info about keyword match
    if (keywords.primary.length > 0) {
        issues.push(`Keyword match: ${primaryMatches.length}/${primaryTotal} primary keywords found`);
    }

    return Math.round(atsRules.scoring.keywordMatch * overallPercentage);
}

/**
 * Check for special/banned characters
 * @param {string[]} bullets - Array of bullet points
 * @param {string[]} issues - Array to push issues to
 * @returns {number} - Score contribution
 */
function checkSpecialCharacters(bullets, issues) {
    const bannedChars = atsRules.formatRules.bannedCharacters;
    let foundBanned = false;

    bullets.forEach(bullet => {
        bannedChars.forEach(char => {
            if (bullet.includes(char)) {
                foundBanned = true;
            }
        });
    });

    if (foundBanned) {
        issues.push('Avoid special characters (★, ●, ♦, etc.) - they may not parse correctly in ATS');
        return 0;
    }

    return atsRules.scoring.noSpecialChars;
}

/**
 * Check proper section structure
 * @param {Object[]} sections - Array of sections
 * @param {string[]} issues - Array to push issues to
 * @returns {number} - Score contribution
 */
function checkStructure(sections, issues) {
    const sectionTypes = sections.map(s => s.type);
    const requiredSections = atsRules.sectionRules.requiredSections;

    let score = atsRules.scoring.properStructure;

    requiredSections.forEach(required => {
        if (!sectionTypes.includes(required)) {
            issues.push(`Missing recommended section: ${required}`);
            score -= 1;
        }
    });

    return Math.max(0, score);
}

/**
 * Extract all text content from resume context
 * @param {Object} resumeContext - Resume context object
 * @returns {string} - Concatenated text
 */
function extractAllText(resumeContext) {
    let text = '';

    // Add metadata
    if (resumeContext.metadata) {
        text += ` ${resumeContext.metadata.targetRole || ''}`;
    }

    // Add all section content
    if (resumeContext.sections) {
        resumeContext.sections.forEach(section => {
            if (section.items) {
                section.items.forEach(item => {
                    // Add item text fields
                    Object.values(item).forEach(value => {
                        if (typeof value === 'string') {
                            text += ` ${value}`;
                        } else if (Array.isArray(value)) {
                            text += ` ${value.join(' ')}`;
                        }
                    });
                });
            }
        });
    }

    return text;
}

module.exports = {
    validateATS,
    checkActionVerbStarts,
    checkBannedPhrases,
    checkBulletLength,
    checkMetrics,
    checkKeywordMatch,
    checkSpecialCharacters,
    checkStructure
};
