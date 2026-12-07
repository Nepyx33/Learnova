// ListView: renders a list into a container and shows loading / error / empty states.
import { html, raw } from "../core/utils.js";

export class ListView {
  constructor(container, { renderItem, skeleton, skeletonCount = 6, emptyText = "Nothing found.", itemClass = "" }) {
    this.container = container;
    this.renderItem = renderItem;
    this.skeleton = skeleton;
    this.skeletonCount = skeletonCount;
    this.emptyText = emptyText;
    this.itemClass = itemClass;
    this.onRetry = null;
    this.container.addEventListener("click", (event) => {
      if (event.target.closest("[data-retry]") && this.onRetry) {
        this.onRetry();
      }
    });
  }

  loading() {
    this.container.setAttribute("aria-busy", "true");
    this.container.innerHTML = Array.from({ length: this.skeletonCount }, () => `<li class="${this.itemClass}" aria-hidden="true">${this.skeleton()}</li>`).join("");
  }

  error(message, onRetry) {
    this.onRetry = onRetry;
    this.container.removeAttribute("aria-busy");
    this.container.innerHTML = html`<li class="state state--error" role="alert">
      <p class="state__title">Could not load data</p>
      <p class="state__text">${message}</p>
      <button class="button button--secondary button--small" type="button" data-retry>Try again</button>
    </li>`;
  }

  render(items) {
    this.container.removeAttribute("aria-busy");
    if (!items.length) {
      this.container.innerHTML = html`<li class="state state--empty">
        <p class="state__title">${this.emptyText}</p>
        <p class="state__text">Try another search or clear some filters.</p>
      </li>`;
      return;
    }
    this.container.innerHTML = items.map((item) => html`<li class="${this.itemClass}">${raw(this.renderItem(item))}</li>`).join("");
  }
}
