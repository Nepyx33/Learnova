// Home: categories with course counts and "Most popular courses" with category chips.
import { categoriesService, coursesService } from "../services/index.js";
import { ListView } from "../components/list-view.js";
import { courseCard, courseCardSkeleton } from "../components/renderers.js";
import { html, pluralize } from "../core/utils.js";

export async function initHome() {
  const categoriesList = document.querySelector("[data-categories]");
  const chips = document.querySelector("[data-popular-filters]");
  const list = new ListView(document.querySelector("[data-popular-list]"), {
    renderItem: (course) => courseCard(course),
    skeleton: courseCardSkeleton,
    skeletonCount: 4,
    itemClass: "course-grid__item",
    emptyText: "No courses in this category yet."
  });

  let category = "";
  const loadPopular = async () => {
    list.loading();
    try {
      const params = { _sort: "students", _order: "desc", _limit: 4 };
      if (category) {
        params.category = category;
      }
      const { items } = await coursesService.list(params);
      list.render(items);
    } catch (error) {
      list.error(error.message, loadPopular);
    }
  };

  chips.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-filter]");
    if (!chip) {
      return;
    }
    category = chip.dataset.filter;
    chips.querySelectorAll("[data-filter]").forEach((b) => {
      const active = b === chip;
      b.setAttribute("aria-pressed", String(active));
      b.classList.toggle("chip--active", active);
    });
    loadPopular();
  });

  loadPopular();

  try {
    const [{ items: categories }, { items: courses }] = await Promise.all([categoriesService.list(), coursesService.list()]);
    const count = (slug) => courses.filter((c) => c.category === slug).length;
    categoriesList.innerHTML = categories
      .map(
        (cat) => html`<li class="categories__item">
          <a class="category-card" href="./courses.html#/list?category=${cat.slug}">
            <span class="category-card__name">${cat.name}</span>
            <span class="category-card__count">${pluralize(count(cat.slug), "course")}</span>
          </a>
        </li>`
      )
      .join("");
    chips.insertAdjacentHTML(
      "beforeend",
      categories.map((cat) => html`<button class="chip" type="button" aria-pressed="false" data-filter="${cat.slug}">${cat.name}</button>`).join("")
    );
  } catch (error) {
    categoriesList.innerHTML = html`<li class="state state--error" role="alert"><p class="state__text">Categories are not available: ${error.message}</p></li>`;
  } finally {
    categoriesList.removeAttribute("aria-busy");
  }
}
