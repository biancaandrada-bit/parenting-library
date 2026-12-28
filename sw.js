self.addEventListener("push", event => {
  const {daily, lang} = event.data.json();
  const ro = lang === "ro";
  event.waitUntil(self.registration.showNotification(ro ? "Biblioteca Părinților" : "Parenting Library", {
    body: daily ? (ro ? "🐼 Știai că…? Descoperă curiozitatea zilei." : "🐼 Did you know? Discover today’s fun fact.")
      : (ro ? "Biblioteca a fost actualizată. Vezi ce e nou!" : "The library has been updated. See what’s new!"),
    tag: daily ? "daily" : "updates", icon: "./img/icon-192.png", data: {daily}
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const path = event.notification.data.daily ? "./#/fact/" : "./#/";
  event.waitUntil(clients.openWindow(new URL(path, self.registration.scope).href));
});
