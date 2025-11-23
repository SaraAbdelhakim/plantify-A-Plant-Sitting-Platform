import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import {
  createNotification,
  listenUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../firebase/notification.js";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // subscribe to current user's notifications
  useEffect(() => {
    if (!currentUser?.uid) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = listenUserNotifications(currentUser.uid, (items) => {
      setNotifications(items);
      setLoading(false);
    });

    return () => unsubscribe?.();
  }, [currentUser?.uid]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // exposed actions
  const markAsRead = async (id) => {
    if (!currentUser?.uid || !id) return;
    await markNotificationRead(currentUser.uid, id, true);
  };

  const markAllAsRead = async () => {
    if (!currentUser?.uid) return;
    await markAllNotificationsRead(currentUser.uid);
  };

  const removeNotification = async (id) => {
    if (!currentUser?.uid || !id) return;
    await deleteNotification(currentUser.uid, id);
  };

  const value = {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
