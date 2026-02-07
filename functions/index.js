const functions = require('firebase-functions');
const cors = require('cors')({ origin: true });
const { handleResumeGeneration } = require('./processResumeRequest');

/**
 * processResume - Gen-1 Cloud Function
 * Handles ATS resume generation logic.
 */
exports.processResume = functions.region('us-central1').https.onRequest((req, res) => {
    return cors(req, res, async () => {
        // Handle CORS preflight
        if (req.method === 'OPTIONS') {
            res.status(204).send('');
            return;
        }

        if (req.method !== 'POST') {
            res.status(405).json({
                status: 'error',
                error: 'Method not allowed. Use POST.'
            });
            return;
        }

        try {
            const startTime = Date.now();
            const data = req.body;

            // Basic validation
            if (!data.targetRole || !data.experienceLevel || !data.skills) {
                res.status(400).json({
                    status: 'error',
                    error: 'Missing required fields'
                });
                return;
            }

            const result = handleResumeGeneration(data);
            const totalTime = Date.now() - startTime;

            res.status(200).json({
                ...result,
                processingTime: `${totalTime}ms`
            });

        } catch (error) {
            console.error('Error in processResume:', error);
            res.status(500).json({
                status: 'error',
                error: 'Internal server error',
                message: error.message
            });
        }
    });
});
