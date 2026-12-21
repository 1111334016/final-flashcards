import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// 這段設定公開是正常的，資料安全由 firestore.rules 負責
const firebaseConfig = {
  apiKey: 'AIzaSyDlsgWKLbfySW8fOqwo3d4k-ExLc_vzhwE',
  authDomain: 'final-flashcards-295c2.firebaseapp.com',
  projectId: 'final-flashcards-295c2',
  storageBucket: 'final-flashcards-295c2.firebasestorage.app',
  messagingSenderId: '538439781360',
  appId: '1:538439781360:web:54637708de96a548ff2b35',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
