import { db } from "../config/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

/**
 * Collection path: /users/{userId}/notifications
 */
const userNotificationsCol = (userId) =>
  collection(db, "users", userId, "notifications");

/**
 * Create a notification for a user.
 * 
 * @param {string} userId - recipient user id
 * @param {Object} data - { type, title, message, link, data }
 * Required fields: type, title
 */
export async function createNotification(userId, data) {
  if (!userId || !data || !data.type || !data.title) return null;

  const payload = {
    type: data.type,
    title: data.title,
    message: data.message || "",
    link: data.link || "",
    data: data.data || {},           // extra identifiers (bookingId, requestId, etc.)
    isRead: false,
    createdAt: serverTimestamp(),
  };
  const ref = await addDoc(userNotificationsCol(userId), payload);
  return ref.id;
}

/**
 * Realtime subscription for a user's notifications.
 * Sorted newest first. Pass a callback to receive an array on every change.
 *
 * @param {string} userId
 * @param {(notifs: Array<Object>) => void} callback
 * @param {Object} opts  { onlyUnread?: boolean, limitTo?: number }
 * @returns {() => void} unsubscribe function
 */
export function listenUserNotifications(userId, callback, opts = {}) {
  if (!userId) return () => {};

  const constraints = [orderBy("createdAt", "desc")];
  if (opts.onlyUnread) constraints.unshift(where("isRead", "==", false));
  if (opts.limitTo) constraints.push(limit(opts.limitTo));

  const q = query(userNotificationsCol(userId), ...constraints);
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(items);
  });
}

/**
 * Mark a single notification as read/unread
 */
export async function markNotificationRead(userId, notifId, isRead = true) {
  if (!userId || !notifId) return;
  const ref = doc(db, "users", userId, "notifications", notifId);
  await updateDoc(ref, { isRead });
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllNotificationsRead(userId) {
  if (!userId) return;
  const q = query(userNotificationsCol(userId), where("isRead", "==", false));
  const snap = await getDocs(q);
  const ops = snap.docs.map((d) => updateDoc(d.ref, { isRead: true }));
  await Promise.all(ops);
}

/**
 * Delete a single notification
 */
export async function deleteNotification(userId, notifId) {
  if (!userId || !notifId) return;
  const ref = doc(db, "users", userId, "notifications", notifId);
  await deleteDoc(ref);
}
