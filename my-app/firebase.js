
import { initializeApp } from "firebase/app";
import { getFirestore, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAVgm3Ym8G2Bj9l6OAK0Yp3bCag70U29bM",
    authDomain: "my-app-39431.firebaseapp.com",
    projectId: "my-app-39431",
    storageBucket: "my-app-39431.firebasestorage.app",
    messagingSenderId: "695545104977",
    appId: "1:695545104977:web:f0f405cfc23efbe6634670"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db, serverTimestamp };
