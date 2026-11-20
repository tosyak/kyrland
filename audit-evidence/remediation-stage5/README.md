# Пятый этап — доступность и представление контента

Завершён локально 24.09.2026. Сайт не развёрнут, реальные заявки не отправлялись.
Сохранены изменения предыдущих этапов; исходные туры, статьи, practical, биографии
и lockfile не изменены. Подтверждения публикации или бизнес-фактов не добавлялись.

## Что изменилось

- **AUD-13:** снято ослабление подписи высоты в Header и его образце styleguide.
  Контраст вырос с 4,49:1 до **7,2676:1** в dark; light — **12,1704:1**.
  Проверены explicit light/dark и system с обеими системными темами. Исправлен
  также некорректный блок CSS внутри `@layer base`; прежний CSS optimizer warning
  больше не возникает.
- **AUD-14:** header controls переносятся; grid/form children могут сжиматься;
  длинные подписи, заголовки и ошибки переносятся без уменьшения текста или
  глобального скрытия overflow. Baseline contact при CSS-увеличении текста до
  200% и ширине 320 расширялся до 452–469 px; теперь документ остаётся 320 px.
- **AUD-15 — частично:** известные scaffold-пейзажи и силуэты исключены из
  категорий, туров, профилей, opening About, guesthouse hero и destination cards.
  Использована цельная текстовая компоновка. Новых фотографий нет. У существующего
  фото главной показаны подтверждённые в gallery record автор/лицензия; alt
  локализован. Остальные фотопотребности остаются открытыми.
- **AUD-19:** новый H1 о путешествиях по Кыргызстану, видимый подзаголовок о
  семейной компании с 1997 года, один основной CTA на локальный contact.
  Бренд берётся из company. Логотип, шрифты, цвета и орнаменты сохранены.
- **AUD-20:** Planning использует реальные обязательные translation identities;
  пропавшая ссылка вызывает ошибку content validation. Публикуются только
  утверждённые practical records, с подписанным английским fallback. В реальных
  данных разрешений нет, поэтому показано объяснение и ссылка на contact.
- **AUD-21:** blog listing/detail/RSS используют articles collection; detail
  выводит весь Markdown через `render()`. Даты/автор взяты из записи, время чтения
  оценено по body. Для короткого текста — «меньше минуты». Черновики не
  продвигаются; Article JSON-LD только у утверждённых записей. Восемь demo-адресов
  направлены на соответствующий journal hub, остальные реальные URLs сохранены.

## Проверки

| Проверка                                                                         | Результат                                                                                                               | Материал                                                                           |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Unit: build config, commercial, publication/context, editorial references        | **46 passed**                                                                                                           | `unit-tests.log`, `editorial-tests.log`                                            |
| Сборки actual/configured, production fixtures, enquiry fixture, actual workspace | pass; HTML/content/link/SEO audit без ошибок                                                                            | `build-after.log`, `build-fixture.log`, `build-enquiry.log`, `build-workspace.log` |
| Actual workspace без обработчика                                                 | **225 HTML, 120 indexable URLs**, 5 warnings: 4 коротких contact + прежний длинный title                                | `build-workspace.log`                                                              |
| Production fixture                                                               | 227 HTML, 135 indexable URLs; 10 предупреждений, преимущественно намеренно короткие synthetic articles                  | `build-fixture.log`                                                                |
| Typecheck                                                                        | **112 файлов, 0 errors / 0 warnings**, 1 прежний hint require(sharp)                                                    | `typecheck.log`                                                                    |
| Lint исходников/проверок                                                         | pass                                                                                                                    | `lint-project.log`                                                                 |
| Полный lint                                                                      | 3 прежние ошибки в исходных audit scripts; новые файлы чистые                                                           | `lint-full.log`                                                                    |
| Форматирование изменённых исходников                                             | pass; общая проверка имеет прежние расхождения                                                                          | `format-changed.log`, `format-full.log`                                            |
| Редиректы                                                                        | **308**, каждый за один переход на 200, якоря существуют                                                                | `redirects-workspace.log`, `redirects-after.log`, `redirects-fixture.log`          |
| Axe                                                                              | **198 page loads, 0 violations** — 66 template/locale combinations в default-system-dark, explicit light, explicit dark | `a11y.json`                                                                        |
| Browser matrix                                                                   | 84 проверки: 8 маршрутов × 5 ширин × 2 темы + 4 локализованных CSS text200 contact                                      | `after/results.json`, `browser-after.log`                                          |
| Главная EN/RU/DE/FR                                                              | 64 сопоставимых before/after проверки при 360/390/768/1440, light/dark; измеренный CLS **0**                            | `home-locales-cls.json`                                                            |
| Native Chrome zoom, themes, keyboard, длинные labels и ошибки                    | pass                                                                                                                    | `interactive-results.json`                                                         |
| Форма                                                                            | native POST на локальный mock, 303/400/503/network, retry/Back/BFCache, no-JS, reflow, axe — pass                       | `enquiry/browser-results.json`, `enquiry.log`                                      |
| Реальное тело/публикация/RSS/переводы/Planning                                   | approved fixtures и draft exclusion — pass                                                                              | `content-verification.log`, `verify-content.mjs`                                   |
| Launch CI                                                                        | 12 pass, 3 business failures, 3 warnings, 4 manual; **0 technical blocking failures**                                   | `launch-ci.log`                                                                    |

В Chrome отдельно включён настоящий browser page zoom **200%** через настройки
изолированного временного профиля: window 640 px → innerWidth 320 CSS px,
DPR 2, root font 16 px, visualViewport.scale 1. Это проверено на шести маршрутах
до/после и не подменено CSS scaling. Отдельный тест `html {font-size:200%}` —
**приближение text-only enlargement**, проверенное на contact EN/RU/DE/FR, включая
длинную немецкую подпись и ошибки. Firefox/Safari text-only zoom не проверялся.

Клавиатурой проверены видимый фокус, Enter/Escape для меню и фокус при ошибках
формы. Скриншоты осмотрены после загрузки шрифтов и декодирования изображений.
Никакой полной сертификации WCAG или роста конверсии эти проверки не доказывают.
Остаются предупреждения пустой reviews collection и нескольких Shiki instances.
Полное форматирование также затрагивает прежние evidence и два `karkara.md`.

Дополнительно утверждённые fixture-карточка без фотографии и полная статья
осмотрены в браузере при 390/1440 px в обеих темах: 8 проверок без overflow,
правильная цена по запросу и рабочая RU-ссылка. См. `fixture-browser-results.json`
и `after/fixture-*.png`. Эти примеры не являются опубликованным контентом.

## Снимки до и после

В `before/` и `after/` одинаковые имена означают одинаковый viewport и theme.

| Сценарий                             | До                                             | После                                            |
| ------------------------------------ | ---------------------------------------------- | ------------------------------------------------ |
| Главная, 390, light                  | [до](before/home-390-light.png)                | [после](after/home-390-light.png)                |
| Категории, 390, dark                 | [до](before/activity-cards-390-dark.png)       | [после](after/activity-cards-390-dark.png)       |
| Команда, 1440, light                 | [до](before/team-profiles-1440-light.png)      | [после](after/team-profiles-1440-light.png)      |
| Guesthouse, 1440, light              | [до](before/guesthouse-1440-light.png)         | [после](after/guesthouse-1440-light.png)         |
| Contact RU, CSS text200, 320         | [до](before/contact-text200-ru-320.png)        | [после](after/contact-text200-ru-320.png)        |
| Contact RU, native zoom200, окно 640 | [до](before/native-zoom200-contact-ru-640.png) | [после](after/native-zoom200-contact-ru-640.png) |
| Blog, 1440, light                    | [до](before/blog-1440-light.png)               | [после](after/blog-1440-light.png)               |

Также сохранены 390/1440 dark/light для catalog, category, representative tour,
About, contact, blog, guesthouse; локализованные главные, keyboard-focus и
validation-text200 screenshots. Изолированная configured сборка показывает форму;
в actual workspace без endpoint сохраняется честное состояние недоступности.

## Воспроизведение и fixtures

Node 22.23.2, установленный Google Chrome/Puppeteer и axe-core. `workspaces.json`
указывает временные копии. `before` — исходники до изменений; `after` — actual
content с локальным mock endpoint; `fixture` — изолированные разрешённые примеры;
`enquiry` — отдельная сборка для проверок формы. Для переноса на другую машину
копии требуется подготовить заново; пути не являются частью конфигурации сайта.

Fixture утверждает EN Aksuu и три required practical только внутри временной
копии. EN `journey-notes-test` и RU `zametki-test` имеют общий translationKey,
синтетический heading, два абзаца и список, отдельные даты/автора из схемы.
Это технические fixtures, не переводы или утверждения реальных медицинских,
визовых, бюджетных материалов. Enquiry fixture дополнительно разрешает RU Aksuu.
Ни один такой флаг, текст, домен или endpoint не перенесён в source content.

```sh
node --test scripts/build-config.test.mjs scripts/commercial.test.mjs scripts/publication.test.mjs scripts/editorial.test.mjs
node audit-evidence/remediation-stage5/build.mjs
node audit-evidence/remediation-stage5/verify-content.mjs
node audit-evidence/remediation-stage5/browser.mjs after
node node_modules/astro/astro.js check
SITE_URL=https://stage5-check.invalid node node_modules/astro/astro.js build
node scripts/check-redirects.mjs dist
node scripts/check-launch.mjs dist --ci
```

`serve.mjs after 4380` / `serve.mjs before 4381` запускают GET-only static servers
для `run-a11y.mjs`, `interactive.mjs`, `extra-browser.mjs`, `section-capture.mjs`.
Не пересобирать обслуживаемый dist во время браузерных проверок. `check-enquiry`
использует локальный mock на 4350; никакой реальной доставки не проверяется.

## Что ещё требуется

[Фотографический список](../../docs/photography-requirements.md) и
[`asset-inventory.json`](asset-inventory.json) содержат точные размещения и файлы:
восемь активностей, 31 маршрут в двух языках, шесть портретов, реальный guesthouse
после подтверждения AUD-17. Нужны подтверждённые сюжеты, права, credit и согласия.
AUD-15 остаётся **partially fixed**, а не «закрыт без фотографий».

Все 62 тура остаются drafts. Четыре существующих article records и 12 practical
records без явных разрешений теперь тоже рассматриваются как draft previews;
их тела не переписывались. Для блоговых материалов нужны полноценные тексты и
редакционное утверждение. Planning требует отдельной проверки источников,
включая открытые AUD-26/27 и бюджетные цифры. Другие claims AUD-17 не утверждены.
Контакты, handler/доставка, домен, юридические сведения, founders, цены и выезды
из предыдущих этапов по-прежнему ожидают подтверждения владельца.

Локальные canonical/sitemap/noindex проверки не доказывают фактической индексации.
