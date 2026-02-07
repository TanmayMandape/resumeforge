# ATS Resume Generator Backend (Python FastAPI)

This is a standalone Python backend for the ATS Resume Generator, replacing the previous Firebase Cloud Functions implementation.

## Features
- **FastAPI**: High-performance, easy-to-use web framework.
- **Pydantic**: Robust data validation.
- **Stateless**: No database required.
- **ATS Logic**: Full replication of original Node.js resume scoring and generation logic.

## Project Structure
```
backend/
├── main.py                 # Application entry point
├── requirements.txt        # Dependencies
├── models/                 # Pydantic schemas
├── generators/             # Logic for bullets, skills, summary
├── parsers/                # Job description parsing
├── rules/                  # ATS scoring rules
└── data/                   # JSON configuration files
```

## Setup

1. **Install Python 3.10+**
2. **Install Dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```

## Running Locally

Start the server:
```bash
python -m uvicorn backend.main:app --reload
```

The API will be available at `http://localhost:8000`.

## API Endpoint

**POST /process-resume**
- Input: JSON matching `ResumeInput` schema.
- Output: Generated resume JSON with ATS score.

## Deployment (Render/Railway/Fly.io)

1. **Build Command**: `pip install -r backend/requirements.txt`
2. **Start Command**: `python -m uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
