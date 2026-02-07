import json
import os
import re

def load_json_data(filename):
    path = os.path.join(os.path.dirname(__file__), '..', 'data', filename)
    with open(path, 'r') as f:
        return json.load(f)

def get_role_mapping(role_key):
    mappings = load_json_data('roleMappings.json')
    return mappings.get(role_key, mappings.get('software-engineer'))

def find_role_category(target_role):
    # Simple keyword matching for roles
    role_lower = target_role.lower()
    if 'frontend' in role_lower:
        return {'key': 'frontend-developer', 'category': 'Frontend Engineering'}
    if 'backend' in role_lower:
        return {'key': 'backend-developer', 'category': 'Backend Engineering'}
    if 'fullstack' in role_lower or 'full stack' in role_lower:
        return {'key': 'full-stack-developer', 'category': 'Full-Stack Engineering'}
    return {'key': 'software-engineer', 'category': 'Software Engineering'}

def parse_job_description(jd_text, role_mapping):
    if not jd_text:
        return role_mapping.get('keywords', {'primary': [], 'secondary': []})
    
    # Simple keyword extraction logic
    jd_lower = jd_text.lower()
    primary = []
    secondary = []
    
    mapping_keywords = role_mapping.get('keywords', {})
    
    for kw in mapping_keywords.get('primary', []):
        if kw.lower() in jd_lower:
            primary.append(kw)
            
    for kw in mapping_keywords.get('secondary', []):
        if kw.lower() in jd_lower:
            secondary.append(kw)
            
    return {
        'primary': primary if primary else mapping_keywords.get('primary', [])[:5],
        'secondary': secondary if secondary else mapping_keywords.get('secondary', [])[:5],
        'source': 'jobDescription' if primary or secondary else 'roleMapping'
    }
