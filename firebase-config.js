import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

const firebaseConfig = {
    apiKey: "AIzaSyAB64-a15z4jupjVc5BQoT_FYtprTNTbn4",
    authDomain: "portfolio-admin-515c7.firebaseapp.com",
    projectId: "portfolio-admin-515c7",
    storageBucket: "portfolio-admin-515c7.firebasestorage.app",
    messagingSenderId: "929292795101",
    appId: "1:929292795101:web:47f57d056a2e4a1bc56f34"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);