/* eslint-disable no-undef */
// Firebase Cloud Messaging background push service worker.
// Configuration is passed at runtime via query params or postMessage from the Admin dashboard.

self.addEventListener('push', (event) => {
  if (!event.data) return;
  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { notification: { title: 'Suite Notification', body: event.data.text() } };
  }

  const title = payload.notification?.title || 'New Studio Enquiry';
  const body = payload.notification?.body || 'A new enquiry arrived in the DI suite.';
  const targetUrl = payload.data?.url || '/admin/enquiries';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag: payload.data?.enquiryId || 'suite-enquiry',
      data: { url: targetUrl }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/admin/enquiries';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes('/admin') && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
