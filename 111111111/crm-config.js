// Заполни URL вебхука твоей CRM (Bitrix24/amoCRM/HubSpot/Make/Zapier/свой бэкенд).
// Пример: https://hooks.zapier.com/hooks/catch/XXXX/YYYY/
// ВАЖНО: если вебхук требует секрет/токен — лучше проксировать через свой бэкенд, а не хранить его в клиенте.
window.CRM_WEBHOOK_URL = "";

// Необязательные поля: источник/теги и т.п. (добавятся в payload).
window.CRM_SOURCE = "pwa-fio-form";
