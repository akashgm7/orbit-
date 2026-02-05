const admin = require('firebase-admin');
const dotenv = require('dotenv');

dotenv.config();

// Initialize Firebase Admin
// Expects GOOGLE_APPLICATION_CREDENTIALS env var to be set 
// OR specific service account params in .env for development
const initializeFirebase = () => {
    try {
        if (!admin.apps.length) {
            // If manual credentials are provided in env (Alternative to key file path)
            if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
                admin.initializeApp({
                    credential: admin.credential.cert({
                        projectId: process.env.FIREBASE_PROJECT_ID,
                        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                        // Handle private key newlines
                        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
                    })
                });
            } else {
                // Fallback to GOOGLE_APPLICATION_CREDENTIALS or default method
                admin.initializeApp({
                    credential: admin.credential.applicationDefault()
                });
            }
            console.log('Firebase Admin Initialized');
        }
    } catch (error) {
        console.error('Firebase Admin Initialization Error:', error);
        process.exit(1);
    }
};

// Initialize immediately since we moved dotenv.config() to top of index.js
initializeFirebase();

const db = admin.firestore();
const auth = admin.auth();

module.exports = { initializeFirebase, db, auth, admin };
