def match_skills(user_skills, keywords):
    # Ported from skillsMatcher.js
    primary = set(k.lower() for k in keywords.get('primary', []))
    secondary = set(k.lower() for k in keywords.get('secondary', []))
    
    user_skills_lower = [s.lower() for s in user_skills]
    
    matched = []
    additional = []
    
    for s in user_skills:
        s_low = s.lower()
        if s_low in primary or s_low in secondary:
            matched.append(s)
        else:
            additional.append(s)
            
    return {'matched': matched, 'additional': additional}

def prioritize_skills(match_result, keywords, limit=25):
    # Simple prioritization: matched first, then additional
    combined = match_result['matched'] + match_result['additional']
    return combined[:limit]

def format_skills_section(skills):
    return {
        'type': 'skills',
        'title': 'Technical Skills',
        'content': ', '.join(skills)
    }
