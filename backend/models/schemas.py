from pydantic import BaseModel, Field, validator
from typing import List, Optional, Dict, Any

class Education(BaseModel):
    degree: str
    institution: str
    graduationYear: str
    gpa: Optional[str] = None

class Project(BaseModel):
    name: str
    description: str
    techStack: List[str] = []
    highlights: List[str] = []

class Experience(BaseModel):
    role: str
    organization: str
    duration: str
    contributions: List[str] = []

class ResumeInput(BaseModel):
    targetRole: str
    experienceLevel: str
    skills: List[str]
    education: List[Education]
    projects: List[Project] = []
    experience: List[Experience] = []
    jobDescription: Optional[str] = ""

    @validator('experienceLevel')
    def validate_level(cls, v):
        levels = ['student', 'fresher', '1-3 years', 'experienced']
        v_low = v.lower()
        if v_low not in levels:
            return 'fresher'  # default
        return v_low

    @validator('skills')
    def validate_skills(cls, v):
        return [s.strip() for s in v if s.strip()]

class SectionItem(BaseModel):
    degree: Optional[str] = None
    institution: Optional[str] = None
    graduationYear: Optional[str] = None
    gpa: Optional[str] = None
    name: Optional[str] = None
    description: Optional[str] = None
    techStack: Optional[List[str]] = None
    role: Optional[str] = None
    organization: Optional[str] = None
    duration: Optional[str] = None
    bullets: List[str] = []

class ResumeSection(BaseModel):
    type: str
    title: str
    order: Optional[int] = 0
    content: Optional[str] = None
    items: Optional[List[SectionItem]] = None

class AtsCompliance(BaseModel):
    score: int
    passed: bool
    suggestions: List[str] = []
    warnings: List[str] = []
    issues: List[str] = []

class ResumeOutput(BaseModel):
    metadata: Dict[str, Any]
    sections: List[ResumeSection]
    atsScore: int
    atsPassed: bool
    warnings: List[str]
    keywordsMatched: Dict[str, List[str]]

class ApiResponse(BaseModel):
    status: str
    resume: ResumeOutput
    processingTime: str
