// Toast notifications (aria-live region)
import { el } from "../core/utils.js";

class Toaster {
  constructor() {
    this.region = null;
  }

  ensure() {
    if (!this.region) {
      this.region = el("div", { className: "toasts" });
      this.region.setAttribute("aria-live", "polite");
      this.region.setAttribute("role", "status");
      document.body.append(this.region);
    }
    return this.region;
  }

  show(message, type = "info", timeout = 4000) {
    const toast = el("p", { className: `toast toast--${type}`, textContent: message });
    this.ensure().append(toast);
    setTimeout(() => {
      toast.classList.add("toast--leaving");
      setTimeout(() => toast.remove(), 300);
    }, timeout);
  }
}

export const toast = new Toaster();
