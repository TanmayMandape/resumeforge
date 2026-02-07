import json
import os
import random
import re
from typing import List, Dict, Any, Union

# Load action verbs
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data')
with open(os.path.join(DATA_DIR, 'action_verbs.json'), 'r') as f:
    ACTION_VERBS = json.load(f)

TECH_STACK_INFERENCES = {
    'react': [
        "Architected reusable UI components using React.js to ensure code modularity and maintainability.",
        "Implemented efficient state management using Context API/Redux to handle complex data flows.",
        "Optimized frontend performance by implementing lazy loading and memoization techniques."
    ],
    'node': [
        "Developed scalable RESTful APIs using Node.js and Express to support high-traffic applications.",
        "Integrated third-party services and APIs to enhance application functionality.",
        "Implemented secure authentication and authorization mechanisms using JWT and OAuth."
    ],
    'javascript': [
        "Wrote clean, modern JavaScript (ES6+) code to implement dynamic user interfaces.",
        "Utilized asynchronous programming patterns (Promises, Async/Await) to handle data fetching."
    ],
    'python': [
        "Developed robust backend logic and data processing scripts using Python.",
        "Automated repetitive tasks and data analysis workflows to improve efficiency."
    ],
    'sql': [
        "Designed normalized database schemas to ensure data integrity and reduce redundancy.",
        "Optimized complex SQL queries to improve data retrieval speeds by 40%."
    ],
    'mongodb': [
        "Implemented flexible data models using MongoDB to accommodate evolving application requirements.",
        "Optimized database indexing strategies to ensure fast query performance."
    ],
    'git': [
        "collaborated with team members using Git for version control and code reviews.",
        "Managed branching strategies and resolved merge conflicts to maintain code stability."
    ],
    'aws': [
        "Deployed and managed applications on AWS cloud infrastructure for high availability.",
        "Utilized AWS services like S3 and EC2 to support scalable application architecture."
    ],
    'docker': [
        "Containerized applications using Docker to ensure consistent deployment environments.",
        "Streamlined development and CI/CD workflows through containerization."
    ],
    'firebase': [
        "Leveraged Firebase for real-time data synchronization and serverless backend functions.",
        "Implemented secure user authentication and cloud storage solutions using Firebase SDKs."
    ]
}

def flatten_verbs(obj: Any) -> List[str]:
    """Recursively flattens action verbs dictionary."""
    if isinstance(obj, list):
        return obj
    if isinstance(obj, dict):
        result = []
        for value in obj.values():
            result.extend(flatten_verbs(value))
        return result
    return []

ALL_VERBS = flatten_verbs(ACTION_VERBS)

def is_action_verb(word: str) -> bool:
    """Checks if a word is likely an action verb."""
    if not word:
        return False
    lower = word.lower()
    for v in ALL_VERBS:
        if v.lower().startswith(lower):
            return True
    return lower.endswith('ed')

def get_action_verb(experience_level: str, category: str = 'technical.development') -> str:
    """Gets a random action verb from category."""
    # Split category path e.g. "technical.development"
    parts = category.split('.')
    obj = ACTION_VERBS
    for part in parts:
        if isinstance(obj, dict) and part in obj:
            obj = obj[part]
        else:
            return 'Developed' # partial fallback
            
    if isinstance(obj, list):
        return random.choice(obj)
    return 'Developed'

def enhance_bullet(text: str, experience_level: str, default_verb: str = 'Developed') -> str:
    """Enhances a bullet point to be ATS-friendly."""
    clean_text = text.strip()
    if not clean_text:
        return ''
        
    # Remove leading markers
    clean_text = re.sub(r'^[-•*]\s*', '', clean_text)
    
    # Ensure starts with action verb
    first_word = clean_text.split(' ')[0]
    if not is_action_verb(first_word):
        verb = get_action_verb(experience_level, 'technical.development') or default_verb
        # Lowercase text unless it starts with proper noun? 
        # Hard to detect proper noun. Just lowercase first char.
        clean_text = f"{verb} {clean_text[0].lower() + clean_text[1:]}"
        
    if not clean_text.endswith('.'):
        clean_text += '.'
        
    return clean_text

def infer_tech_bullets(tech_stack: List[str]) -> List[str]:
    """Infers bullets from tech stack."""
    bullets = []
    used_techs = set()
    
    for tech in tech_stack:
        normalized = tech.lower().strip()
        # Find key in inferences
        key = next((k for k in TECH_STACK_INFERENCES if k in normalized), None)
        
        if key and key not in used_techs:
            options = TECH_STACK_INFERENCES[key]
            bullets.append(random.choice(options))
            used_techs.add(key)
            
    return bullets

def generate_generic_impact_bullet(experience_level: str) -> str:
    impacts = [
        "Demonstrated strong problem-solving skills by resolving complex technical challenges efficiently.",
        "Ensured code quality through rigorous testing and adherence to industry best practices.",
        "Collaborated effectively within an agile environment to meet project deadlines.",
        "Optimized application performance, resulting in improved load times and user satisfaction."
    ]
    return random.choice(impacts)

def split_description(description: str) -> List[str]:
    # Split by periods followed by capital letter
    sentences = re.split(r'\. (?=[A-Z])', description)
    return [s.strip() for s in sentences if len(s.strip()) > 10]

def generate_project_bullets(project: Dict[str, Any], experience_level: str, keywords: List[str]) -> List[str]:
    bullets = []
    
    # 1. Highlights
    highlights = project.get('highlights')
    if highlights:
        if isinstance(highlights, list):
            for h in highlights:
                bullets.append(enhance_bullet(h, experience_level))
        elif isinstance(highlights, str):
            for h in highlights.split('\n'):
                if h.strip():
                    bullets.append(enhance_bullet(h, experience_level))
                    
    # 2. Description
    description = project.get('description')
    if description:
        for desc in split_description(description):
            bullets.append(enhance_bullet(desc, experience_level, 'Built'))
            
    # 3. Inferences
    tech_stack = project.get('techStack')
    if tech_stack:
        inferred = infer_tech_bullets(tech_stack)
        bullets.extend(inferred[:2])
        
    # 4. Minimum count
    if len(bullets) < 3:
        bullets.append(generate_generic_impact_bullet(experience_level))
        
    # Deduplicate preserving order
    unique = []
    seen = set()
    for b in bullets:
        if b not in seen:
            unique.append(b)
            seen.add(b)
            
    return unique[:5]

def generate_experience_bullets(experience: Dict[str, Any], experience_level: str, keywords: List[str]) -> List[str]:
    bullets = []
    
    contributions = experience.get('contributions')
    if contributions:
        if isinstance(contributions, list):
             for c in contributions:
                 bullets.append(enhance_bullet(c, experience_level))
        elif isinstance(contributions, str):
            for c in contributions.split('\n'):
                if c.strip():
                    bullets.append(enhance_bullet(c, experience_level))
                    
    if bullets:
        return [enhance_bullet(b, experience_level) for b in bullets]
        
    # Fallback
    return [
        "Collaborated with cross-functional teams to deliver high-quality solutions aligned with business goals.",
        "Contributed to the development and optimization of core features, improving overall system performance.",
        "Participated in code reviews and adhered to best practices to ensure code quality and maintainability."
    ]
