import { doc, getDoc, setDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

export interface UserProfile {
    email: string | null;
    createdAt: any;
    lastLogin: any;
    paymentStatus: boolean;
    resumeCount: number;
}

/**
 * Creates or updates user record in Firestore after successful authentication.
 * Follows Spark plan requirements: no backend, structure limited to metadata.
 */
export async function syncUserRecord(uid: string, email: string | null) {
    try {
        const userRef = doc(db, "users", uid);
        const userDoc = await getDoc(userRef);

        if (!userDoc.exists()) {
            console.log("Creating new user document");
            // New user: Create document with full metadata
            const profile: UserProfile = {
                email: email,
                createdAt: serverTimestamp(),
                lastLogin: serverTimestamp(),
                paymentStatus: false,
                resumeCount: 0
            };
            await setDoc(userRef, profile);
        } else {
            console.log("Updating existing user document");
            // Existing user: Update only the last login timestamp
            await updateDoc(userRef, {
                lastLogin: serverTimestamp()
            });

            // Premium status is now managed server-side via Supabase
            const data = userDoc.data();
            if (data.isPremiumUser === true) {
                // No client-side state to set; backend handles premium verification.
            }
        }
    } catch (error) {
        console.error("Error in syncUserRecord:", error);
        throw error; // Re-throw to handle in the component
    }
}
