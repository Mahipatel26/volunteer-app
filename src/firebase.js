import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCVxHV3XllaSMAXTNFMzfVhwiYA_fpeHww",
  authDomain: "volunteer-app-26da3.firebaseapp.com",
  projectId: "volunteer-app-26da3",
  storageBucket: "volunteer-app-26da3.firebasestorage.app",
  messagingSenderId: "303679638033",
  appId: "1:303679638033:web:f70d79c9aa59d08fabffb0"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);