from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Resume Models
class PersonalInfo(BaseModel):
    full_name: str
    email: str
    phone: str
    address: str
    linkedin: Optional[str] = ""
    website: Optional[str] = ""

class Experience(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    job_title: str
    company: str
    location: str
    start_date: str
    end_date: str
    is_current: bool = False
    description: str

class Education(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    degree: str
    school: str
    location: str
    graduation_date: str
    gpa: Optional[str] = ""

class Skill(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    level: str  # Beginner, Intermediate, Advanced, Expert

class Resume(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    template: str  # professional, modern, creative
    personal_info: PersonalInfo
    summary: str
    experiences: List[Experience] = []
    education: List[Education] = []
    skills: List[Skill] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ResumeCreate(BaseModel):
    title: str
    template: str
    personal_info: PersonalInfo
    summary: str
    experiences: List[Experience] = []
    education: List[Education] = []
    skills: List[Skill] = []

class AnalysisResult(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    resume_id: str
    overall_score: int
    keyword_score: int
    format_score: int
    length_score: int
    suggestions: List[str]
    strengths: List[str]
    weaknesses: List[str]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper function to prepare data for MongoDB
def prepare_for_mongo(data):
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
            elif isinstance(value, dict):
                data[key] = prepare_for_mongo(value)
            elif isinstance(value, list):
                data[key] = [prepare_for_mongo(item) if isinstance(item, dict) else item for item in value]
    return data

# Resume endpoints
@api_router.post("/resumes", response_model=Resume)
async def create_resume(resume_data: ResumeCreate):
    resume_dict = resume_data.dict()
    resume_obj = Resume(**resume_dict)
    
    # Prepare for MongoDB
    mongo_data = prepare_for_mongo(resume_obj.dict())
    await db.resumes.insert_one(mongo_data)
    
    return resume_obj

@api_router.get("/resumes", response_model=List[Resume])
async def get_resumes():
    resumes = await db.resumes.find().to_list(1000)
    return [Resume(**resume) for resume in resumes if resume]

@api_router.get("/resumes/{resume_id}", response_model=Resume)
async def get_resume(resume_id: str):
    resume = await db.resumes.find_one({"id": resume_id})
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return Resume(**resume)

@api_router.put("/resumes/{resume_id}", response_model=Resume)
async def update_resume(resume_id: str, resume_data: ResumeCreate):
    existing_resume = await db.resumes.find_one({"id": resume_id})
    if not existing_resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # Update with new data
    update_data = resume_data.dict()
    update_data["updated_at"] = datetime.now(timezone.utc)
    update_data["id"] = resume_id
    update_data["created_at"] = existing_resume["created_at"]
    
    # Prepare for MongoDB
    mongo_data = prepare_for_mongo(update_data)
    await db.resumes.replace_one({"id": resume_id}, mongo_data)
    
    return Resume(**update_data)

@api_router.delete("/resumes/{resume_id}")
async def delete_resume(resume_id: str):
    result = await db.resumes.delete_one({"id": resume_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Resume not found")
    return {"message": "Resume deleted successfully"}

# Resume Analysis endpoints
@api_router.post("/analyze/{resume_id}", response_model=AnalysisResult)
async def analyze_resume(resume_id: str):
    resume = await db.resumes.find_one({"id": resume_id})
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # Dummy ATS analysis algorithm
    resume_obj = Resume(**resume)
    
    # Calculate scores based on content
    keyword_score = min(100, len(resume_obj.skills) * 10 + len(resume_obj.experiences) * 15)
    format_score = 85  # Dummy score for formatting
    length_score = 90 if len(resume_obj.summary) > 50 else 70
    overall_score = int((keyword_score + format_score + length_score) / 3)
    
    # Generate suggestions
    suggestions = []
    strengths = []
    weaknesses = []
    
    if len(resume_obj.skills) < 5:
        suggestions.append("Add more relevant skills to improve keyword matching")
        weaknesses.append("Limited skill keywords")
    else:
        strengths.append("Good variety of skills listed")
    
    if len(resume_obj.experiences) < 2:
        suggestions.append("Add more work experience details")
        weaknesses.append("Limited work experience")
    else:
        strengths.append("Solid work experience history")
    
    if len(resume_obj.summary) < 50:
        suggestions.append("Expand your professional summary")
        weaknesses.append("Brief professional summary")
    else:
        strengths.append("Comprehensive professional summary")
    
    if not resume_obj.personal_info.linkedin:
        suggestions.append("Add LinkedIn profile URL")
        weaknesses.append("Missing LinkedIn profile")
    else:
        strengths.append("LinkedIn profile provided")
    
    # Always add some generic suggestions
    if overall_score < 80:
        suggestions.extend([
            "Use action verbs to describe achievements",
            "Quantify your accomplishments with numbers",
            "Tailor keywords to match job descriptions"
        ])
    
    analysis = AnalysisResult(
        resume_id=resume_id,
        overall_score=overall_score,
        keyword_score=keyword_score,
        format_score=format_score,
        length_score=length_score,
        suggestions=suggestions,
        strengths=strengths,
        weaknesses=weaknesses
    )
    
    # Save analysis
    mongo_data = prepare_for_mongo(analysis.dict())
    await db.analyses.insert_one(mongo_data)
    
    return analysis

@api_router.get("/analyze/{resume_id}/history", response_model=List[AnalysisResult])
async def get_analysis_history(resume_id: str):
    analyses = await db.analyses.find({"resume_id": resume_id}).to_list(100)
    return [AnalysisResult(**analysis) for analysis in analyses]

# Template endpoints
@api_router.get("/templates")
async def get_templates():
    return {
        "templates": [
            {
                "id": "professional",
                "name": "Professional",
                "description": "Clean and traditional layout perfect for corporate roles",
                "preview": "/templates/professional-preview.png"
            },
            {
                "id": "modern",
                "name": "Modern",
                "description": "Contemporary design with subtle colors and modern typography",
                "preview": "/templates/modern-preview.png"
            },
            {
                "id": "creative",
                "name": "Creative",
                "description": "Stand out with this creative layout for design and creative roles",
                "preview": "/templates/creative-preview.png"
            }
        ]
    }

# Health check
@api_router.get("/")
async def root():
    return {"message": "Resume Builder API is running"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()