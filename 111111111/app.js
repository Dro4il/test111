const STORAGE_KEY = "fio_queue_v1";

function nowIso() {
  return new Date().toISOString();
}

function fmtLocal(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function getWebhookUrl() {
  const url = (window.CRM_WEBHOOK_URL || "").trim();
  return url.length ? url : null;
}

function loadQueue() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveQueue(queue) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
}

function normalizeFio(value) {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\u00A0/g, " ");
}

function normalizePhone(value) {
  return value.trim().replace(/\u00A0/g, " ");
}

function normalizeUrl(value) {
  return value.trim().replace(/\u00A0/g, " ");
}

function isProbablyUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function buildPayload({ fio, phone, resumeUrl }) {
  return {
    fio,
    phone,
    resumeUrl: resumeUrl || null,
    source: window.CRM_SOURCE || "pwa-fio-form",
    userAgent: navigator.userAgent,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
    createdAt: nowIso(),
  };
}

async function postToWebhook(payload) {
  const url = getWebhookUrl();
  if (!url) {
    const err = new Error("CRM_WEBHOOK_URL is empty");
    err.code = "NO_WEBHOOK_URL";
    throw err;
  }

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    mode: "cors",
    keepalive: true,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(`Webhook HTTP ${res.status} ${res.statusText}` + (text ? `: ${text}` : ""));
    err.code = "HTTP_ERROR";
    throw err;
  }
}

async function flushQueue({ max = 25 } = {}) {
  if (!navigator.onLine) return;

  const queue = loadQueue();
  if (!queue.length) return;

  // Отправляем по одному (предсказуемо для CRM-вебхуков и чтобы не застрять на одном батче).
  let sent = 0;
  while (sent < max) {
    const item = queue[0];
    if (!item) break;

    try {
      await postToWebhook(item.payload);
    } catch (e) {
      // Если нет URL или сетевые проблемы — не удаляем из очереди.
      return;
    }

    queue.shift();
    sent += 1;
    saveQueue(queue);
  }
}

function enqueue(payload) {
  const queue = loadQueue();
  queue.push({ id: crypto?.randomUUID?.() || String(Date.now()), payload });
  saveQueue(queue);
}

function goToSuccessPage() {
  window.location.href = "./success.html";
}

async function onSubmit(e) {
  e.preventDefault();

  const fioInput = document.getElementById("fioInput");
  const phoneInput = document.getElementById("phoneInput");
  const resumeUrlInput = document.getElementById("resumeUrlInput");
  const submitBtn = document.getElementById("submitBtn");
  if (!fioInput || !phoneInput || !resumeUrlInput) return;

  const fio = normalizeFio(fioInput.value);
  const phone = normalizePhone(phoneInput.value);
  const resumeUrlRaw = normalizeUrl(resumeUrlInput.value);

  if (fio.length < 3) {
    fioInput.focus();
    return;
  }

  if (phone.length < 5) {
    phoneInput.focus();
    return;
  }

  const resumeUrl = resumeUrlRaw.length ? resumeUrlRaw : null;
  if (resumeUrl && !isProbablyUrl(resumeUrl)) {
    resumeUrlInput.focus();
    return;
  }

  const payload = buildPayload({ fio, phone, resumeUrl });

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Отправляю…";
  }

  // Пробуем отправить в CRM; если не вышло — сохраняем в очередь.
  try {
    await postToWebhook(payload);
  } catch {
    enqueue(payload);
  }

  void flushQueue();
  goToSuccessPage();
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol !== "http:" && location.protocol !== "https:") return;

  try {
    await navigator.serviceWorker.register("/service-worker.js");
  } catch {
    // SW не критичен для формы, просто без офлайна.
  }
}

function init() {
  window.addEventListener("online", () => void flushQueue());

  const form = document.getElementById("fioForm");
  form?.addEventListener("submit", onSubmit);

  void flushQueue();
  void registerServiceWorker();
}

init();
