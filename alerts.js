"use strict";
const alertURL = "https://parenting-alerts.biancaandradabusiness.workers.dev/subscribe";
const pushKey = "BHzjU8BZUV5rx158KHly0NiBHLDYq8JqLl-o8BQ_ZxHzIM5cgyk1MW96dPEx0V4IXz1173GPG5jMQSRNaY-GKJU";
function alertsPanel() {
  const p = store.get("devicePush", {});
  const supported = "Notification" in window && "PushManager" in window && "serviceWorker" in navigator;
  return `<div class="box"><h3>🔔 ${L("Notifications", "Notificări")}</h3>
    ${supported ? `<form id="alertForm">
      <p><label><input type="checkbox" name="updates" ${p.updates ? "checked" : ""}> ${L("Library updates", "Actualizări ale bibliotecii")}</label></p>
      <p><label><input type="checkbox" name="daily" ${p.daily ? "checked" : ""}> ${L("Daily fun fact · 9 AM (Romania)", "Fun fact-ul zilei · 09:00 (ora României)")}</label></p>
      <p class="muted">${L("For this device only. Uncheck both and save to unsubscribe.", "Doar pe acest dispozitiv. Pentru dezabonare, debifează ambele și salvează.")}</p>
      <button class="btn ghost" type="submit">${L("Save notifications", "Salvează notificările")}</button>
      <span role="status"></span></form>` : `<p>${L("Push unavailable here. On iPhone, use Safari → Share → Add to Home Screen, then open the app from its icon.", "Notificările nu sunt disponibile aici. Pe iPhone, din Safari alege Partajează → Adaugă pe ecranul principal, apoi deschide aplicația din pictogramă.")}</p>`}
    </div>`;
}
async function saveAlerts(sub, daily, updates) {
  const result = await fetch(alertURL, {method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({sub, lang:LANG, daily, updates})});
  if (!result.ok) throw Error("Subscription failed");
  store.set("devicePush", {daily, updates, lang:LANG});
}
document.addEventListener("submit", async e => {
  const form = e.target;
  if (form.id !== "alertForm") return;
  e.preventDefault();
  const daily = form.elements.daily.checked, updates = form.elements.updates.checked;
  const status = form.querySelector("[role=status]"), button = form.querySelector("button");
  button.disabled = true;
  status.textContent = "…";
  try {
    if ((daily || updates) && await Notification.requestPermission() !== "granted") {
      status.textContent = L("Allow notifications in browser settings.", "Permite notificările în setările browserului.");
      return;
    }
    await navigator.serviceWorker.register("./sw.js");
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (daily || updates) {
      sub ||= await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:pushKey});
      await saveAlerts(sub, daily, updates);
    } else {
      if (sub) { await saveAlerts(sub, false, false); await sub.unsubscribe(); }
      store.set("devicePush", {});
    }
    status.textContent = L("Saved", "Salvat");
  } catch {
    status.textContent = L("Couldn’t save. Try again.", "Nu s-a putut salva. Reîncearcă.");
  } finally { button.disabled = false; }
});
addEventListener("load", async () => {
  const p = store.get("devicePush", {});
  if (!(p.daily || p.updates) || !navigator.serviceWorker) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) store.set("devicePush", {});
    else if (p.lang !== LANG) await saveAlerts(sub, p.daily, p.updates);
  } catch { /* Retry language sync on next visit. */ }
});
