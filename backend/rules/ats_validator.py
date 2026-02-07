import json
import os
import re
from typing import List, Dict, Any
from ..generators.bullets import ALL_VERBS

# Load ATS rules
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data')
with open(os.path.join(DATA_DIR, 'ats_rules.json'), 'r', encoding='utf-8') as f:
    ATS_RULES = json.load(f)

# Flatten verbs (already done in bullets.py but useful here)
# Utilizing ALL_VERBS from bullets to avoid re-reading file or duplicating logic
LOWER_VERBS = set(v.lower() for v in ALL_VERBS)

def extract_all_text(resume_context: Dict[str, Any]) -> str:
    """Extracts all text content from resume context."""
    text = ""
    # Add metadata
    if 'metadata' in resume_context:
        text += f" {resume_context['metadata'].get('targetRole', '')}"
        
    # Add section content
    if 'sections' in resume_context:
        for section in resume_context['sections']:
            if 'items' in section and section['items']:
                for item in section['items']:
                    for value in item.values():
                        if isinstance(value, str):
                            text += f" {value}"
                        elif isinstance(value, list):
                            text += f" {' '.join(str(v) for v in value)}"
    return text

def check_action_verb_starts(bullets: List[str], issues: List[str]) -> int:
    if not bullets:
        return ATS_RULES['scoring']['actionVerbStart']
        
    verb_start_count = 0
    for i, bullet in enumerate(bullets):
        first_word = bullet.strip().split(' ')[0].lower()
        first_word = re.sub(r'[^a-z]', '', first_word) # clean punctuation
        
        if first_word and first_word in LOWER_VERBS:
            verb_start_count += 1
        elif first_word:
            issues.append(f'Bullet {i + 1} should start with an action verb (found: "{first_word}")')
            
    percentage = verb_start_count / len(bullets)
    return round(ATS_RULES['scoring']['actionVerbStart'] * percentage)

def check_banned_phrases(bullets: List[str], issues: List[str]) -> int:
    banned_found = []
    for bullet in bullets:
        lower_bullet = bullet.lower()
        for phrase in ATS_RULES['bannedPhrases']:
            if phrase.lower() in lower_bullet:
                 if phrase not in banned_found:
                     banned_found.append(phrase)
                     issues.append(f'Avoid banned phrase: "{phrase}"')
                     
    if not banned_found:
        return ATS_RULES['scoring']['noBannedPhrases']
        
    deduction = min(len(banned_found) * 5, ATS_RULES['scoring']['noBannedPhrases'])
    return ATS_RULES['scoring']['noBannedPhrases'] - deduction

def check_bullet_length(bullets: List[str], issues: List[str]) -> int:
    if not bullets:
        return ATS_RULES['scoring']['properBulletLength']
        
    valid_count = 0
    min_len = ATS_RULES['bulletRules']['minLength']
    max_len = ATS_RULES['bulletRules']['maxLength']
    
    for i, bullet in enumerate(bullets):
        length = len(bullet.strip())
        if min_len <= length <= max_len:
            valid_count += 1
        elif length < min_len:
            issues.append(f'Bullet {i + 1} is too short ({length} chars, min: {min_len})')
        else:
            issues.append(f'Bullet {i + 1} is too long ({length} chars, max: {max_len})')
            
    percentage = valid_count / len(bullets)
    return round(ATS_RULES['scoring']['properBulletLength'] * percentage)

def check_metrics(bullets: List[str], issues: List[str]) -> int:
    if not bullets:
        return int(ATS_RULES['scoring']['hasMetrics'] * 0.5)
        
    metrics_count = 0
    patterns = [re.compile(p, re.IGNORECASE) for p in ATS_RULES['metricsPatterns']]
    
    for bullet in bullets:
        has_metric = any(p.search(bullet) for p in patterns)
        if has_metric:
            metrics_count += 1
            
    percentage = metrics_count / len(bullets)
    
    if percentage < 0.3:
        issues.append('Consider adding more quantifiable achievements (numbers, percentages, metrics)')
        
    min_score = ATS_RULES['scoring']['hasMetrics'] * 0.3
    # Cap at 1.0 logic from JS: minScore + (Total - Min) * min(1, perc / 0.3)
    score_range = ATS_RULES['scoring']['hasMetrics'] - min_score
    raw_score = min_score + (score_range * min(1.0, percentage / 0.3))
    
    return round(raw_score)

def check_keyword_match(resume_context: Dict[str, Any], keywords: Any, issues: List[str]) -> int:
    # keywords is dict or pydantic model via dict conversion? It's {primary: [], secondary: []}
    all_text = extract_all_text(resume_context).lower()
    
    primary = keywords['primary']
    secondary = keywords['secondary']
    
    primary_matches = [k for k in primary if k.lower() in all_text]
    secondary_matches = [k for k in secondary if k.lower() in all_text]
    
    primary_total = len(primary) or 1
    secondary_total = len(secondary) or 1
    
    primary_perc = len(primary_matches) / primary_total
    secondary_perc = len(secondary_matches) / secondary_total
    
    overall_perc = (primary_perc * 0.7) + (secondary_perc * 0.3)
    
    if primary_perc < 0.5:
        missing = [k for k in primary if k.lower() not in all_text][:3]
        if missing:
            issues.append(f"Consider adding key skills: {', '.join(missing)}")
            
    if primary:
        issues.append(f"Keyword match: {len(primary_matches)}/{primary_total} primary keywords found")
        
    return round(ATS_RULES['scoring']['keywordMatch'] * overall_perc)

def check_special_characters(bullets: List[str], issues: List[str]) -> int:
    banned_chars = ATS_RULES['formatRules']['bannedCharacters']
    found_banned = False
    
    for bullet in bullets:
        if any(char in bullet for char in banned_chars):
            found_banned = True
            break
            
    if found_banned:
        issues.append('Avoid special characters (★, ●, ♦, etc.) - they may not parse correctly in ATS')
        return 0
        
    return ATS_RULES['scoring']['noSpecialChars']

def check_structure(sections: List[Dict[str, Any]], issues: List[str]) -> int:
    section_types = [s['type'] for s in sections]
    required = ATS_RULES['sectionRules']['requiredSections']
    score = ATS_RULES['scoring']['properStructure']
    
    for req in required:
        if req not in section_types:
            issues.append(f"Missing recommended section: {req}")
            score -= 1
            
    return max(0, score)

def validate_ats(resume_context: Dict[str, Any]) -> Dict[str, Any]:
    issues = []
    score = 0
    
    sections = resume_context.get('sections', [])
    keywords = resume_context.get('keywords', {'primary': [], 'secondary': []})
    
    # Collect all bullets
    all_bullets = []
    for section in sections:
        items = section.get('items', []) or []
        for item in items:
            if 'bullets' in item and item['bullets']:
                all_bullets.extend(item['bullets'])
                
    # 1. Action Verb
    score += check_action_verb_starts(all_bullets, issues)
    
    # 2. Banned Phrases
    score += check_banned_phrases(all_bullets, issues)
    
    # 3. Bullet Length
    score += check_bullet_length(all_bullets, issues)
    
    # 4. Metrics
    score += check_metrics(all_bullets, issues)
    
    # 5. Keywords
    score += check_keyword_match(resume_context, keywords, issues)
    
    # 6. Special Chars
    score += check_special_characters(all_bullets, issues)
    
    # 7. Structure
    score += check_structure(sections, issues)
    
    score = min(100, max(0, round(score)))
    
    return {
        'score': score,
        'passed': score >= ATS_RULES['scoring']['passingScore'],
        'issues': issues
    }
