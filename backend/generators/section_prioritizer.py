from typing import List, Dict, Any, Union
from ..models.schemas import SectionContent, ResumeInput  # Use type hints from schema but logic uses dicts internally mostly

SECTION_PRIORITIES = {
    'student': ['summary', 'projects', 'skills', 'education', 'experience'],
    'fresher': ['summary', 'skills', 'projects', 'education', 'experience'],
    'experienced': ['summary', 'experience', 'skills', 'projects', 'education'],
    '1-3 years': ['summary', 'experience', 'skills', 'projects', 'education']
}

DEFAULT_ORDER = ['summary', 'skills', 'projects', 'education', 'experience']

def get_section_order(experience_level: str) -> List[str]:
    """Gets section priority order for experience level."""
    normalized = (experience_level or '').lower().strip()
    return SECTION_PRIORITIES.get(normalized, DEFAULT_ORDER)

def maximize_priority_sort(sections: List[Dict[str, Any]], experience_level: str) -> List[Dict[str, Any]]:
    """Prioritizes sections based on experience level."""
    order = get_section_order(experience_level)
    order_map = {type_: idx for idx, type_ in enumerate(order)}
    
    return sorted(sections, key=lambda s: order_map.get(s['type'], 999))

def filter_empty_sections(sections: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Filters out empty sections."""
    filtered = []
    for section in sections:
        # Check content (summary)
        if section.get('content') and isinstance(section['content'], str) and section['content'].strip():
            filtered.append(section)
            continue
            
        # Check items
        items = section.get('items')
        if items and isinstance(items, list) and len(items) > 0:
            filtered.append(section)
            continue
            
        # Check allSkills
        all_skills = section.get('allSkills')
        if all_skills and isinstance(all_skills, list) and len(all_skills) > 0:
            filtered.append(section)
            continue
            
        # Check subsections
        subsections = section.get('subsections')
        if subsections and isinstance(subsections, list):
             if any(sub.get('skills') and len(sub['skills']) > 0 for sub in subsections):
                 filtered.append(section)
                 continue
                 
    return filtered

def determine_sections_to_include(raw_input: ResumeInput, experience_level: str) -> List[str]:
    """Determines which optional sections to include based on content."""
    sections = ['summary', 'skills', 'education']
    
    # Check projects
    if raw_input.projects and len(raw_input.projects) > 0:
        sections.append('projects')
    elif experience_level.lower() in ['student', 'fresher']:
        sections.append('projects')
        
    # Check experience
    if raw_input.experience and len(raw_input.experience) > 0:
        sections.append('experience')
        
    return sections

def get_section_header(section_type: str, experience_level: str) -> Dict[str, Any]:
    """Builds section headers based on experience level."""
    headers = {
        'summary': {'title': 'Professional Summary', 'subtitle': None},
        'skills': {'title': 'Technical Skills', 'subtitle': None},
        'education': {'title': 'Education', 'subtitle': None},
        'projects': {
            'student': {'title': 'Projects', 'subtitle': 'Academic & Personal'},
            'fresher': {'title': 'Projects', 'subtitle': None},
            'experienced': {'title': 'Projects', 'subtitle': 'Selected Projects'},
            'default': {'title': 'Projects', 'subtitle': None}
        },
        'experience': {
            'student': {'title': 'Experience', 'subtitle': 'Internships & Work'},
            'fresher': {'title': 'Professional Experience', 'subtitle': None},
            'experienced': {'title': 'Professional Experience', 'subtitle': None},
            'default': {'title': 'Experience', 'subtitle': None}
        }
    }
    
    section_headers = headers.get(section_type)
    if not section_headers:
        return {'title': section_type.capitalize(), 'subtitle': None}
        
    # Check for experience specific headers
    if 'student' in section_headers or 'fresher' in section_headers or 'experienced' in section_headers:
        return section_headers.get(experience_level, section_headers.get('default', section_headers))
        
    return section_headers

def apply_section_prioritization(resume_context: Dict[str, Any]) -> Dict[str, Any]:
    """Applies section prioritization and formatting."""
    experience_level = resume_context['metadata']['experienceLevel']
    
    # Filter empty
    non_empty = filter_empty_sections(resume_context['sections'])
    
    # Prioritize
    prioritized = maximize_priority_sort(non_empty, experience_level)
    
    # Add numbers and headers
    final_sections = []
    for index, section in enumerate(prioritized):
        header = get_section_header(section['type'], experience_level)
        section['order'] = index + 1
        section['title'] = header['title']
        section['subtitle'] = header['subtitle']
        final_sections.append(section)
        
    resume_context['sections'] = final_sections
    return resume_context
