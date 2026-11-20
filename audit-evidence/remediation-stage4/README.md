# Четвёртый этап — публикация и языковая навигация

Проверено локально 23.09.2026. Сайт не развёрнут; реальные заявки не отправлялись.
Изменения относятся к AUD-04/05/09. Исходное поведение сохранено в `before.json`.

## Результат

- Единое разрешение публикации — явное `draft: false`, независимо от цены,
  выездов и наличия перевода. По умолчанию маршрут — черновик.
- Все публичные подборки, селекторы и экспорты используют утверждённые записи.
  Черновики доступны по preview-адресам с noindex, без Trip JSON-LD и кнопок
  заявки на этот тур. Это не контроль доступа.
- Реальные переводы связаны через необязательный `translationKey`, по умолчанию
  равный slug. Другой slug и URL перевода поддерживаются. Отсутствующий перевод
  предлагает подписанную EN-версию; пустой каталог объясняет доступность.
- Удалены 54 избыточные локализованные HTML-копии английских practical/compare/
  heritage detail pages. Прежние адреса имеют прямой редирект на существующую
  версию. Намеренно встроенные английские фрагменты имеют языковую разметку.
- Языковые переходы сохраняют разрешённые туры, фильтры, сортировку и существующие
  целевые якоря. Потеря недоступного контекста объясняется. Произвольные параметры
  и персональные данные не переносятся; storage не используется.

## Проверки и свидетельства

| Проверка                                                | Результат                                                                                                                                   | Материал                                                 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Конфигурация, коммерческие правила, публикация/контекст | 42 теста прошли                                                                                                                             | `unit-tests.log`                                         |
| Четыре последовательные сборки                          | baseline, production, deploy-preview, browser fixture — pass                                                                                | `build-matrix.json`, `build-*.log`                       |
| Реальный контент                                        | 233 HTML, 136 indexable URLs, 0 ошибок HTML/content/link/SEO                                                                                | `build-baseline.log`                                     |
| Изолированные утверждённые записи                       | 234 HTML, 143 indexable URLs; утверждённые price-on-request и verified-price включены, drafts исключены                                     | `verification-results.json`                              |
| Canonical/hreflang/sitemap/Offer                        | собственные canonical, взаимные реальные переводы с разными slug; без неподтверждённых Offers/выездов                                       | `verify-publication.mjs`                                 |
| Production / preview                                    | production допускает утверждённые страницы; preview имеет общий X-Robots-Tag noindex                                                        | `verification-results.json`                              |
| Редиректы                                               | 300 actual / 301 fixture, каждый за один переход на 200; якоря и отсутствие shadowing проверены                                             | `redirects-baseline.log`, `redirects-fixture.log`        |
| Typecheck                                               | 111 файлов, 0 errors, 0 warnings, 1 прежний hint о require(sharp)                                                                           | `typecheck.log`                                          |
| Lint проекта                                            | pass; полный lint имеет 3 прежние ошибки в исходных audit scripts                                                                           | `lint-project.log`, `lint-full.log`                      |
| Форматирование изменённых файлов                        | pass; общая проверка остаётся с прежними расхождениями                                                                                      | `format-changed.log`, `format-full.log`                  |
| Браузер 390/1440 px                                     | EN↔RU фильтры/sort, разные slug, существующие/отсутствующие anchors, DE/FR fallback, partial practical, no-JS — pass, JS errors отсутствуют | `verification-results.json`, PNG                         |
| Регрессия формы                                         | локальный native POST, 303/400/503/network, retry/Back/BFCache, no-JS, reflow, axe: 0 нарушений                                             | `enquiry/browser-results.json`, `enquiry-regression.log` |
| Launch CI                                               | технические проверки проходят; бизнес-конфигурация всё ещё не готова                                                                        | `launch-ci.log`                                          |

Снимки: `catalogue-ru-390.png`, `catalogue-ru-1440.png`,
`catalogue-de-390.png`, `catalogue-de-1440.png`,
`language-fallback-menu-390.png`, `practical-ru.png`, `contact-fr.png`,
`baseline-empty-de.png`. Это тестовые страницы, не опубликованный сайт.

Сборка также сообщает прежнее предупреждение CSS optimizer (`Unexpected end of
input`), пустую reviews collection и Shiki instances. HTML-аудит actual data:
четыре короткие contact pages и один длинный title (5 warnings). В fixtures:
длинный title и ранее существовавшее слово “stunning” (2 warnings). Эти выводы
не объявлены исправленными. Полное форматирование включает прежние материалы
аудита и два `src/content/destinations/{en,ru}/karkara.md`; их не меняли.

## Fixtures и воспроизведение

Node 22.23.2; уже установленный Chrome и Puppeteer из Lighthouse. `workspaces.json`
указывает временные независимые копии, `build-matrix.mjs` последовательно обновляет
исходники в них, сохраняя только тестовый контент. Он требует существования этих
копий; при переносе проекта их нужно подготовить заново по описанию ниже.

В production/preview/browser copies утверждены только EN Aksuu Traverse,
EN Ala-Kul Lake Trekking and Ascent, EN Felt Workshop и RU Aksuu Traverse.
У Aksuu удалён priceFrom и очищены tiers; RU slug — `perekhod-aksuu`, общий
translationKey — `aksuu-traverse`. У Ala-Kul тестовая подтверждённая цена 65432,
tier 65433. Остальные записи остаются drafts, все выезды неподтверждённые.
Тестовая RU practical запись `kogda-ekhat` связана с `when-to-visit`; скопированный
английский body проверяет маршрутизацию, не является настоящим переводом.
Ни одна fixture не перенесена в исходный content. Домены stage4-* — только
тестовые настройки; production-домен проекта не утверждался.

Основные команды (из корня проекта, Node 22 в PATH):

```sh
node --test scripts/build-config.test.mjs scripts/commercial.test.mjs scripts/publication.test.mjs
node audit-evidence/remediation-stage4/build-matrix.mjs
node audit-evidence/remediation-stage4/verify-publication.mjs
node node_modules/astro/astro.js check
node node_modules/eslint/bin/eslint.js . --ignore-pattern 'audit-evidence/**'
SITE_URL=https://stage4-check.invalid node node_modules/astro/astro.js build
node scripts/check-redirects.mjs dist
node scripts/check-launch.mjs dist --ci
```

`check-enquiry.mjs` запускается на browser fixture dist, с
`ENQUIRY_RU_TOUR=perekhod-aksuu` и каталогом evidence третьим аргументом.
Все POST перехватывает локальный mock. На сетевом сбое Chrome может повторить
нативный POST; реальному обработчику всё ещё нужна серверная дедупликация.

## Реальные редакционные ограничения

Все **62 записи туров (31 EN + 31 RU)** остаются черновиками. Ни техническая
готовность, ни этот тест не дают разрешения публикации. Каталог и JSON actual
build сейчас не содержат опубликованных туров. Нет RU/DE/FR practical/compare;
пять destinations отсутствуют на RU, все — на DE/FR; DE/FR tours/categories нет.
Английские фильмы, биографии и guesthouse требуют переводов согласно приоритетам
владельца. Полный перечень: `content-inventory.json`.

AUD-17/26/27 остаются открытыми: нужно проверить утверждения конкретных программ,
команды/guesthouse и исходные visa/altitude материалы, включая связанные FAQ,
llms и `alwaysRelevant` ссылки с туров. Они не блокируют все маршруты автоматически.
Из предыдущих этапов ожидаются реальные контакты и handler/доставка, домен,
юридические данные, founders, цены/выезды. См. [памятку редактору](../../docs/publication-and-languages.md).
Локальная SEO-проверка не доказывает индексацию поисковой системой.
