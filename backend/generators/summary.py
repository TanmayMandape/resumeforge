def generate_summary(role, level, skills):
    templates = [
        "Passionate {{role}} with strong foundation in {{skills}}. Seeking to leverage cross-functional collaboration and technical expertise.",
        "Results-oriented {{role}} with experience in {{skills}}. Dedicated to delivering high-quality solutions and continuous learning."
    ]
    
    import random
    template = random.choice(templates)
    
    skills_str = ', '.join(skills[:3])
    return template.replace('{{role}}', role).replace('{{skills}}', skills_str)
