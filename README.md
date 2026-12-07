# Learnova — online IT courses catalog

Course project for "Web technologies and web design" (topic 5 — **Online IT Courses Catalog**).
One site that grows lab by lab: Figma design → HTML skeleton → SCSS → JS + API.

- **Live preview (latest):** https://nepyx33.github.io/Learnova/
- **Each lab, frozen at its git tag:** [Lab 2](https://nepyx33.github.io/Learnova/lab2/) · [Lab 3](https://nepyx33.github.io/Learnova/lab3/) · [Lab 4](https://nepyx33.github.io/Learnova/lab4/)
- **Figma (Lab 1):** https://www.figma.com/design/vtuXHX0pOdyBjb8pBaVg0v/LR1---Learnova--Online-IT-Courses----Tsyba-Yurii-KN-41
- Based on the course template [web-template-2025](https://github.com/MarkovDmitriy/web-template-2025)

## Pages

| Page | File | Content |
|---|---|---|
| Home | `index.html` | hero with search, stats, categories, popular courses, features, call to action |
| Courses | `courses.html` | catalog of 9 courses with filters (category, level, price, rating, duration), sorting, active filters, pagination |
| Course details | `course-details.html` | course info, purchase card, what you'll learn, curriculum (6 modules), instructor, reviews, related course |
| Enrollment | `enrollment.html` | 3-step progress, form (personal info, plan, schedule, agreements), order summary with promo code |

## Progress

| Lab | Status | What was added |
|---|---|---|
| 1 — Figma | ✅ | design system (5 core colors as styles + variables, Manrope / Inter text styles, 12 / 8 / 4 col grids), components with variants, 4 pages × desktop 1280 / mobile 360 |
| 2 — HTML | ✅ | semantic markup of 4 pages, relative navigation, `picture` + `srcset` (WebP + JPEG), EJS partials, schema.org microdata, i18n data attributes |
| 3 — SCSS | ✅ | SCSS 7-1 + BEM, tokens from Figma, mixins & functions (`rem`, `space`, `c`, `tint` → `color-mix`), custom grid mixin with gutters, 3 breakpoints, utilities, print styles, animations |
| 4 — JS + API | ✅ | data from json-server (axios), `ItemService` / `ListView` / `Paginator`, filters + search + sort + pagination with state in the URL hash, validated enrollment form (POST + localStorage draft), cache, loading / error states, hash router, optimistic UI with rollback |

### Lab 2 details

- **Semantics:** `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`; tables with `caption` / `th scope` (curriculum, order summary); forms with `label`, `fieldset` / `legend` (search, filters, sorting, enrollment, promo code); `details` / `summary`, `dl`, `data`, `time`, `output`.
- **Accessibility:** skip link, `aria-current="page"` in navigation and breadcrumbs, `aria-current="step"` in the enrollment progress, `aria-label` on icon / repeated buttons, `aria-pressed` on toggle buttons, `aria-describedby` hints, one `h1` per page without skipped heading levels.
- **Responsive images:** `<picture>` with WebP `source` and JPEG fallback, `srcset` with 2 widths and `sizes`, `width` / `height`, lazy loading (`src/assets/images`).
- **Templating (EJS):** `src/partials/` — `head`, `header`, `footer`, `course-card`, `picture`, `breadcrumbs`. Pages are rendered by a small Vite plugin in `vite.config.js`; data for the partials is in `src/data/site.js`.
- **schema.org:** `Course` microdata with `Offer`, `AggregateRating`, `Person` and `Review` on the course details page and on every course card.
- **i18n:** UI strings have keys in `data-i18n`, `data-i18n-placeholder`, `data-i18n-aria-label`. Texts are in `src/i18n/en.js`, applied by `src/js/core/i18n.js`.
- **BEM** class names, no inline styles. Styles are added in Lab 3.

### Lab 4 details — JavaScript and API

**Run with the API** (two processes: Vite on http://localhost:5173 and json-server on http://localhost:5174):

```bash
npm install
npm run dev      # Vite + json-server together
npm run api      # json-server only: json-server --watch api/db.json --routes api/routes.json --port 5174
```

Data for topic 5 is in `api/db.json` (`t5_courses` — 24 courses, `t5_categories`, `t5_instructors`, `t5_reviews`, `t5_enrollments`).
All topic 5 routes go through one rule in `api/routes.json`: `"/topic5/*": "/t5_$1"`, so query strings are kept:
`/topic5/courses?category=frontend&level=Beginner&price_gte=1&rating_gte=4.5&q=react&_sort=rating&_order=desc&_page=2&_limit=9`.

**Live preview without a server (demo mode).** GitHub Pages cannot run json-server, so the build publishes a copy of `api/db.json` as `data/db.json` (Vite plugin in `vite.config.js`). `src/js/api/backend.js` uses json-server when the site runs on `localhost` and the server answers; otherwise it switches to `StaticApi`, which supports the same queries (`_page`, `_limit`, `_sort`, `_order`, `q`, `field=value`, `_gte`, `_lte`, `_ne`, `_like`) and saves POST / PATCH to `localStorage`. A yellow banner under the header shows when demo mode is on.

| Requirement | Where |
|---|---|
| axios client `api/http.js` | `src/js/api/http.js` — base URL, timeout, interceptor for `?fail=1` |
| `ItemService`, `ListView`, `Paginator` | `src/js/services/item-service.js`, `src/js/components/list-view.js`, `src/js/components/paginator.js` |
| filter, search, sort, state in URL | Courses: category / level checkboxes, price, rating, duration radios, debounced search, sort select, removable active-filter chips. State lives in the hash: `courses.html#/list?category=frontend&level=beginner&q=react&sort=rating&page=2` (links like `courses.html?q=react` from the Home search are moved into the hash) |
| pagination | `Paginator` on Courses (9 per page, `_page` / `_limit` + `X-Total-Count`), compact mode available |
| form with validation | Enrollment: `required`, `pattern` (name, email, phone `+380 …`, promo code), `min` / `max` (hours per week), `minlength` / `maxlength`; `src/js/components/form-validator.js` shows messages under fields with `aria-invalid` and focuses the first invalid field. Answers are saved as a draft in `localStorage` while typing and sent with `POST /topic5/enrollments` |
| cache | `src/js/core/cache.js` — in-memory cache for GET requests (TTL 30 s), invalidated after POST / PATCH |
| loading / error states | skeleton cards, error block with “Try again”, empty state, toasts, `aria-busy` on lists |
| hash router | `src/js/core/router.js` — `#/list?...` for the catalog state and `#/item/:id` for the course quick view (`<dialog>`); closing the dialog returns to the previous list state |
| optimistic UI with rollback (bonus) | ♡ “Save to wishlist” on course cards and the course page (`PATCH saved`), 👍 “Helpful” on reviews (`PATCH helpful`). Add `?fail=1` to the page URL to make every write fail and see the rollback, e.g. `courses.html?fail=1` |

**Also:** Home loads categories with real course counts and the most popular courses with category chips; the course page is rendered from the API by `?id=` (course, instructor, reviews, related course, not-found state); the enrollment summary recalculates the price for the selected plan and promo code (`LEARN10`, `STUDENT20`); burger menu and collapsible filters on phones.

**JS structure**

```
src/js/
  main.js              entry: menu, bookmarks, demo banner, page controller by <body data-page>
  api/                 http.js (axios), endpoints.js, backend.js (live / demo), static-api.js
  core/                cache.js, router.js, store.js, utils.js (escaping html`` template, formatters, storage), i18n.js
  services/            item-service.js, index.js (one ItemService per resource)
  components/          list-view, paginator, form-validator, renderers, bookmark, toast, menu-toggle, api-status
  pages/               home.js, courses.js, course.js, enrollment.js
```

All DOM work is our own code (no React / Vue / jQuery); only axios is used for the network.

### Lab 3 details — styles

Source SCSS is in `src/styles/` (7-1 architecture); the entry point `main.scss` is linked from `src/partials/head.ejs` and compiled by Vite (`sass`).

```
styles/
  abstracts/   _variables (Figma tokens: colors, text styles, spaces, radii, shadows, breakpoints, grid)
               _functions (rem, space, c, tint / mix-colors → color-mix, radius, shadow, bp)
               _mixins    (respond, container, flex, grid, text, truncate, surface, field-control,
                           select-arrow, focus-ring, visually-hidden, transition, animate)
               _grid      (custom grid: grid-container, grid-row, grid-col, grid-start with gutters)
  vendors/     _normalize
  themes/      _light (SCSS maps → CSS custom properties --color-*, --shadow-*)
  base/        _reset, _typography, _accessibility, _animations, _utilities, _print
  layout/      _grid (.container, .row, .col-{xs|md|lg}-{n}), _main (sections, page header), _header, _footer
  components/  _button, _chip, _badge, _logo, _nav, _search, _breadcrumbs, _course-card, _category-card,
               _feature, _stats, _form, _plan, _pagination, _stepper, _module, _review, _aside-card
  pages/       _home, _courses, _course, _enrollment
  main.scss
```

- **Breakpoints (mobile-first):** base styles for 360–390 px, `respond("md")` ≥ 768 px, `respond("lg")` ≥ 1280 px. Grid from Figma: 4 cols / gutter 16 / margin 16 → 8 / 24 / 32 → 12 / 24 / 80 (content 1120 px).
- **Custom grid mixin (bonus):** `@include grid-row; @include grid-col((xs: 4, md: 8, lg: 8));` — used for hero, catalog (3 + 9 columns), course page (8 + 4), enrollment (8 + 4) and footer. Generic `.row` / `.col-lg-6` classes are generated from the same mixins.
- **Typography:** one `text("h2")` mixin applies a Figma text style with its mobile and desktop sizes.
- **Utilities:** spacing `.u-mt-4`, `.u-px-2`, `.u-gap-3` … (generated from the spacing scale), visibility `.u-hidden`, `.u-sr-only`, `.u-hide-xs`, `.u-hide-md`, `.u-hide-lg`.
- **Animations:** keyframes `appear`, `fade`, `slide`; classes `.anim-appear`, `.anim-fade`, `.anim-slide`, `.anim-stagger`; mixin `animate()`; hover transitions on buttons, chips, cards; `prefers-reduced-motion` is respected.
- **Print:** white background, navigation / forms / buttons / images hidden, external links printed with their URL, cards are not split between pages.
- **Responsive images:** `<picture>` with WebP + JPEG `srcset` from Lab 2, images scale with their containers.
- Interactive parts (burger menu, collapsible filters on phones, data from json-server) are added in Lab 4.

## Run locally

```bash
npm install
npm run dev      # Vite on http://localhost:5173 + json-server on http://localhost:5174
npm run build    # ESLint + production build to dist/
npm run preview  # serve dist/
npm run api      # json-server only
```

API for this topic (`api/routes.json`, rule `"/topic5/*": "/t5_$1"`): `/topic5/courses`, `/topic5/courses/:id`, `/topic5/instructors`, `/topic5/categories`, `/topic5/reviews?courseId=1`, `/topic5/enrollments`.
See [api/API_MAP.md](api/API_MAP.md) for query params (`_page`, `_limit`, `_sort`, `_order`, `q`).

## Deploy

`.github/workflows/deploy.yml` builds the site on every push to `main` and publishes it to GitHub Pages:
the latest version goes to `/`, every git tag `lab2`, `lab3`, `lab4` is built into its own folder (`/lab2/` …).
Repository settings: **Settings → Pages → Source: GitHub Actions**.

## Structure

```
api/                 db.json + routes.json for json-server
index.html, courses.html, course-details.html, enrollment.html
src/
  partials/          EJS partials (head, header, footer, picture, breadcrumbs)
  data/site.js       static navigation / footer content for the EJS partials
  i18n/en.js         UI strings
  assets/images/     favicon, hero, avatar (webp + jpg, 2 widths each)
public/images/covers/  course covers used by JS (webp + jpg, 400 / 800)
  js/                see "JS structure" in Lab 4 details
  styles/            SCSS 7-1 (Lab 3)
vite.config.js       multi-page build + EJS plugin
.github/workflows/deploy.yml   build and deploy to GitHub Pages
```
