// Paginator: numbered pages with ellipsis + Previous / Next, keyboard friendly (real buttons).
import { html } from "../core/utils.js";

export class Paginator {
  constructor(nav, { onChange, compact = false }) {
    this.nav = nav;
    this.onChange = onChange;
    this.compact = compact;
    this.nav.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-page]");
      if (button && !button.disabled) {
        this.onChange(Number(button.dataset.page));
      }
    });
  }

  static pages(current, total) {
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const set = new Set([1, total, current - 1, current, current + 1]);
    const list = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
    return list.flatMap((p, i) => (i > 0 && p - list[i - 1] > 1 ? ["…", p] : [p]));
  }

  render({ page, total, limit }) {
    const pageCount = Math.max(1, Math.ceil(total / limit));
    this.nav.hidden = pageCount <= 1;
    if (pageCount <= 1) {
      this.nav.innerHTML = "";
      return;
    }
    const items = this.compact
      ? [html`<li class="pagination__item"><span class="pagination__status">Page ${page} of ${pageCount}</span></li>`]
      : Paginator.pages(page, pageCount).map((p) =>
          p === "…"
            ? `<li class="pagination__item"><span class="pagination__ellipsis" aria-hidden="true">…</span></li>`
            : `<li class="pagination__item"><button class="pagination__link${p === page ? " pagination__link--current" : ""}" type="button" data-page="${p}" aria-label="Page ${p}"${p === page ? ' aria-current="page"' : ""}>${p}</button></li>`
        );
    this.nav.innerHTML = `<ul class="pagination__list">
      <li class="pagination__item"><button class="pagination__link" type="button" data-page="${page - 1}" ${page <= 1 ? "disabled" : ""}>Previous</button></li>
      ${items.join("")}
      <li class="pagination__item"><button class="pagination__link" type="button" data-page="${page + 1}" ${page >= pageCount ? "disabled" : ""}>Next</button></li>
    </ul>`;
  }
}
