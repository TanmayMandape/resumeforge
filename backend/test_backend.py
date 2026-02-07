import requests
import json
import time
import sys

SAMPLE_INPUT = {
    "targetRole": "Frontend Developer",
    "experienceLevel": "fresher",
    "skills": ["JavaScript", "React", "HTML", "CSS"],
    "education": [
        {
            "degree": "B.Tech Computer Science",
            "institution": "University of Tech",
            "graduationYear": "2024",
            "gpa": "3.8"
        }
    ],
    "projects": [
        {
            "name": "Portfolio Website",
            "description": "Built a personal portfolio website to showcase projects.",
            "techStack": ["React", "CSS", "Vercel"],
            "highlights": ["Implemented responsive design", "Optimized performance"]
        }
    ],
    "jobDescription": "We are looking for a Frontend Developer with experience in React and JavaScript."
}

def wait_for_server(url, timeout=30):
    start = time.time()
    while time.time() - start < timeout:
        try:
            requests.get(url) # 404 is fine, just checking connection
            return True
        except requests.exceptions.ConnectionError:
            time.sleep(1)
            print(".", end="", flush=True)
    return False

def test_process_resume():
    url = "http://localhost:8000/process-resume"
    print(f"Testing {url}...")
    
    try:
        response = requests.post(url, json=SAMPLE_INPUT)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("Success!")
            print(f"Processing Time: {data.get('processingTime')}")
            print(f"ATS Score: {data['resume']['atsScore']}")
            return True
        else:
            print("Failed!")
            print(response.text)
            return False
            
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    # Server expected to be running
    if test_process_resume():
        sys.exit(0)
    else:
        sys.exit(1)
