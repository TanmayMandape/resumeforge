export default {
    async fetch(request) {
        if (request.method === "OPTIONS") {
            return new Response(null, {
                headers: {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Methods": "POST, OPTIONS",
                    "Access-Control-Allow-Headers": "Content-Type"
                }
            });
        }

        if (request.method !== "POST") {
            return new Response("Method Not Allowed", { status: 405 });
        }

        try {
            const body = await request.json();

            if (!body.targetRole || !body.experienceLevel || !Array.isArray(body.skills)) {
                return new Response(JSON.stringify({
                    status: "error",
                    message: "Invalid input: targetRole, experienceLevel, and skills (array) are required."
                }), {
                    status: 400,
                    headers: {
                        "Content-Type": "application/json",
                        "Access-Control-Allow-Origin": "*"
                    }
                });
            }

            // Construct schema-compliant response for the frontend
            const response = {
                status: "success",
                processingTime: "150ms",
                resume: {
                    metadata: {
                        targetRole: body.targetRole,
                        experienceLevel: body.experienceLevel,
                        roleCategory: "Software Engineering",
                        generatedAt: new Date().toISOString(),
                        keywordSource: "roleMapping"
                    },
                    sections: [
                        {
                            type: "summary",
                            title: "Professional Summary",
                            subtitle: null,
                            order: 0,
                            content: `Results-oriented ${body.targetRole} with expertise in ${body.skills.slice(0, 3).join(', ')}. ATS-optimized summary for career advancement.`
                        },
                        {
                            type: "skills",
                            title: "Technical Skills",
                            subtitle: null,
                            order: 1,
                            allSkills: body.skills
                        }
                    ],
                    atsScore: 82,
                    atsPassed: true,
                    warnings: [],
                    keywordsMatched: {
                        primary: body.skills.slice(0, 5),
                        secondary: []
                    }
                }
            };

            return new Response(JSON.stringify(response), {
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                }
            });
        } catch (err) {
            return new Response(JSON.stringify({
                status: "error",
                message: "Internal Server Error: " + err.message
            }), {
                status: 500,
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                }
            });
        }
    }
};
