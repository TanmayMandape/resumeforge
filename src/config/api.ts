/**
 * API Configuration
 * 
 * This file manages the API endpoint configuration for the ATS Resume Generator.
 * Switch between local development (Firebase Emulator) and production (Firebase Hosting).
 */

// =====================================================
// ENVIRONMENT CONFIGURATION
// =====================================================

/**
 * Set to 'development' for local Firebase Emulator
 * Set to 'production' for deployed Firebase Functions
 * 
 * For local development:
 * 1. Run: cd functions && firebase emulators:start --only functions
 * 2. Keep ENVIRONMENT as 'development'
 * 
 * For production:
 * 1. Deploy: firebase deploy --only functions
 * 2. Change ENVIRONMENT to 'production'
 * 3. Update FIREBASE_PROJECT_ID with your actual project ID
 */
const ENVIRONMENT: 'development' | 'production' = 'development';

// =====================================================
// PROJECT CONFIGURATION
// =====================================================

/**
 * Your Firebase Project ID
 * Update this with your actual Firebase project ID from Firebase Console
 */
const FIREBASE_PROJECT_ID = 'ats-resume-generator';

/**
 * Firebase Functions Region
 * Default: us-central1 (as specified in backend)
 */
const FIREBASE_REGION = 'us-central1';

// =====================================================
// ENDPOINT URLS
// =====================================================

/**
 * Local development endpoint (Firebase Emulator)
 * Default emulator port is 5002
 */
const LOCAL_ENDPOINT = `http://localhost:5002/${FIREBASE_PROJECT_ID}/${FIREBASE_REGION}`;

/**
 * Production endpoint (Deployed Firebase Functions)
 */
const PRODUCTION_ENDPOINT = `https://${FIREBASE_REGION}-${FIREBASE_PROJECT_ID}.cloudfunctions.net`;

// =====================================================
// EXPORTED CONFIGURATION
// =====================================================

/**
 * Current API base URL based on environment
 */
export const API_BASE_URL = ENVIRONMENT === 'development' ? LOCAL_ENDPOINT : PRODUCTION_ENDPOINT;

/**
 * Full endpoint for resume generation
 */
export const GENERATE_RESUME_ENDPOINT = `${API_BASE_URL}/processResumeRequest`;

/**
 * Health check endpoint
 */
export const HEALTH_CHECK_ENDPOINT = `${API_BASE_URL}/healthCheck`;

/**
 * Current environment
 */
export const IS_DEVELOPMENT = ENVIRONMENT === 'development';

/**
 * Request timeout in milliseconds
 */
export const REQUEST_TIMEOUT = 30000; // 30 seconds

export default {
    API_BASE_URL,
    GENERATE_RESUME_ENDPOINT,
    HEALTH_CHECK_ENDPOINT,
    IS_DEVELOPMENT,
    REQUEST_TIMEOUT,
    FIREBASE_PROJECT_ID,
    FIREBASE_REGION
};
