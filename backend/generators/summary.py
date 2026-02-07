import random
from typing import List

def get_templates(level: str) -> List[str]:
    """Returns summary templates based on experience level."""
    templates = {
        'student': [
            "Motivated {{role}} with a strong academic foundation and hands-on experience in {{skills}}. Eager to apply technical skills and problem-solving abilities to contribute to innovative projects in a dynamic environment.",
            "Aspiring {{role}} with practical knowledge of {{skills}}. Committed to continuous learning and delivering high-quality solutions while working collaboratively in team settings.",
            "Dedicated {{role}} possessing a solid understanding of {{skills}}. Focused on leveraging academic knowledge and project experience to drive business value and achieve organizational goals."
        ],
        'fresher': [
            "Results-oriented {{role}} with a passion for building efficient and scalable solutions using {{skills}}. Adept at learning new technologies quickly and applying them to solve real-world problems.",
            "Enthusiastic {{role}} with a strong grasp of {{skills}} and a commitment to code quality. Ready to leverage technical expertise to contribute to project success and organizational growth.",
            "Detail-oriented {{role}} skilled in {{skills}}. Focused on delivering robust software solutions and collaborating effectively within cross-functional teams."
        ],
        'experienced': [
            "Experienced {{role}} with a proven track record of delivering high-impact solutions using {{skills}}. Skilled in the full software development lifecycle, from design to deployment, with a focus on performance and scalability.",
            "Proficient {{role}} with extensive experience in {{skills}}. Dedicated to optimizing workflows, enhancing user experiences, and driving technical innovation within agile environments.",
            "Strategic {{role}} with deep expertise in {{skills}}. Committed to mentoring teams, implementing best practices, and delivering robust systems that align with business objectives."
        ]
    }
    return templates.get(level, templates['fresher'])

def generate_summary(target_role: str, experience_level: str, skills: List[str]) -> str:
    """Generates a professional summary."""
    level = experience_level.lower()
    role = target_role or 'Professional'
    top_skills = ", ".join(skills[:3])
    
    # Normalize experience level
    normalized_level = 'fresher'
    if 'student' in level or 'intern' in level:
        normalized_level = 'student'
    elif 'experienced' in level or 'year' in level:
        normalized_level = 'experienced'
        
    templates = get_templates(normalized_level)
    template = random.choice(templates)
    
    return template.replace('{{role}}', role).replace('{{skills}}', top_skills)
