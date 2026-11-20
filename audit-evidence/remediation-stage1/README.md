# Первый этап исправлений — 22.09.2026

Scope: AUD-10/11/12. Полные выводы и ограничения — в [SITE_AUDIT.md](../../SITE_AUDIT.md).

Среда: macOS, Node **22.23.2**, pnpm **12.4.1**, существующие зависимости.
Node взят из `/usr/local/opt/node@22/bin`, pnpm — из локального Corepack cache
`/Users/tosyak/.cache/node/corepack/v1/pnpm/12.4.1/pnpm-native`.
Ни lockfile, ни версии зависимостей не менялись. Netlify/Node 24 не запускался.

## Воспроизведение до исправлений

Исходники скопированы во временные `baseline` и `исходная копия`; корень указан
в [workspaces.json](workspaces.json). Установка зависимостей использовала уже
имеющийся `node_modules`. В первом параллельном запуске столкнулся общий Vite
cache; сборка с кириллицей повторена последовательно и воспроизвела именно
ошибку URL-кодированного файлового пути. Последующие полные сборки последовательны.

| Команда в соответствующей копии                                                                                                                    | Результат                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `SITE_URL=https://audit.invalid pnpm run build` в `исходная копия`                                                                                 | exit 1, ENOENT `%D0%...%20.../dist/_redirects`; [лог](before-spaces.log) |
| `CONTEXT=production pnpm run build`, без SITE_URL в `baseline`                                                                                     | exit 0, canonical `https://example.com/`; [лог](before-production.log)   |
| `pnpm run check:redirects` после baseline build                                                                                                    | exit 1, три цели 404; [лог](before-redirects.log)                        |
| `CONTEXT=deploy-preview SITE_URL='$DEPLOY_PRIME_URL' DEPLOY_PRIME_URL=https://deploy-preview-42--kyrgyzland-build-test.netlify.app pnpm run build` | exit 1, Invalid url; [лог](before-preview.log)                           |

## Проверка после исправлений

Эквивалентные воспроизводимые команды из корня проекта, при Node >=20.19 и
pnpm из `packageManager`:

```sh
pnpm run check:build-config
BUILD_TEST_LOG_DIR=audit-evidence/remediation-stage1 pnpm run check:build-contexts
pnpm run typecheck
pnpm run lint
pnpm exec eslint . --ignore-pattern 'audit-evidence/**'
pnpm run format:check
```

В этой сессии для ESLint/Prettier и первого полного matrix-run использованы их
локальные Node entry points: `node node_modules/eslint/bin/eslint.js .`,
`node node_modules/prettier/bin/prettier.cjs --check .` и
`node --test scripts/build-contexts.test.mjs`. Это те же команды, что в scripts.

- [25 unit/integration checks](unit-tests.log) — pass.
- [Полная матрица](build-contexts.log) — четыре сборки pass; внутри каждой
  `node node_modules/astro/astro.js build` (текущий `pnpm run build`) и
  `node scripts/check-redirects.mjs` (текущий `pnpm run check:redirects`).
  Каждая сборка запускает завершающий `scripts/audit-build.mjs` без SKIP_AUDIT.
- Production в обычном пути, deploy-preview в `проект с пробелами`, branch-deploy
  через fallback DEPLOY_URL, CI с `.invalid`. Лишь синтетические локальные origins;
  production simulation не является проверкой настоящего production.
- Каждый HTML-аудит: 287 страниц, 192 indexable, 0 errors, два прежних thin-content
  warning RU/DE contact при отсутствующем PUBLIC_ENQUIRY_ENDPOINT.
- Каждый redirect check: текущие 246 строк / 246 правил, 0 failures, один переход,
  существующие fragment IDs. Количество в тесте вычисляется, а не фиксируется.
- [Typecheck](typecheck.log): 109 файлов, 0 errors, 0 warnings, один прежний hint.
- [Lint проекта без старых материалов аудита](lint-project.log): pass (пустой лог).
  [Общий lint](lint.log): три прежние ошибки в `audit-evidence/`, вне scope.
- [Общий format check](format.log): прежние материалы аудита и два `karkara.md`.
  [Проверка изменённых файлов реализации/документации](format-changed.log): pass.

Логи `after-*-build.log` и `after-*-redirects.log` разделены по контексту;
`after-production-reject-*.log` подтверждают отказ реального Astro entry point
при missing/placeholder/literal origin. Сводная матрица проверяет все canonical,
hreflang, Open Graph и sitemap origins, page robots, security/cache headers и
redirect artifacts. Временные копии после матрицы удаляются самим тестом.

Для publication остаются внешний approved SITE_URL и проверка HTTP-заголовков
на реально развёрнутом тестовом Netlify. Generated artifacts проверены;
hosting behavior — pending. Публикация и отправка заявок не выполнялись.
