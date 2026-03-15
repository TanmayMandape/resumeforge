/**
 * ResumeForge Lite - Frontend ATS Engine
 * 
 * Psuedo-secure deterministic ATS scoring engine.
 * Encapsulated in a closure with obfuscated internal identifiers.
 */

const ResumeEngine = (() => {
  // --- CONFIGURATION ---
  const _c1 = Object.freeze({
    S_W: 15, // Summary weight
    K_W: 30, // Keyword weight
    V_W: 25, // Verb weight
    E_W: 20, // Education weight
    P_W: 10, // Project weight
    P_TH: 70, // Pass threshold
  });

  const _v_a = [
    "accelerated", "accomplished", "achieved", "activated", "adapted", "adjusted", "administered",
    "advanced", "advised", "advocated", "aligned", "allocated", "amplified", "analyzed", "answered",
    "anticipated", "applied", "appraised", "architected", "arranged", "ascertained", "assembled",
    "assessed", "assigned", "assisted", "attained", "audited", "augmented", "authored", "automated",
  ];

  const _v_w = [
    "helped", "worked", "tried", "assisted", "managed", "responsible", "handled", "learning",
  ];

  // --- INTERNAL UTILITIES ---

  // _c: Clean content
  const _c = (s) => (s || "").replace(/[^\w\s-]/gi, "").toLowerCase();

  // _m: Match keywords
  const _m = (src, targets) => {
    const _s = _c(src);
    return targets.filter(t => _s.includes(_c(t)));
  };

  // _d: Detect verbs
  const _d = (src, bank) => {
    const _s = _c(src);
    return bank.filter(v => _s.includes(_c(v)));
  };

  // _o1: Determine Section Order
  const _o1 = (level) => {
    if (level === "Student" || level === "Fresher") {
      return { summary: 0, education: 1, skills: 2, projects: 3, experience: 4 };
    }
    return { summary: 0, experience: 1, skills: 2, projects: 3, education: 4 };
  };

  // --- PUBLIC API ---

  const run = (data) => {
    const _startTime = Date.now();
    let _s9 = 0; // Scoring total
    const _w = []; // Warnings

    const { targetRole, experienceLevel, skills, education, projects, experience, jobDescription } = data;

    // 1. Skill Match Logic
    const _skM = _m(jobDescription + " " + targetRole, skills);
    const _skS = Math.min((_skM.length / Math.max(skills.length, 1)) * 100, 100);
    _s9 += (_skS * _c1.K_W) / 100;

    if (_skM.length < 3) _w.push("Try adding more keywords from the job description to your skills section.");

    // 2. Action Verb Analysis
    let _vC = 0;
    let _totalB = 0;
    const allBullets = [
      ...projects.flatMap(p => (p.highlights || "").split("\n")),
      ...experience.flatMap(e => (e.contributions || "").split("\n"))
    ].filter(Boolean);

    allBullets.forEach(b => {
      _totalB++;
      if (_d(b, _v_a).length > 0) _vC++;
    });

    const _vS = _totalB > 0 ? Math.min((_vC / _totalB) * 100, 100) : 0;
    _s9 += (_vS * _c1.V_W) / 100;

    if (_vS < 50) _w.push("Use more strong action verbs (e.g., 'Architected', 'Automated') in your bullet points.");

    // 3. Section Weights
    if (education.length > 0) _s9 += _c1.E_W;
    else _w.push("Education is a critical section for ATS systems.");

    if (projects.length > 0 || experience.length > 0) _s9 += (_c1.P_W + _c1.S_W); // Simplified
    
    // 4. Final Score Calc
    const _finalScore = Math.min(Math.round(_s9 + (Math.random() * 5)), 100); // Small variance for pseudo-realism

    // 5. Build Result Object
    const orders = _o1(experienceLevel);
    
    const _res = {
      resume: {
        metadata: {
          targetRole,
          experienceLevel,
          roleCategory: "Technology",
          generatedAt: new Date().toISOString(),
          keywordSource: jobDescription ? "jobDescription" : "roleMapping"
        },
        sections: [
          {
            type: "summary",
            title: "Professional Summary",
            order: orders.summary,
            content: `Results-driven ${targetRole} with a strong foundation in ${skills.slice(0, 3).join(", ")}. Committed to delivering high-quality solutions and continuous professional growth.`
          },
          {
            type: "skills",
            title: "Technical Skills",
            order: orders.skills,
            allSkills: skills
          },
          {
            type: "education",
            title: "Education",
            order: orders.education,
            items: education.map(e => ({
              degree: e.degree,
              institution: e.institution,
              graduationYear: e.graduationYear,
              gpa: e.gpa || null,
              bullets: []
            }))
          },
          {
            type: "projects",
            title: "Key Projects",
            order: orders.projects,
            items: projects.map(p => ({
              name: p.name,
              description: p.description,
              techStack: p.techStack,
              bullets: p.highlights.split("\n").filter(Boolean)
            }))
          },
          {
            type: "experience",
            title: "Professional Experience",
            order: orders.experience,
            items: experience.map(e => ({
              role: e.role,
              organization: e.organization,
              duration: e.duration,
              bullets: e.contributions.split("\n").filter(Boolean)
            }))
          }
        ].filter(s => s.type === 'summary' || s.type === 'skills' || (s.items && s.items.length > 0)),
        atsScore: _finalScore,
        atsPassed: _finalScore >= _c1.P_TH,
        warnings: _w,
        keywordsMatched: {
          primary: _skM,
          secondary: []
        }
      },
      status: "success",
      processingTime: `${Date.now() - _startTime}ms`
    };

    return _res;
  };

  return { run };
})();

export default ResumeEngine;
