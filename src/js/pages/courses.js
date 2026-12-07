// Courses catalog: filters, search, sorting, pagination. State lives in the hash:
//   #/list?category=frontend,backend&level=beginner&price=free&rating=4.5&duration=short&q=react&sort=rating&page=2
//   #/item/5  -> quick view dialog
import { coursesService, categoriesService } from "../services/index.js";
import { ListView } from "../components/list-view.js";
import { Paginator } from "../components/paginator.js";
import { courseCard, courseCardSkeleton, coverPicture } from "../components/renderers.js";
import { HashRouter } from "../core/router.js";
import { html, raw, debounce, formatPrice, pluralize } from "../core/utils.js";

const PAGE_SIZE = 9;
const SORTS = {
  popular: ["students", "desc"],
  rating: ["rating", "desc"],
  newest: ["createdAt", "desc"],
  "price-asc": ["price", "asc"],
  "price-desc": ["price", "desc"]
};
const DURATIONS = {
  short: { hours_lte: 9 },
  medium: { hours_gte: 10, hours_lte: 25 },
  long: { hours_gte: 26 }
};
const LABELS = { free: "Free", paid: "Paid", short: "Under 10 h", medium: "10–25 h", long: "25+ h" };

const list = (value) => (value ? String(value).split(",").filter(Boolean) : []);

// URL params -> state object
export const parseState = (params) => ({
  category: list(params.category),
  level: list(params.level),
  price: params.price || "",
  rating: params.rating || "",
  duration: params.duration || "",
  q: params.q || "",
  sort: SORTS[params.sort] ? params.sort : "popular",
  page: Math.max(1, Number(params.page) || 1)
});

// state -> URL params (defaults are omitted)
const toRoute = (s) => ({
  category: s.category.join(","),
  level: s.level.join(","),
  price: s.price,
  rating: s.rating,
  duration: s.duration,
  q: s.q,
  sort: s.sort === "popular" ? "" : s.sort,
  page: s.page > 1 ? s.page : ""
});

// state -> json-server query
export const toQuery = (s) => {
  const [field, order] = SORTS[s.sort];
  const query = { _page: s.page, _limit: PAGE_SIZE, _sort: field, _order: order };
  if (s.category.length) {
    query.category = s.category;
  }
  if (s.level.length) {
    query.level = s.level.map((l) => l[0].toUpperCase() + l.slice(1));
  }
  if (s.price === "free") {
    query.price = 0;
  }
  if (s.price === "paid") {
    query.price_gte = 1;
  }
  if (s.rating) {
    query.rating_gte = s.rating;
  }
  Object.assign(query, DURATIONS[s.duration] || {});
  if (s.q) {
    query.q = s.q;
  }
  return query;
};

export async function initCourses() {
  const router = new HashRouter();
  const form = document.getElementById("filters-form");
  const searchForm = document.querySelector("[data-search-form]");
  const searchInput = searchForm.querySelector("input[name=q]");
  const sortSelect = document.getElementById("sort-select");
  const countNode = document.querySelector("[data-results-count]");
  const countLabel = document.querySelector("[data-results-label]");
  const activeNode = document.querySelector("[data-active-filters]");
  const toggle = document.querySelector(".filters__toggle");
  const badge = document.querySelector("[data-filters-count]");
  const dialog = document.getElementById("course-dialog");
  const dialogBody = dialog.querySelector("[data-dialog-body]");
  let categories = [];
  let state = parseState({});
  let lastListHash = "#/list";

  const view = new ListView(document.querySelector("[data-results]"), {
    renderItem: (course) => courseCard(course, { quickView: true }),
    skeleton: courseCardSkeleton,
    skeletonCount: PAGE_SIZE,
    itemClass: "course-grid__item",
    emptyText: "No courses match your filters."
  });
  const paginator = new Paginator(document.querySelector("[data-pagination]"), {
    onChange: (page) => {
      update({ page });
      document.getElementById("results-title").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  const update = (patch) => {
    const next = { ...state, ...patch };
    router.navigate("list", toRoute(next));
  };

  // ---- filters UI <-> state ----
  const syncForm = () => {
    form.querySelectorAll("input[name=category]").forEach((i) => (i.checked = state.category.includes(i.value)));
    form.querySelectorAll("input[name=level]").forEach((i) => (i.checked = state.level.includes(i.value)));
    ["price", "rating", "duration"].forEach((name) => {
      form.querySelectorAll(`input[name=${name}]`).forEach((i) => (i.checked = i.value === (state[name] || (name === "price" ? "all" : ""))));
    });
    sortSelect.value = state.sort;
    if (document.activeElement !== searchInput) {
      searchInput.value = state.q;
    }
  };

  const readForm = () => {
    const data = new FormData(form);
    const price = data.get("price");
    return {
      category: data.getAll("category"),
      level: data.getAll("level"),
      price: price === "all" ? "" : price || "",
      rating: data.get("rating") || "",
      duration: data.get("duration") || ""
    };
  };

  const renderActive = () => {
    const chips = [
      ...state.category.map((v) => ({ key: "category", value: v, label: categories.find((c) => c.slug === v)?.name || v })),
      ...state.level.map((v) => ({ key: "level", value: v, label: v[0].toUpperCase() + v.slice(1) })),
      ...(state.price ? [{ key: "price", value: state.price, label: LABELS[state.price] }] : []),
      ...(state.rating ? [{ key: "rating", value: state.rating, label: `${state.rating}+ rating` }] : []),
      ...(state.duration ? [{ key: "duration", value: state.duration, label: LABELS[state.duration] }] : []),
      ...(state.q ? [{ key: "q", value: state.q, label: `“${state.q}”` }] : [])
    ];
    activeNode.innerHTML = chips.length
      ? chips
          .map((c) => html`<li class="active-filters__item"><button class="chip chip--active chip--removable" type="button" data-remove="${c.key}" data-value="${c.value}" aria-label="Remove filter: ${c.label}">${c.label}</button></li>`)
          .join("") + '<li class="active-filters__item"><button class="active-filters__clear" type="button" data-clear>Clear all</button></li>'
      : "";
    const filtersCount = chips.filter((c) => c.key !== "q").length;
    badge.hidden = filtersCount === 0;
    badge.textContent = filtersCount;
  };

  const load = async () => {
    view.loading();
    countNode.textContent = "…";
    try {
      const { items, total } = await coursesService.list(toQuery(state));
      const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
      if (state.page > pageCount) {
        update({ page: pageCount });
        return;
      }
      view.render(items);
      countNode.textContent = total;
      countLabel.textContent = total === 1 ? "course found" : "courses found";
      paginator.render({ page: state.page, total, limit: PAGE_SIZE });
    } catch (error) {
      countNode.textContent = "0";
      view.error(error.message, load);
      paginator.render({ page: 1, total: 0, limit: PAGE_SIZE });
    }
  };

  // ---- quick view dialog (#/item/:id) ----
  const openItem = async (id) => {
    dialogBody.innerHTML = '<p class="dialog__loading" role="status">Loading course…</p>';
    if (!dialog.open) {
      dialog.showModal();
    }
    try {
      const c = await coursesService.get(id);
      dialogBody.innerHTML = html`
        <header class="dialog__header">
          <h2 class="dialog__title" id="dialog-title">${c.title}</h2>
          <button class="dialog__close" type="button" data-close aria-label="Close quick view">×</button>
        </header>
        ${raw(coverPicture(c.category, { block: "dialog", sizes: "(min-width: 768px) 560px, 100vw", eager: true }))}
        <p class="dialog__meta"><span class="badge badge--${c.level.toLowerCase()}">${c.level}</span> ${c.categoryName} · ${c.hours} h · ${c.lessons} lessons · ★ ${c.rating}</p>
        <p class="dialog__text">${c.description}</p>
        <ul class="dialog__list">${c.learn.slice(0, 4).map((item) => raw(html`<li>${item}</li>`))}</ul>
        <footer class="dialog__footer">
          <p class="dialog__price">${formatPrice(c.price)}</p>
          <a class="button button--secondary" href="./course-details.html?id=${c.id}">Course page</a>
          <a class="button button--primary" href="./enrollment.html?course=${c.id}">Enroll now</a>
        </footer>`;
      dialog.querySelector("[data-close]").focus();
    } catch (error) {
      dialogBody.innerHTML = html`<p class="state state--error" role="alert">Could not load the course: ${error.message}</p><button class="button button--secondary" type="button" data-close>Close</button>`;
    }
  };
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.closest("[data-close]")) {
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    if (router.current().name === "item") {
      window.location.hash = lastListHash;
    }
  });

  // ---- route handling ----
  const onRoute = (route) => {
    if (route.name === "item" && route.id) {
      openItem(route.id);
      return;
    }
    if (dialog.open) {
      dialog.close();
    }
    state = parseState(route.params);
    lastListHash = window.location.hash || "#/list";
    syncForm();
    renderActive();
    load();
  };
  router.onChange(onRoute);

  // ---- events ----
  form.addEventListener("change", (event) => {
    if (event.target.name) {
      update({ ...readForm(), page: 1 });
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update({ ...readForm(), page: 1 });
    toggle.setAttribute("aria-expanded", "false");
    form.closest(".filters").classList.remove("filters--open");
  });
  form.addEventListener("reset", (event) => {
    event.preventDefault();
    update({ category: [], level: [], price: "", rating: "", duration: "", page: 1 });
  });
  const searchNow = () => update({ q: searchInput.value.trim(), page: 1 });
  searchInput.addEventListener("input", debounce(searchNow, 400));
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchNow();
  });
  document.querySelector("[data-sort-form]").addEventListener("submit", (event) => event.preventDefault());
  sortSelect.addEventListener("change", () => update({ sort: sortSelect.value, page: 1 }));
  activeNode.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-remove]");
    if (event.target.closest("[data-clear]")) {
      update({ category: [], level: [], price: "", rating: "", duration: "", q: "", page: 1 });
    } else if (chip) {
      const { remove: key, value } = chip.dataset;
      update({ [key]: Array.isArray(state[key]) ? state[key].filter((v) => v !== value) : "", page: 1 });
    }
  });
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    form.closest(".filters").classList.toggle("filters--open", open);
  });

  // ---- categories from API ----
  const categoryBox = document.querySelector("[data-category-filters]");
  try {
    const [{ items }, { items: all }] = await Promise.all([categoriesService.list(), coursesService.list()]);
    categories = items;
    document.querySelector("[data-courses-total]").textContent = `${pluralize(all.length, "course")} in ${categories.length} categories`;
    categoryBox.innerHTML = categories
      .map(
        (cat) => html`<div class="checkbox">
          <input class="checkbox__input" type="checkbox" id="f-cat-${cat.slug}" name="category" value="${cat.slug}">
          <label class="checkbox__label" for="f-cat-${cat.slug}">${cat.name} <span class="checkbox__count">(${all.filter((c) => c.category === cat.slug).length})</span></label>
        </div>`
      )
      .join("");
  } catch (error) {
    categoryBox.innerHTML = html`<p class="field__error">Categories are not available: ${error.message}</p>`;
  }

  // first load: links like courses.html?q=react (from the Home search) become hash state
  const route = router.current();
  if (!window.location.hash) {
    const query = Object.fromEntries(new URLSearchParams(window.location.search));
    router.navigate("list", toRoute(parseState(query)), { replace: true });
    if (!window.location.hash) {
      onRoute(router.current());
    }
  } else {
    onRoute(route);
  }
}
