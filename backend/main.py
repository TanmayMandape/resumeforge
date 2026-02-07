from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import time
from datetime import datetime

from .models.schemas import ResumeInput, ApiResponse, ResumeOutput, AtsCompliance
from .parsers.jd_parser import parse_job_description, find_role_category, get_role_mapping
from .generators.summary import generate_summary
from .generators.skills import match_skills, prioritize_skills, format_skills_section
from .generators.bullets import generate_project_bullets, generate_experience_bullets
from .generators.section_prioritizer import determine_sections_to_include, apply_section_prioritization
from .rules.ats_validator import validate_ats

app = FastAPI(title="ATS Resume Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/process-resume", response_model=ApiResponse)
async def process_resume_request(input_data: ResumeInput):
    start_time = time.time()
    
    # Step 1: Context Build
    # (Normalization handled by Pydantic model validation mostly, but let's ensure trimming)
    # Actually Pydantic models we defined don't strip strings automatically unless validators do it.
    # We added validators for skills and experienceLevel.
    
    role_category_data = find_role_category(input_data.targetRole)
    role_key = role_category_data['key']
    
    # Step 2: Role Mapping
    role_mapping = get_role_mapping(role_key)
    
    # Step 3: Keywords
    keywords = parse_job_description(input_data.jobDescription, role_mapping)
    
    # Step 4: Summary
    summary_skills = (keywords['primary'] + keywords['secondary'])[:5]
    if not summary_skills:
        summary_skills = input_data.skills
        
    summary = generate_summary(
        input_data.targetRole,
        input_data.experienceLevel,
        summary_skills
    )
    
    # Step 5: Sections Generation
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
    
    # 5.1 Summary
    if summary:
        sections.append({
            'type': 'summary',
            'title': 'Professional Summary',
            'order': 0,
            'content': summary
        })
        
    # 5.2 Skills
    if 'skills' in sections_to_include:
        match_result = match_skills(input_data.skills, keywords)
        prioritized_skills = prioritize_skills(match_result, keywords, 25) # increased limit to 25
        skills_section = format_skills_section(prioritized_skills)
        sections.append(skills_section)
        
    # 5.3 Education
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
        
    # 5.4 Projects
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
        
    # 5.5 Experience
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
    
    # Step 6: Prioritize Sections
    resume_context = apply_section_prioritization(resume_context)
    
    # Step 7: ATS Validation
    ats_result = validate_ats(resume_context)
    resume_context['atsCompliance'] = ats_result
    
    # Step 8: Format Response
    processing_time = f"{(time.time() - start_time):.2f}s"
    
    # Filter warnings and suggestions for frontend
    # Logic from JS: warnings != 'missing' and != 'avoid' ...
    # Wait, JS logic:
    # warnings = issues.filter(!missing && !avoid)
    # suggestions = issues.filter(consider || adding)
    # response.warnings = [...warnings, ...suggestions]
    # So basically just re-ordering/filtering?
    # I'll just return all issues in warnings list for now as they are strings.
    # The frontend expects 'warnings' array.
    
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
