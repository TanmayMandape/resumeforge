import re
import json
import os
from typing import List, Dict, Set, Any
from ..utils.helpers import tokenize, remove_stopwords

# Load role mappings
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data')
with open(os.path.join(DATA_DIR, 'role_mappings.json'), 'r') as f:
    ROLE_MAPPINGS = json.load(f)

REQUIREMENT_PATTERNS = [
    {'pattern': r'must have', 'weight': 3},
    {'pattern': r'required', 'weight': 3},
    {'pattern': r'experience with', 'weight': 2},
    {'pattern': r'proficiency in', 'weight': 2},
    {'pattern': r'expertise in', 'weight': 2},
    {'pattern': r'strong (knowledge|understanding|skills) (in|of|with)', 'weight': 2},
    {'pattern': r'minimum \d+ years', 'weight': 2},
    {'pattern': r'at least \d+ years', 'weight': 2},
    {'pattern': r'hands-on experience', 'weight': 2},
    {'pattern': r'working knowledge', 'weight': 1.5},
    {'pattern': r'familiar with', 'weight': 1},
    {'pattern': r'nice to have', 'weight': 0.5},
    {'pattern': r'preferred', 'weight': 0.5},
    {'pattern': r'bonus', 'weight': 0.5},
    {'pattern': r'plus', 'weight': 0.5}
]

TECH_PATTERNS = [
    # Programming languages
    r'\b(javascript|typescript|python|java|c\+\+|c#|ruby|go|golang|rust|php|swift|kotlin|scala)\b',
    # Frameworks
    r'\b(react|angular|vue\.?js|next\.?js|node\.?js|express\.?js|django|flask|spring|rails|laravel)\b',
    # Databases
    r'\b(sql|mysql|postgresql|mongodb|redis|elasticsearch|dynamodb|firebase|oracle)\b',
    # Cloud/DevOps
    r'\b(aws|azure|gcp|docker|kubernetes|jenkins|ci\/cd|terraform|ansible)\b',
    # Tools
    r'\b(git|github|gitlab|jira|figma|sketch|postman|webpack|babel|npm|yarn)\b',
    # Concepts
    r'\b(rest\s?api|graphql|microservices|agile|scrum|tdd|oop|mvc|solid)\b'
]

def extract_from_role_mapping(role_mapping: Dict[str, Any]) -> Dict[str, Any]:
    """Extracts keywords from role mapping when no JD is provided."""
    return {
        'primary': role_mapping.get('primarySkills', []),
        'secondary': role_mapping.get('secondarySkills', []),
        'source': 'roleMapping'
    }

def extract_skills(tokens: List[str], full_text: str, role_skills: Set[str]) -> Dict[str, float]:
    """Extracts skills from tokens and text."""
    skills = {}
    lower_text = full_text.lower()

    # Check for known role skills
    for skill in role_skills:
        if skill in lower_text:
            skills[skill] = skills.get(skill, 0) + 2

    # Check tech patterns
    for pattern in TECH_PATTERNS:
        matches = re.findall(pattern, full_text, re.IGNORECASE)
        for match in matches:
            # re.findall returns tuple if groups are present, need to flatten
            if isinstance(match, tuple):
                match = match[0]
            
            normalized = match.lower().strip()
            skills[normalized] = skills.get(normalized, 0) + 1

    # Count repeated tokens
    token_counts = {}
    for token in tokens:
        # Should filter stopwords before this call? Yes, tokens passed are raw? 
        # Helper tokenize returns filtered? No, helper tokenize just splits.
        # But we import remove_stopwords.
        pass # Logic handled in parse_job_description

    # We need to filter stopwords here if not filtered yet.
    # But wait, original JS `parseJobDescription` calls `removeStopwords` then passes to `extractSkills`.
    # So `tokens` input here are already filtered.
    for token in tokens:
         if len(token) >= 3:
             token_counts[token] = token_counts.get(token, 0) + 1

    for token, count in token_counts.items():
        if count >= 2:
            skills[token] = skills.get(token, 0) + count * 0.5
            
    return skills

def apply_requirement_weights(text: str, skills: Dict[str, float]) -> Dict[str, float]:
    """Applies requirement phrase weights."""
    weighted = skills.copy()
    lower_text = text.lower()
    
    # Split sentences (rough approximation)
    sentences = re.split(r'[.!?]+', text)
    
    for sentence in sentences:
        lower_sentence = sentence.lower()
        for item in REQUIREMENT_PATTERNS:
            if re.search(item['pattern'], sentence, re.IGNORECASE):
                # Boost skills in this sentence
                for skill in weighted.keys():
                    if skill.lower() in lower_sentence:
                        weighted[skill] += item['weight']
                        
    return weighted

def parse_job_description(job_description: str, role_mapping: Dict[str, Any]) -> Dict[str, Any]:
    """Parses job description and extracts keywords."""
    if not job_description or len(job_description.strip()) < 50:
        return extract_from_role_mapping(role_mapping)
        
    tokens = tokenize(job_description)
    filtered_tokens = remove_stopwords(tokens)
    
    role_skills = set()
    for s in role_mapping.get('primarySkills', []):
        role_skills.add(s.lower())
    for s in role_mapping.get('secondarySkills', []):
        role_skills.add(s.lower())
        
    extracted = extract_skills(filtered_tokens, job_description, role_skills)
    weighted = apply_requirement_weights(job_description, extracted)
    
    # Sort by weight
    sorted_skills = sorted(weighted.keys(), key=lambda k: weighted[k], reverse=True)
    
    # Split primary/secondary
    split_index = int(len(sorted_skills) * 0.6) + 1 # ceil approximation
    
    primary = sorted_skills[:max(5, split_index)]
    secondary = sorted_skills[split_index:]
    
    # Supplement if not enough
    if len(primary) < 3:
        existing = set(p.lower() for p in primary)
        for s in role_mapping.get('primarySkills', []):
            if s.lower() not in existing:
                primary.append(s)
                if len(primary) >= 5:
                    break
                    
    if len(secondary) < 2:
        existing = set(s.lower() for s in secondary)
        for s in role_mapping.get('secondarySkills', []):
            if s.lower() not in existing:
                secondary.append(s)
                if len(secondary) >= 4:
                    break

    # Deduplicate
    return {
        'primary': list(dict.fromkeys(primary)), # dict.fromkeys preserves order
        'secondary': list(dict.fromkeys(secondary)),
        'source': 'jobDescription'
    }

def get_role_mapping(role_key: str) -> Dict[str, Any]:
    """Gets role mapping data for a role key."""
    if role_key == 'default' or role_key not in ROLE_MAPPINGS['roles']:
        return ROLE_MAPPINGS['defaultRole']
    return ROLE_MAPPINGS['roles'][role_key]

def find_role_category(target_role: str) -> Dict[str, Any]:
    """Finds role category from role mappings."""
    normalized_role = re.sub(r'[^a-z0-9\s]', '', target_role.lower())
    
    for role_key, role_data in ROLE_MAPPINGS['roles'].items():
        key_normalized = role_key.replace('-', ' ')
        if key_normalized in normalized_role or normalized_role in key_normalized:
            return {'key': role_key, 'category': role_data['category'], 'mapping': role_data}
            
        if 'aliases' in role_data:
            for alias in role_data['aliases']:
                alias_normalized = re.sub(r'[^a-z0-9\s]', '', alias.lower())
                if alias_normalized in normalized_role or normalized_role in alias_normalized:
                   return {'key': role_key, 'category': role_data['category'], 'mapping': role_data}
                   
    default = ROLE_MAPPINGS['defaultRole']
    return {'key': 'default', 'category': default['category'], 'mapping': default}
