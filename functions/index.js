/**
 * Firebase Cloud Functions Entry Point
 * ATS Resume Generator API
 *
 * Single HTTPS endpoint for resume generation
 * Region: us-central1
 * Runtime: Node.js 16 (Gen 1 – Spark compatible)
 */

const functions = require("firebase-functions");
const cors = require("cors");

const { validateInput } = require("./validators/inputValidator");
const { handleResumeGeneration } = require("./processResumeRequest");

// Initialize CORS middleware
const corsHandler = cors({ origin: true });

/**
 * Generate ATS-Optimized Resume
 * POST /processResumeRequest
 */
exports.processResumeRequest = functions
    .region("us-central1")
    .https.onRequest((req, res) => {
        corsHandler(req, res, () => {
            // Handle preflight
            if (req.method === "OPTIONS") {
                return res.status(204).send("");
            }

            if (req.method !== "POST") {
                return res.status(405).json({
                    status: "error",
                    error: "Method not allowed. Use POST."
                });
            }

            try {
                const startTime = Date.now();
                const requestData = req.body;

                // Validate input
                const validation = validateInput(requestData);

                if (!validation.isValid) {
                    return res.status(400).json({
                        status: "error",
                        error: "Validation failed",
                        errors: validation.errors
                    });
                }

                // Process resume request (pure logic)
                const result = handleResumeGeneration(requestData);

                const totalTime = Date.now() - startTime;
                console.log(`Resume generated in ${totalTime}ms`);

                return res.status(200).json({
                    ...result,
                    processingTime: `${totalTime}ms`
                });

            } catch (error) {
                console.error("Error generating resume:", error);

                return res.status(500).json({
                    status: "error",
                    error: "Internal server error",
                    message: error.message || "Unexpected error occurred"
                });
            }
        });
    });

/**
 * Health check endpoint
 * GET /healthCheck
 */
exports.healthCheck = functions
    .region("us-central1")
    .https.onRequest((req, res) => {
        corsHandler(req, res, () => {
            res.status(200).json({
                status: "healthy",
                timestamp: new Date().toISOString(),
                version: "1.0.0"
            });
        });
    });
