import os
import json

def load_json_data(filename):
    path = os.path.join(os.path.dirname(__file__), '..', 'data', filename)
    with open(path, 'r') as f:
        return json.load(f)

def generate_project_bullets(project_data, exp_level, keywords):
    # Ported from bulletGenerator.js logic
    bullets = []
    name = project_data.get('name', 'Project')
    
    # Add input highlights if they exist
    if project_data.get('highlights'):
        bullets.extend(project_data['highlights'])
    
    # Generate impact bullets
    if not bullets:
        bullets.append(f"Developed {name} using {', '.join(project_data.get('techStack', [])[:3])}")
        
    return bullets

def generate_experience_bullets(exp_data, exp_level, keywords):
    # Ported from bulletGenerator.js logic
    bullets = []
    
    if exp_data.get('contributions'):
        bullets.extend(exp_data['contributions'])
        
    if not bullets:
        bullets.append(f"Collaborated with cross-functional teams at {exp_data.get('organization')} to deliver scalable solutions.")
        
    return bullets
