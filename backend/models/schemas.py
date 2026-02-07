from typing import List, Optional, Dict, Any, Union
from pydantic import BaseModel, Field, validator
from datetime import datetime

class EducationItem(BaseModel):
    degree: str
    institution: str
    graduationYear: Union[str, int]
    gpa: Optional[str] = None

    @validator('graduationYear')
    def validate_year(cls, v):
        try:
            year = int(v)
            if year < 1950 or year > 2035:
                raise ValueError('Graduation year must be between 1950 and 2035')
            return str(year)
        except ValueError:
            raise ValueError('Graduation year must be a valid year')

class ProjectItem(BaseModel):
    name: str
    description: str
    techStack: List[str]
    highlights: Optional[Union[List[str], str]] = None

    @validator('techStack')
    def validate_tech_stack(cls, v):
        if not v:
            raise ValueError('Tech stack cannot be empty')
        return v

class ExperienceItem(BaseModel):
    role: str
    organization: str
    duration: str
    contributions: Optional[Union[List[str], str]] = None

class ResumeInput(BaseModel):
    targetRole: str = Field(..., min_length=2, max_length=100)
    experienceLevel: str
    skills: List[str] = Field(..., min_items=1)
    education: Optional[List[EducationItem]] = []
    projects: Optional[List[ProjectItem]] = []
    experience: Optional[List[ExperienceItem]] = []
    jobDescription: Optional[str] = Field(None, max_length=10000)

    @validator('experienceLevel')
    def validate_experience_level(cls, v):
        valid_levels = ['student', 'fresher', 'experienced', '1-3 years']
        if v.lower().strip() not in valid_levels:
            raise ValueError(f"Experience level must be one of: {', '.join(valid_levels)}")
        return v.lower().strip()

    @validator('skills')
    def validate_skills(cls, v):
        if not all(isinstance(s, str) and s.strip() for s in v):
            raise ValueError("All skills must be non-empty strings")
        return [s.strip() for s in v]

class SectionContent(BaseModel):
    type: str
    title: str
    subtitle: Optional[str] = None
    order: int
    content: Optional[str] = None
    items: Optional[List[Dict[str, Any]]] = None
    subsections: Optional[List[Dict[str, Any]]] = None
    allSkills: Optional[List[str]] = None

class KeywordMatch(BaseModel):
    primary: List[str]
    secondary: List[str]

class ResumeMetadata(BaseModel):
    targetRole: str
    experienceLevel: str
    roleCategory: str
    generatedAt: str
    keywordSource: Optional[str] = None

class AtsCompliance(BaseModel):
    score: int
    passed: bool
    warnings: List[str] = []

class ResumeOutput(BaseModel):
    metadata: ResumeMetadata
    sections: List[SectionContent]
    atsScore: int
    atsPassed: bool
    warnings: List[str]
    keywordsMatched: KeywordMatch

class ApiResponse(BaseModel):
    status: str
    resume: ResumeOutput
    processingTime: str
