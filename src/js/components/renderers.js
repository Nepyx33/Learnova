// HTML renderers shared by pages (all values are escaped by the html`` tag)
import { html, raw, formatPrice, formatNumber } from "../core/utils.js";

const IMG = `${import.meta.env.BASE_URL}images/covers`;

// <picture> with WebP + JPEG fallback for a category cover
export const coverPicture = (category, { block, alt = "", sizes = "100vw", eager = false }) => html`
  <picture class="${block}__picture">
    <source type="image/webp" srcset="${IMG}/${category}-400.webp 400w, ${IMG}/${category}-800.webp 800w" sizes="${sizes}">
    <img class="${block}__img" src="${IMG}/${category}-400.jpg" srcset="${IMG}/${category}-400.jpg 400w, ${IMG}/${category}-800.jpg 800w"
      sizes="${sizes}" alt="${alt}" width="400" height="226" loading="${eager ? "eager" : "lazy"}" decoding="async">
  </picture>`;

const bookmarkIcon = raw(
  '<svg class="course-card__bookmark-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 21l-6-4.5L6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
);

export const courseCard = (c, { quickView = false } = {}) => html`
  <article class="course-card${c.saved ? " course-card--saved" : ""}" aria-labelledby="course-${c.id}-title" data-course-id="${c.id}" itemscope itemtype="https://schema.org/Course">
    <div class="course-card__media">
      ${raw(coverPicture(c.category, { block: "course-card", sizes: "(min-width: 1280px) 262px, (min-width: 768px) 45vw, 100vw" }))}
      ${c.tag ? raw(html`<span class="course-card__tag tag tag--${c.tag.toLowerCase()}">${c.tag}</span>`) : ""}
      <button class="course-card__bookmark" type="button" data-bookmark="${c.id}" aria-pressed="${c.saved ? "true" : "false"}" aria-label="Save “${c.title}” to wishlist">${bookmarkIcon}</button>
    </div>
    <div class="course-card__body">
      <p class="course-card__meta">
        <span class="course-card__level badge badge--${c.level.toLowerCase()}">${c.level}</span>
        <span class="course-card__category" itemprop="about">${c.categoryName}</span>
      </p>
      <h3 class="course-card__title" id="course-${c.id}-title" itemprop="name">
        <a class="course-card__link" href="./course-details.html?id=${c.id}" itemprop="url">${c.title}</a>
      </h3>
      <meta itemprop="description" content="${c.description}">
      <p class="course-card__instructor">by <span itemprop="author" itemscope itemtype="https://schema.org/Person"><span itemprop="name">${c.instructor}</span></span></p>
      <span itemprop="provider" itemscope itemtype="https://schema.org/Organization"><meta itemprop="name" content="Learnova"></span>
      <p class="course-card__stats">
        <span class="course-card__rating rating" itemprop="aggregateRating" itemscope itemtype="https://schema.org/AggregateRating">
          <span class="visually-hidden">Rating: </span><span itemprop="ratingValue">${c.rating}</span><span class="visually-hidden"> out of 5</span>
          <meta itemprop="bestRating" content="5"><meta itemprop="ratingCount" content="${c.reviewsCount}">
          <span class="rating__count">(${formatNumber(c.reviewsCount)}<span class="visually-hidden"> reviews</span>)</span>
        </span>
        <span class="course-card__duration"><time datetime="PT${c.hours}H">${c.hours} h</time></span>
      </p>
      <p class="course-card__footer">
        <span class="course-card__price price" itemprop="offers" itemscope itemtype="https://schema.org/Offer">
          <meta itemprop="priceCurrency" content="USD">
          <data class="price__current" itemprop="price" value="${c.price}">${formatPrice(c.price)}</data>
          ${c.oldPrice ? raw(html`<s class="price__old"><span class="visually-hidden">Old price: </span>$${c.oldPrice}</s>`) : ""}
        </span>
        ${quickView ? raw(html`<a class="course-card__quick" href="#/item/${c.id}" aria-label="Quick view: ${c.title}">Quick view</a>`) : raw(html`<span class="course-card__lessons">${c.lessons} lessons</span>`)}
      </p>
    </div>
  </article>`;

export const courseCardSkeleton = () => `
  <div class="course-card course-card--skeleton">
    <div class="course-card__media skeleton"></div>
    <div class="course-card__body">
      <span class="skeleton skeleton--text skeleton--short"></span>
      <span class="skeleton skeleton--title"></span>
      <span class="skeleton skeleton--text"></span>
      <span class="skeleton skeleton--text skeleton--short"></span>
    </div>
  </div>`;

export const stars = (rating) => {
  const full = Math.round(Number(rating));
  return html`<span class="stars" aria-hidden="true">${"★".repeat(full)}<span class="stars__empty">${"★".repeat(5 - full)}</span></span>`;
};
