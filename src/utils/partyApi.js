import {
  Timestamp,
  arrayUnion,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'

const MAX_BALLS = 100
const DELETE_BATCH = 300

// 監聽某一天（day 是當天凌晨的毫秒數）最新的 100 則訊息，回傳停止監聽的函式
export function subscribeMessages(day, onMessages, onError) {
  const latest = query(
    collection(db, 'messages'),
    where('createdAt', '>=', Timestamp.fromMillis(day)),
    orderBy('createdAt', 'desc'),
    limit(MAX_BALLS),
  )
  return onSnapshot(
    latest,
    (snapshot) => onMessages(snapshot.docs.map((d) => ({ id: d.id, text: d.data().text, mood: d.data().mood }))),
    onError,
  )
}

// 送出訊息，並記在自己今天的發言紀錄。訊息本身不含任何使用者資訊
// sentToday：今天是否已經發過訊息，還沒發過就用新的紀錄蓋掉前一天的
export function sendMessage({ uid, day, sentToday, text, mood }) {
  const message = doc(collection(db, 'messages'))
  const batch = writeBatch(db)
  batch.set(message, { text, mood, createdAt: serverTimestamp() })
  batch.set(
    doc(db, 'users', uid),
    { partyDay: Timestamp.fromMillis(day), myMessageIds: sentToday ? arrayUnion(message.id) : [message.id] },
    { merge: true },
  )
  return batch.commit()
}

// 刪除今天以前的訊息
export async function deleteOldMessages(day) {
  const old = query(collection(db, 'messages'), where('createdAt', '<', Timestamp.fromMillis(day)), limit(DELETE_BATCH))
  let count
  do {
    const snapshot = await getDocs(old)
    count = snapshot.size
    if (count === 0) return
    const batch = writeBatch(db)
    snapshot.docs.forEach((d) => batch.delete(d.ref))
    await batch.commit()
  } while (count === DELETE_BATCH)
}
