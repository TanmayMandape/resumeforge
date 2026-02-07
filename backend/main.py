from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
import time
from datetime import datetime

from .models.schemas import ResumeInput, ApiResponse
from .parsers.jd_parser import parse_job_description, find_role_category, get_role_mapping
from .generators.summary import generate_summary
from .generators.skills import match_skills, prioritize_skills, format_skills_section
from .generators.bullets import generate_project_bullets, generate_experience_bullets
from .generators.section_prioritizer import determine_sections_to_include, apply_section_prioritization
from .rules.ats_validator import validate_ats

app = FastAPI(title="ATS Resume Generator")

# MANDATORY CORS FIX
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://resumeforge-co.web.app"],
    allow_credentials=False,
    allow_methods=["POST", "OPTIONS"],
    allow_headers=["*"],
)

@app.post("/process-resume", response_model=ApiResponse)
async def process_resume_request(input_data: ResumeInput):
    start_time = time.time()
    
    role_category_data = find_role_category(input_data.targetRole)
    role_key = role_category_data['key']
    
    role_mapping = get_role_mapping(role_key)
    keywords = parse_job_description(input_data.jobDescription, role_mapping)
    
    summary_skills = (keywords['primary'] + keywords['secondary'])[:5]
    if not summary_skills:
        summary_skills = input_data.skills
        
    summary = generate_summary(
        input_data.targetRole,
        input_data.experienceLevel,
        summary_skills
    )
    
    resume_context = {
        'metadata': {
            'targetRole': input_data.targetRole,
            'experienceLevel': input_data.experienceLevel,
            'roleCategory': role_category_data['category'],
            'generatedAt': datetime.now().isoformat(),
            'roleKey': role_key
        },
        'rawInput': input_data.dict(),
        'keywords': keywords,
        'summary': summary,
        'sections': []
    }
    
    sections_to_include = determine_sections_to_include(input_data, input_data.experienceLevel)
    sections = []
    
    if summary:
        sections.append({
            'type': 'summary',
            'title': 'Professional Summary',
            'order': 0,
            'content': summary
        })
        
    if 'skills' in sections_to_include:
        match_result = match_skills(input_data.skills, keywords)
        prioritized_skills = prioritize_skills(match_result, keywords, 25)
        skills_section = format_skills_section(prioritized_skills)
        sections.append(skills_section)
        
    if 'education' in sections_to_include and input_data.education:
        edu_items = []
        for edu in input_data.education:
            edu_items.append({
                'degree': edu.degree,
                'institution': edu.institution,
                'graduationYear': edu.graduationYear,
                'gpa': edu.gpa,
                'bullets': []
            })
        sections.append({
            'type': 'education',
            'title': 'Education',
            'items': edu_items
        })
        
    if 'projects' in sections_to_include and input_data.projects:
        all_keywords = keywords['primary'] + keywords['secondary']
        proj_items = []
        for proj in input_data.projects:
            bullets = generate_project_bullets(proj.dict(), input_data.experienceLevel, all_keywords)
            proj_items.append({
                'name': proj.name,
                'description': proj.description,
                'techStack': proj.techStack,
                'bullets': bullets
            })
        sections.append({
            'type': 'projects',
            'title': 'Projects',
            'items': proj_items
        })
        
    if 'experience' in sections_to_include and input_data.experience:
        all_keywords = keywords['primary'] + keywords['secondary']
        exp_items = []
        for exp in input_data.experience:
            bullets = generate_experience_bullets(exp.dict(), input_data.experienceLevel, all_keywords)
            exp_items.append({
                'role': exp.role,
                'organization': exp.organization,
                'duration': exp.duration,
                'bullets': bullets
            })
        sections.append({
            'type': 'experience',
            'title': 'Professional Experience',
            'items': exp_items
        })
        
    resume_context['sections'] = sections
    resume_context = apply_section_prioritization(resume_context)
    ats_result = validate_ats(resume_context)
    resume_context['atsCompliance'] = ats_result
    
    processing_time = f"{(time.time() - start_time):.2f}s"
    
    return {
        'status': 'success',
        'resume': {
            'metadata': {
                'targetRole': resume_context['metadata']['targetRole'],
                'experienceLevel': resume_context['metadata']['experienceLevel'],
                'roleCategory': resume_context['metadata']['roleCategory'],
                'generatedAt': resume_context['metadata']['generatedAt'],
                'keywordSource': keywords['source']
            },
            'sections': resume_context['sections'],
            'atsScore': ats_result['score'],
            'atsPassed': ats_result['passed'],
            'warnings': ats_result['issues'],
            'keywordsMatched': keywords
        },
        'processingTime': processing_time
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
