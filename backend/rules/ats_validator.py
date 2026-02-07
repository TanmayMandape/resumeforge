import json
import os

def load_json_data(filename):
    path = os.path.join(os.path.dirname(__file__), '..', 'data', filename)
    with open(path, 'r') as f:
        return json.load(f)

def validate_ats(context):
    rules = load_json_data('atsRules.json')
    score = 75 # Initial base score
    issues = []
    
    # Simple scoring logic ported from atsValidator.js
    sections = context.get('sections', [])
    has_skills = any(s['type'] == 'skills' for s in sections)
    has_summary = any(s['type'] == 'summary' for s in sections)
    
    if not has_skills:
        score -= 20
        issues.append("Missing Technical Skills section")
    
    if not has_summary:
        score -= 10
        issues.append("Consider adding a professional summary")
        
    return {
        'score': max(0, min(100, score)),
        'passed': score >= 70,
        'issues': issues
    }
