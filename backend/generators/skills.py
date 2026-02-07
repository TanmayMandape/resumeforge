from typing import List, Dict, Set
from ..models.schemas import KeywordMatch

# Skill Categories Dictionary
SKILL_CATEGORIES = {
    'languages': ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'php', 'swift', 'kotlin', 'sql', 'html', 'css', 'bash', 'shell'],
    'frameworks': ['react', 'react.js', 'node', 'node.js', 'express', 'next.js', 'vue', 'angular', 'django', 'flask', 'spring', 'laravel', 'flutter', 'react native', 'tensorflow', 'pytorch'],
    'tools': ['git', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'jenkins', 'jira', 'figma', 'postman', 'webpack', 'babel', 'redux', 'mongodb', 'postgresql', 'mysql', 'firebase'],
    'concepts': ['agile', 'scrum', 'rest api', 'graphql', 'ci/cd', 'tdd', 'oop', 'dsa', 'system design', 'microservices', 'cloud computing', 'responsive design']
}

def normalize_skill(skill: str) -> str:
    """Normalizes skill names for consistent matching and display."""
    lower = skill.lower().strip()
    mapping = {
        'js': 'JavaScript',
        'ts': 'TypeScript',
        'react': 'React.js',
        'reactjs': 'React.js',
        'node': 'Node.js',
        'nodejs': 'Node.js',
        'express': 'Express.js',
        'expressjs': 'Express.js',
        'next': 'Next.js',
        'nextjs': 'Next.js',
        'vue': 'Vue.js',
        'angular': 'Angular',
        'py': 'Python',
        'cpp': 'C++',
        'cplusplus': 'C++',
        'c#': 'C#',
        'csharp': 'C#',
        'aws': 'AWS',
        'gcp': 'Google Cloud Platform',
        'azure': 'Azure',
        'ml': 'Machine Learning',
        'ai': 'Artificial Intelligence',
        'db': 'Database Management',
        'git': 'Git',
        'github': 'GitHub',
        'rest': 'REST APIs',
        'api': 'API Development'
    }
    return mapping.get(lower, skill[0].upper() + skill[1:] if skill else skill)

def match_skills(user_skills: List[str], keywords: Dict[str, Any]) -> Dict[str, List[str]]:
    """Matches user skills against extracted keywords."""
    all_keywords = set()
    primary = keywords.get('primary', [])
    secondary = keywords.get('secondary', [])
    
    for k in primary:
        all_keywords.add(k.lower())
    for k in secondary:
        all_keywords.add(k.lower())

    matched = []
    additional = []

    for skill in user_skills:
        if skill.lower() in all_keywords:
            matched.append(normalize_skill(skill))
        else:
            additional.append(normalize_skill(skill))

    return {'matched': matched, 'additional': additional}

def prioritize_skills(match_result: Dict[str, List[str]], keywords: KeywordMatch, limit: int = 15) -> List[str]:
    """Prioritizes skills based on match status and importance."""
    # 1. Matched Primary
    # 2. Matched Secondary (implied in matched list above, logic didn't separate them in original JS)
    # 3. Additional (Unmatched)
    
    # Original JS logic combined matched (primary+secondary) then additional
    priority_list = match_result['matched'] + match_result['additional']
    
    # Deduplicate preserving order
    unique_skills = []
    seen = set()
    for skill in priority_list:
        if skill not in seen:
            unique_skills.append(skill)
            seen.add(skill)
            
    return unique_skills[:limit]

def categorize_skills(skills: List[str]) -> List[Dict[str, Any]]:
    """Categorizes a list of skills into subsections."""
    categories = {
        'Languages': [],
        'Frameworks': [],
        'Tools': [],
        'Concepts': [],
        'Other': []
    }

    for skill in skills:
        lower = skill.lower()
        if lower in SKILL_CATEGORIES['languages']:
            categories['Languages'].append(skill)
        elif lower in SKILL_CATEGORIES['frameworks']:
            categories['Frameworks'].append(skill)
        elif lower in SKILL_CATEGORIES['tools']:
            categories['Tools'].append(skill)
        elif lower in SKILL_CATEGORIES['concepts']:
            categories['Concepts'].append(skill)
        else:
            categories['Other'].append(skill)

    # Convert to list format filtering empty
    result = []
    for category, items in categories.items():
        if items:
            result.append({'category': category, 'skills': items})
            
    return result

def format_skills_section(prioritized_skills: List[str]) -> Dict[str, Any]:
    """Formats skills into a resume section object."""
    subsections = categorize_skills(prioritized_skills)
    
    return {
        'type': 'skills',
        'title': 'Technical Skills',
        'subsections': subsections,
        'allSkills': prioritized_skills
    }
