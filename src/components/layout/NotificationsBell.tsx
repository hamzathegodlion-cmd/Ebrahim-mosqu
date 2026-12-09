import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { pickLocalized } from '../../i18n/translations';
import { markNotificationRead } from '../../lib/firestoreService';

export function NotificationsBell() {
  const { language, t, notifications, unreadNotifications } = useApp();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={t.common.notifications}
        className="relative p-2 rounded-lg border border-[#E5EDE8] text-[#172B24] hover:bg-[#F8FBF9] transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
      >
        <Bell className="w-4 h-4" />
        {unreadNotifications > 0 && (
          <span className="absolute -top-1 -end-1 px-1.5 min-w-[18px] h-[18px] rounded-full bg-[#087A50] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
            {unreadNotifications}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 mt-2 w-80 max-w-[90vw] bg-white border border-[#E5EDE8] rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5EDE8] bg-[#F8FBF9] flex items-center justify-between">
            <span className="text-sm font-semibold text-[#064E3B]">
              {t.common.notifications}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-[#6B7C72] hover:text-[#172B24] cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[#E5EDE8]">
            {notifications.length === 0 ? (
              <p className="p-4 text-xs text-[#6B7C72] text-center">
                {t.common.noNotifications}
              </p>
            ) : (
              notifications.slice(0, 12).map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 text-start ${n.isRead ? 'bg-white' : 'bg-[#E9F7EF]/45'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#172B24]">
                      {pickLocalized(language, n.titleAm, n.titleEn, n.titleAr)}
                    </p>
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => void markNotificationRead(n.id)}
                        title={t.common.markRead}
                        className="text-[#087A50] hover:text-[#064E3B] shrink-0 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {(n.bodyAm || n.bodyEn || n.bodyAr) && (
                    <p className="text-xs text-[#6B7C72] mt-1">
                      {pickLocalized(language, n.bodyAm, n.bodyEn, n.bodyAr)}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
