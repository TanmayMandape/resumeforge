const { validateInput } = require('./lib/validators/inputValidator');
const { handleResumeGeneration } = require('./lib/processResumeRequest');

export default async function handler(req, res) {
    // CORS configuration
    res.setHeader('Access-Control-Allow-Credentials', true)
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT')
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    )

    // Handle preflight
    if (req.method === 'OPTIONS') {
        res.status(200).end()
        return
    }

    if (req.method !== 'POST') {
        return res.status(405).json({
            status: 'error',
            error: 'Method not allowed. Use POST.'
        });
    }

    try {
        const startTime = Date.now();
        const requestData = req.body;

        // Validate input
        const validation = validateInput(requestData);

        if (!validation.isValid) {
            return res.status(400).json({
                status: 'error',
                error: 'Validation failed',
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
        console.error('Error generating resume:', error);

        return res.status(500).json({
            status: 'error',
            error: 'Internal server error',
            message: error.message || 'Unexpected error occurred'
        });
    }
}
