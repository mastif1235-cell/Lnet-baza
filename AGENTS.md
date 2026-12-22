# LNET BAZA — карта проекта

Это самостоятельный PWA. Работай из корня этого репозитория; не путай его с актуальным Майстер-Трекером и не переноси туда изменения автоматически.

## Где искать код
- `index.html` — UI, экраны, статические скрипты и порядок загрузки; `styles.css` — темы и оформление; `app.js` — состояние, синхронизация, навигация, заявки, калькулятор, смены, настройки, запуск.
- `js/ticket-form-domain.js`, `js/tickets-render.js`, `js/address-render.js` — формы/списки заявок и адреса. `js/calculator-render.js`, `js/finance-utils.js`, `js/shift-utils.js`, `js/report-utils.js`, `js/shift-render.js`, `js/calendar-stats-render.js`, `js/naryad-render.js` — расчёты, смены, отчёты, наряды. `js/settings-render.js`, `js/settings-catalog-bindings.js`, `js/settings-local-lists-bindings.js` — настройки.
- `js/ticket-storage.js`, `js/photo-storage.js`, `js/backup-storage.js`, `js/ticket-state-storage.js`, `js/local-state-storage.js` — локальные данные; `js/apps-script-reference.js` — справочный Apps Script; `js/security-lock.js`, `js/security-qr.js`, `js/security-telegram.js`, `js/security-backup-encryption.js`, `js/security-backup-vault*.js` — защита и резервирование.
- `sw.js` — offline-кеш и список CORE_ASSETS; `manifest.json` — установка PWA; `dogovor-secure.html`, `d.html`, `qrcode.js` — отдельные HTML/QR-ресурсы.

## Правила работы
- Не изменяй реальные заявки, фотографии, смены, настройки, ключи, рабочие Google Sheets или Telegram. Не очищай пользовательские базы; сохраняй совместимость ID и резервных копий.
- Проверяй локально через HTTP только затронутые сценарии на вымышленных данных; изменения хранения/кеша проверяй также после перезапуска, без сети и при обновлении. Порядок скриптов в index.html и CORE_ASSETS в sw.js должны совпадать с фактическим runtime. При рабочем релизе согласуй APP_VERSION/фактический модуль версии с CACHE_NAME.
- GitHub Actions не запускай; релиз, публикация и изменение внешних сервисов только после отдельного разрешения владельца.
- При каждой правке сверяй эту карту; в том же изменении обновляй её, если изменились пути, ответственность модулей, форматы данных, проверки или релизный процесс. Не дублируй историю изменений и не читай соседние проекты без необходимости.
