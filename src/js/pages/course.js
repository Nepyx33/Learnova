// Course details: course + instructor + reviews + related course from json-server (?id=1)
import { coursesService, instructorsService, reviewsService } from "../services/index.js";
import { courseCard, coverPicture } from "../components/renderers.js";
import { toast } from "../components/toast.js";
import { html, raw, formatNumber, formatPrice, pluralize } from "../core/utils.js";

const dateLabel = (iso) => new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

const renderCourse = (c, instructor, reviews, related) => html`
  <article class="course" itemscope itemtype="https://schema.org/Course">
    <meta itemprop="inLanguage" content="en">
    <meta itemprop="educationalLevel" content="${c.level}">
    <meta itemprop="timeRequired" content="PT${c.hours}H">
    <span itemprop="provider" itemscope itemtype="https://schema.org/Organization"><meta itemprop="name" content="Learnova"></span>

    <header class="course-hero">
      <div class="course-hero__inner container">
        <div class="course-hero__info">
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <ol class="breadcrumbs__list">
              <li class="breadcrumbs__item"><a class="breadcrumbs__link" href="./index.html">Home</a></li>
              <li class="breadcrumbs__item"><a class="breadcrumbs__link" href="./courses.html">Courses</a></li>
              <li class="breadcrumbs__item"><a class="breadcrumbs__link" href="./courses.html#/list?category=${c.category}">${c.categoryName}</a></li>
              <li class="breadcrumbs__item"><span class="breadcrumbs__current" aria-current="page">${c.title}</span></li>
            </ol>
          </nav>
          <p class="course-hero__tags">
            ${c.tag ? raw(html`<span class="tag tag--${c.tag.toLowerCase()}">${c.tag}</span>`) : ""}
            <span class="badge badge--${c.level.toLowerCase()}">${c.level}</span>
            <span class="course-hero__category" itemprop="about">${c.categoryName}</span>
          </p>
          <h1 class="course-hero__title" itemprop="name">${c.title}</h1>
          <p class="course-hero__description" itemprop="description">${c.description}</p>
          <ul class="course-hero__stats">
            <li class="course-hero__stat" itemprop="aggregateRating" itemscope itemtype="https://schema.org/AggregateRating">
              <span class="visually-hidden">Rating: </span><strong itemprop="ratingValue">${c.rating}</strong>
              <meta itemprop="bestRating" content="5"><meta itemprop="ratingCount" content="${c.reviewsCount}">
              <span>(${formatNumber(c.reviewsCount)} reviews)</span>
            </li>
            <li class="course-hero__stat">${formatNumber(c.students)} students</li>
            <li class="course-hero__stat"><time datetime="PT${c.hours}H">${c.hours} hours</time> of video</li>
            <li class="course-hero__stat">Language: ${c.language}</li>
          </ul>
          <p class="course-hero__author">Created by
            <span itemprop="author" itemscope itemtype="https://schema.org/Person"><a class="course-hero__author-link" href="#instructor"><span itemprop="name">${c.instructor}</span></a></span>
            · Added <time datetime="${c.createdAt}">${dateLabel(c.createdAt)}</time>
          </p>
        </div>

        <aside class="course-hero__purchase purchase" aria-labelledby="purchase-title">
          ${raw(coverPicture(c.category, { block: "purchase", alt: `Course preview: ${c.title}`, sizes: "(min-width: 1280px) 357px, 100vw", eager: true }))}
          <h2 class="visually-hidden" id="purchase-title">Enroll in this course</h2>
          <div class="purchase__body" itemprop="offers" itemscope itemtype="https://schema.org/Offer">
            <meta itemprop="priceCurrency" content="USD">
            <p class="purchase__price price">
              <data class="price__current" itemprop="price" value="${c.price}">${formatPrice(c.price)}</data>
              ${c.oldPrice ? raw(html`<s class="price__old"><span class="visually-hidden">Old price: </span>$${c.oldPrice}</s><span class="price__save">Save ${Math.round((1 - c.price / c.oldPrice) * 100)}%</span>`) : ""}
            </p>
            <a class="purchase__enroll button button--primary" href="./enrollment.html?course=${c.id}">Enroll now</a>
            <button class="purchase__wishlist button button--secondary" type="button" data-bookmark="${c.id}" aria-pressed="${c.saved ? "true" : "false"}">
              <span class="purchase__wishlist-off">Add to wishlist</span><span class="purchase__wishlist-on">In your wishlist ✓</span>
            </button>
            <p class="purchase__guarantee">30-day money-back guarantee</p>
            <h3 class="purchase__includes-title">This course includes</h3>
            <ul class="purchase__includes">
              <li class="purchase__include">${c.hours} hours of on-demand video</li>
              <li class="purchase__include">${c.lessons} lessons</li>
              <li class="purchase__include">Certificate of completion</li>
              <li class="purchase__include">Access on mobile and desktop</li>
            </ul>
          </div>
        </aside>
      </div>
    </header>

    <div class="course__content container">
      <div class="course__main">
        <section class="course__section learn" aria-labelledby="learn-title">
          <h2 class="learn__title" id="learn-title">What you’ll learn</h2>
          <ul class="learn__list">${c.learn.map((item) => raw(html`<li class="learn__item" itemprop="teaches">${item}</li>`))}</ul>
        </section>

        <section class="course__section curriculum" id="curriculum" aria-labelledby="curriculum-title">
          <header class="curriculum__header">
            <h2 class="curriculum__title" id="curriculum-title">Course curriculum</h2>
            <p class="curriculum__summary">${c.modules.length} modules · ${c.lessons} lessons · ${c.hours}h total</p>
          </header>
          ${c.modules.map((m, i) =>
            raw(html`<details class="module"${raw(i === 0 ? " open" : "")}>
              <summary class="module__summary">
                <span class="module__title">Module ${i + 1} · ${m.title}</span>
                <span class="module__meta">${m.lessons.length} lessons · ${m.duration}</span>
              </summary>
              <table class="module__table">
                <caption class="visually-hidden">Lessons of module ${i + 1}: ${m.title}</caption>
                <thead class="module__thead"><tr><th scope="col">Lesson</th><th scope="col">Duration</th><th scope="col">Access</th></tr></thead>
                <tbody>${m.lessons.map((l) =>
                  raw(html`<tr class="module__row">
                    <th class="module__lesson" scope="row">${l.title}</th>
                    <td class="module__duration">${l.duration}</td>
                    <td class="module__access">${l.preview ? raw('<span class="module__preview">Free preview</span>') : "Enrolled students"}</td>
                  </tr>`)
                )}</tbody>
              </table>
            </details>`)
          )}
        </section>

        ${instructor
          ? raw(html`<section class="course__section instructor" id="instructor" aria-labelledby="instructor-title">
          <h2 class="instructor__heading" id="instructor-title">Your instructor</h2>
          <div class="instructor__card" itemprop="instructor" itemscope itemtype="https://schema.org/Person">
            <span class="instructor__avatar" aria-hidden="true">${instructor.name.split(" ").map((w) => w[0]).join("")}</span>
            <h3 class="instructor__name" itemprop="name">${instructor.name}</h3>
            <p class="instructor__role" itemprop="jobTitle">${instructor.role}</p>
            <ul class="instructor__stats">
              <li class="instructor__stat">${instructor.rating} instructor rating</li>
              <li class="instructor__stat">${formatNumber(instructor.students)} students</li>
              <li class="instructor__stat">${pluralize(instructor.courses, "course")}</li>
            </ul>
            <p class="instructor__bio" itemprop="description">${instructor.bio}</p>
          </div>
        </section>`)
          : ""}

        <section class="course__section reviews" id="reviews" aria-labelledby="reviews-title">
          <header class="reviews__header">
            <h2 class="reviews__title" id="reviews-title">Student reviews</h2>
            <p class="reviews__summary"><strong>${c.rating}</strong> out of 5 · ${formatNumber(c.reviewsCount)} reviews</p>
          </header>
          <ul class="reviews__list">
            ${reviews.length
              ? reviews.map((r) =>
                  raw(html`<li class="reviews__item">
                <article class="review" itemprop="review" itemscope itemtype="https://schema.org/Review">
                  <header class="review__header">
                    <h3 class="review__author" itemprop="author" itemscope itemtype="https://schema.org/Person"><span itemprop="name">${r.author}</span></h3>
                    <p class="review__date"><time datetime="${r.date}" itemprop="datePublished">${dateLabel(r.date)}</time></p>
                    <p class="review__rating" itemprop="reviewRating" itemscope itemtype="https://schema.org/Rating">
                      <span class="visually-hidden">Rating: </span><span itemprop="ratingValue">${r.rating}</span> / <span itemprop="bestRating">5</span>
                    </p>
                  </header>
                  <p class="review__text" itemprop="reviewBody">${r.text}</p>
                  <button class="review__helpful" type="button" data-helpful="${r.id}" data-count="${r.helpful}" aria-pressed="false">Helpful <span class="review__helpful-count">${r.helpful}</span></button>
                </article>
              </li>`)
                )
              : raw('<li class="state state--empty"><p class="state__text">No reviews yet.</p></li>')}
          </ul>
        </section>
      </div>

      <aside class="course__aside" aria-label="More about this course">
        <section class="aside-card" aria-labelledby="skills-title">
          <h2 class="aside-card__title" id="skills-title">Skills you’ll gain</h2>
          <ul class="aside-card__chips">${c.skills.map((s) => raw(html`<li class="chip">${s}</li>`))}</ul>
        </section>
        <section class="aside-card" aria-labelledby="requirements-title">
          <h2 class="aside-card__title" id="requirements-title">Requirements</h2>
          <ul class="aside-card__list">${c.requirements.map((r) => raw(html`<li class="aside-card__item" itemprop="coursePrerequisites">${r}</li>`))}</ul>
        </section>
        ${related
          ? raw(html`<section class="aside-card related" aria-labelledby="related-title">
          <h2 class="aside-card__title" id="related-title">More in ${c.categoryName}</h2>
          ${raw(courseCard(related))}
        </section>`)
          : ""}
      </aside>
    </div>
  </article>`;

// Optimistic "Helpful" counter (bonus): +1 at once, rollback if PATCH fails
const initHelpful = (root) => {
  root.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-helpful]");
    if (!button || button.getAttribute("aria-pressed") === "true") {
      return;
    }
    const counter = button.querySelector(".review__helpful-count");
    const before = Number(button.dataset.count);
    button.setAttribute("aria-pressed", "true");
    counter.textContent = before + 1;
    try {
      await reviewsService.update(Number(button.dataset.helpful), { helpful: before + 1 });
      button.dataset.count = before + 1;
    } catch (error) {
      button.setAttribute("aria-pressed", "false");
      counter.textContent = before;
      toast.show(`Could not save your vote: ${error.message}. Change was undone.`, "error");
    }
  });
};

export async function initCourse() {
  const root = document.querySelector("[data-course-root]");
  const id = Number(new URLSearchParams(window.location.search).get("id")) || 1;
  initHelpful(root);

  const load = async () => {
    root.setAttribute("aria-busy", "true");
    try {
      const course = await coursesService.get(id);
      const [instructor, { items: reviews }, { items: related }] = await Promise.all([
        instructorsService.get(course.instructorId).catch(() => null),
        reviewsService.list({ courseId: course.id, _sort: "date", _order: "desc" }),
        coursesService.list({ category: course.category, id_ne: course.id, _sort: "rating", _order: "desc", _limit: 1 })
      ]);
      document.title = `${course.title} · Learnova`;
      root.innerHTML = renderCourse(course, instructor, reviews, related[0]);
    } catch (error) {
      const notFound = error.status === 404 || error.response?.status === 404;
      root.innerHTML = html`<div class="container">
        <div class="state state--error state--page" role="alert">
          <h1 class="state__title">${notFound ? "Course not found" : "Could not load the course"}</h1>
          <p class="state__text">${notFound ? `There is no course with id ${id}.` : error.message}</p>
          <p class="state__actions">
            ${notFound ? "" : raw('<button class="button button--secondary" type="button" data-retry>Try again</button>')}
            <a class="button button--primary" href="./courses.html">All courses</a>
          </p>
        </div>
      </div>`;
      root.querySelector("[data-retry]")?.addEventListener("click", load);
    } finally {
      root.removeAttribute("aria-busy");
    }
  };
  load();
}
