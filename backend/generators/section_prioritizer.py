def determine_sections_to_include(input_data, level):
    # Logic from sectionPrioritizer.js
    base = ['summary', 'skills', 'education']
    if input_data.projects:
        base.append('projects')
    if input_data.experience:
        base.append('experience')
    return base

def apply_section_prioritization(context):
    # Simply sort by order for now as predefined in logic
    sections = context.get('sections', [])
    sections.sort(key=lambda x: x.get('order', 99))
    context['sections'] = sections
    return context
