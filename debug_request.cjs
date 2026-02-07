const http = require('http');

const data = JSON.stringify({
    targetRole: "ui desiner",
    experienceLevel: "Student",
    skills: ["figma", "sketch"],
    projects: [{ name: "Portfolio", description: "Designed a personal portfolio.", techStack: ["Figma"] }]
});

const options = {
    hostname: 'localhost',
    port: 5002,
    path: '/ats-resume-generator/us-central1/processResumeRequest',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Body:', body);
    });
});

req.on('error', (e) => {
    console.error('Request error:', e);
});

req.write(data);
req.end();
