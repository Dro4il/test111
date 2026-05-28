# PWA «ФИО → CRM»

Минимальный PWA без сборки и зависимостей: пользователь вводит ФИО, приложение отправляет данные в CRM по вебхуку. Если сети нет или вебхук недоступен — запрос сохраняется в офлайн‑очередь и будет отправлен автоматически при появлении интернета.

## Как подключить CRM

Открой `crm-config.js` и укажи URL вебхука:

- `window.CRM_WEBHOOK_URL = "https://...";`

Подойдут:
- Webhook Bitrix24/amoCRM/HubSpot (если они принимают JSON)
- Make / Zapier catch‑hook
- Свой бэкенд‑endpoint (рекомендуется, если нужен секрет/токен)

Payload (пример) показан на странице.

## Локальный запуск

Нужен любой локальный HTTP‑сервер (важно: **не** открывать `index.html` двойным кликом, иначе Service Worker не включится).

Варианты:

### Python
```bash
cd z:\pwa-fio-crm
python -m http.server 5173
```

### PHP
```bash
cd z:\pwa-fio-crm
php -S localhost:5173
```

Открой в браузере `http://localhost:5173/`.

## PWA установка

В Chrome/Edge: меню → **Установить приложение** / **Добавить на главный экран**.

## Загрузка на GitHub

### Вариант 1 — через сайт (без Git)

1. Зайди на [github.com](https://github.com) → **New repository**
2. Имя, например: `pwa-fio-crm` → **Create repository**
3. **Add file** → **Upload files**
4. Перетащи всю папку `z:\pwa-fio-crm` (все файлы проекта)
5. **Commit changes**

### Вариант 2 — через Git (в терминале)

Установи [Git for Windows](https://git-scm.com/download/win), затем:

```powershell
cd z:\pwa-fio-crm
git init
git add .
git commit -m "Initial commit: PWA form FIO + phone + resume"
git branch -M main
git remote add origin https://github.com/ТВОЙ_ЛОГИН/pwa-fio-crm.git
git push -u origin main
```

Перед `git push` создай пустой репозиторий на GitHub с тем же именем.

