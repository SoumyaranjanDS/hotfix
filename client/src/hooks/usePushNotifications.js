import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

export function usePushNotifications() {
  const supported = typeof window !== 'undefined' && 'Notification' in window;
  const [permission, setPermission] = useState(() =>
    supported ? Notification.permission : 'denied'
  );
  const [subscribed, setSubscribed] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supported) return;
    apiFetch('/api/push/status')
      .then((res) => {
        setSubscribed(Boolean(res.subscribed) && Notification.permission === 'granted');
      })
      .catch(() => {});
  }, [supported]);

  const togglePush = useCallback(
    async (nextOn) => {
      if (!supported) {
        setStatusMessage('Notifications are not supported in this browser.');
        return;
      }
      setBusy(true);
      setStatusMessage('');

      try {
        if (!nextOn) {
          if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            const sub = await reg?.pushManager?.getSubscription();
            if (sub) {
              await apiFetch('/api/push/unsubscribe', {
                method: 'POST',
                data: { endpoint: sub.endpoint },
              });
              await sub.unsubscribe();
            } else {
              await apiFetch('/api/push/unsubscribe', { method: 'POST', data: {} });
            }
          } else {
            await apiFetch('/api/push/unsubscribe', { method: 'POST', data: {} });
          }
          setSubscribed(false);
          return;
        }

        // Request browser permission if needed
        let currentPerm = Notification.permission;
        if (currentPerm === 'default') {
          currentPerm = await Notification.requestPermission();
        }
        setPermission(currentPerm);

        if (currentPerm !== 'granted') {
          setSubscribed(false);
          setStatusMessage(
            currentPerm === 'denied'
              ? 'Blocked in browser settings. Allow notifications to enable.'
              : 'Notification permission dismissed.'
          );
          return;
        }

        // Subscribe via Service Worker + VAPID when available
        const vapid = await apiFetch('/api/push/vapid-public-key');
        let subscriptionPayload = { endpoint: `browser-permission://${location.origin}`, keys: {} };

        if (vapid.enabled && vapid.publicKey && 'serviceWorker' in navigator) {
          let reg = await navigator.serviceWorker.getRegistration();
          if (!reg) {
            reg = await navigator.serviceWorker.register('/sw.js').catch(() => null);
          }
          const readyReg = await navigator.serviceWorker.ready.catch(() => reg);
          if (readyReg?.pushManager) {
            let sub = await readyReg.pushManager.getSubscription();
            if (!sub) {
              sub = await readyReg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(vapid.publicKey),
              });
            }
            const json = sub.toJSON();
            subscriptionPayload = {
              endpoint: json.endpoint,
              keys: json.keys || {},
            };
          }
        }

        await apiFetch('/api/push/subscribe', {
          method: 'POST',
          data: subscriptionPayload,
        });
        setSubscribed(true);
        setStatusMessage('Push reminders enabled!');
      } catch {
        setStatusMessage('Could not update notification settings.');
      } finally {
        setBusy(false);
      }
    },
    [supported]
  );

  const sendTestPush = useCallback(async () => {
    setBusy(true);
    setStatusMessage('');
    try {
      const res = await apiFetch('/api/push/test', { method: 'POST' });
      if (res.sent > 0) {
        setStatusMessage('Test notification sent!');
      } else {
        setStatusMessage('No active browser push subscription found.');
      }
    } catch {
      setStatusMessage('Failed to send test notification.');
    } finally {
      setBusy(false);
    }
  }, []);

  return {
    supported,
    permission,
    subscribed,
    busy,
    statusMessage,
    togglePush,
    sendTestPush,
  };
}
