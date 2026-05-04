import React, { createContext, useContext, useState, useEffect } from 'react';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('smartsure_notifications');
    return saved ? JSON.parse(saved) : [
      {
        id: 1,
        title: 'Welcome to SmartSure!',
        message: 'Explore our wide range of insurance policies and protect your future.',
        time: new Date().toISOString(),
        read: false,
        type: 'info'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('smartsure_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = (notif) => {
    setNotifications(prev => [
      {
        id: Date.now(),
        time: new Date().toISOString(),
        read: false,
        ...notif
      },
      ...prev
    ]);
  };

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      addNotification, 
      markAsRead, 
      markAllAsRead, 
      clearNotifications,
      unreadCount: notifications.filter(n => !n.read).length
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
