# Второй этап: контакт и запросы

Scope: AUD-01/06/07/08, контактная часть AUD-09. Без публикации и реальных заявок.
Рабочие company contacts не менялись. Все ответы обработчика — локальный mock.

- `before-browser.json`: повторное воспроизведение нулевого числа путешественников,
  stale summary, потерянной aria-describedby подсказки и disabled кнопки после Back.
  Исходная копия сохранена в `workspaces.json` → `before`; исправления тестируются отдельно.
- `configured-build.log`, `unavailable-build.log`, `direct-build.log`: три полные
  изолированные сборки, каждая с финальным HTML/SEO аудитом, без SKIP_AUDIT.
  Configured — clean; unavailable — четыре thin-content warnings после удаления
  ложных обещаний; direct fixture — одно прежнее thin-content warning RU. Ошибок нет.
- `browser-results.json`, `browser-check.log`: нативная отправка, email-only contract,
  required/invalid fields, integer 1–30, hints/focus, summary, 303/400/503/обрыв сети,
  double-submit guard, реальный BFCache Back/retry, все contact language links,
  invalid tour slug, keyboard, 320/390/1440 form reflow, axe формы — 0 violations,
  native no-JS validation/POST, три contact states в четырёх языках.
- Chrome при разрыве сокета сам сделал четыре попытки native POST. Frontend event
  один; дедупликация обработки и подтверждение доставки требуют внешнего handler.
- `contact-*.png`, `unavailable-390.png`, `direct-390.png`: визуальные evidence.
  Direct contacts — синтетические значения только во временной копии, никогда
  не публиковались и не использовались для связи.
- `typecheck.log`: 110 файлов, 0 errors / 0 warnings / 1 прежний hint.
- `lint-project.log`: lint проекта без старых audit-evidence — pass.
- `build-config-tests.log`: 25 проверок первого этапа продолжают проходить.

Команды (Node 22.23.2, pnpm 12.4.1; Chrome 153):

```sh
pnpm run typecheck
pnpm exec eslint . --ignore-pattern 'audit-evidence/**'
pnpm run check:build-config
# В изолированной копии; никакого настоящего endpoint:
SITE_URL=http://127.0.0.1:4350 PUBLIC_ENQUIRY_ENDPOINT=/mock-enquiry pnpm run build
# Для двух дополнительных states передать paths к их уже собранным fixtures:
ENQUIRY_UNAVAILABLE_DIST=/path/to/unavailable/dist \
ENQUIRY_DIRECT_DIST=/path/to/direct/dist \
pnpm run check:enquiry -- /path/to/configured/dist /path/to/evidence
```

В сессии browser harness запускался эквивалентным `node scripts/check-enquiry.mjs`.
Он использует существующий puppeteer-core из Lighthouse toolchain, локальный HTTP
server и блокировку внешнего DNS. Сохраняемый POST содержит только synthetic test
values; реальные сообщения не отправляются. Если form action отличается от exact
loopback mock, тест отказывается отправлять.

Общий lint/format по-прежнему включает прежние неформатированные/неисправные
материалы исходного аудита и два `karkara.md`; они не исправлялись в этом этапе.
Все изменения первого этапа сохранены. Production handler, server validation,
private recipient routing, публичные fallback contacts, delivery/autoresponder,
production SITE_URL и бизнес-пределы требуют подтверждения. Frontend проверен;
**реальная inquiry flow не production-ready**.

Подробности и статусы: [SITE_AUDIT.md](../../SITE_AUDIT.md),
[контракт](../../docs/enquiry-setup.md).
