import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyCAoEcN9I9IugxmAWdSWspCn3sKw82P2ug",
    authDomain: "resumeforge-14301.firebaseapp.com",
    projectId: "resumeforge-14301",
    storageBucket: "resumeforge-14301.appspot.com",
    messagingSenderId: "428142862932",
    appId: "1:428142862932:web:ad0ad104674a0be4e843c1"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
