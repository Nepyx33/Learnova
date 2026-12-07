// Burger menu for phones and tablets: keeps aria-expanded in sync, closes on Escape.
export class MenuToggle {
  constructor(button) {
    this.button = button;
    this.menu = document.getElementById(button.getAttribute("aria-controls"));
    if (!this.menu) {
      return;
    }
    document.documentElement.classList.add("has-js-menu");
    this.button.addEventListener("click", () => (this.isOpen() ? this.close() : this.open()));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.isOpen()) {
        this.close();
        this.button.focus();
      }
    });
  }

  isOpen() {
    return this.button.getAttribute("aria-expanded") === "true";
  }

  open() {
    this.button.setAttribute("aria-expanded", "true");
    this.button.setAttribute("aria-label", "Close main menu");
    this.menu.classList.add("header__nav--open");
  }

  close() {
    this.button.setAttribute("aria-expanded", "false");
    this.button.setAttribute("aria-label", "Open main menu");
    this.menu.classList.remove("header__nav--open");
  }
}
