import React, { useState, useRef, useEffect } from 'react';
import { Bell, Clock, Info, CheckCircle, Trash2 } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { formatDate } from '../../utils/helpers';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotifications } = useNotifications();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-white transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-[320px] bg-white dark:bg-slate-900 rounded-3xl shadow-3xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-slide-up z-[1000]">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Notifications</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{unreadCount} Unread Alerts</p>
            </div>
            <div className="flex gap-2">
              <button onClick={markAllAsRead} className="p-1.5 text-slate-400 hover:text-brand-600 transition-colors" title="Mark all as read">
                <CheckCircle size={16} />
              </button>
              <button onClick={clearNotifications} className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors" title="Clear all">
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <div className="max-h-[350px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <Bell size={24} className="mx-auto text-slate-200" />
                <p className="text-xs text-slate-400 font-medium italic">No new notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50 dark:divide-slate-800">
                {notifications.map((n) => (
                  <div 
                    key={n.id} 
                    onClick={() => markAsRead(n.id)}
                    className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group relative ${!n.read ? 'bg-brand-50/20 dark:bg-brand-900/10' : ''}`}
                  >
                    {!n.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-600" />}
                    <div className="flex gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        n.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-brand-50 text-brand-600'
                      }`}>
                        <Info size={16} />
                      </div>
                      <div className="space-y-1">
                        <div className={`text-xs font-bold leading-tight ${!n.read ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>
                          {n.title}
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2">{n.message}</p>
                        <div className="flex items-center gap-1 text-[8px] text-slate-300 font-bold uppercase tracking-widest pt-1">
                          <Clock size={10} /> {formatDate(n.time)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-3 bg-slate-50/50 dark:bg-slate-800/30 text-center">
              <button className="text-[10px] font-black text-brand-600 uppercase tracking-widest hover:underline">View All Alerts</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
