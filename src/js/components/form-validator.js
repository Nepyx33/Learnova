// FormValidator: native constraint validation (required, pattern, min, max, maxlength, type)
// + readable messages under fields, aria-invalid, focus on the first invalid field.
const MESSAGES = {
  valueMissing: "This field is required.",
  typeMismatch: "Please enter a valid value.",
  patternMismatch: "The format is not correct.",
  tooShort: (f) => `Use at least ${f.minLength} characters.`,
  tooLong: (f) => `Use at most ${f.maxLength} characters.`,
  rangeUnderflow: (f) => `The minimum is ${f.min}.`,
  rangeOverflow: (f) => `The maximum is ${f.max}.`,
  stepMismatch: "Please enter a whole number."
};

export class FormValidator {
  constructor(form, { messages = {} } = {}) {
    this.form = form;
    this.custom = messages; // { fieldName: { patternMismatch: "..." } }
    this.form.noValidate = true;
    this.fields().forEach((field) => {
      field.addEventListener("blur", () => this.validateField(field));
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") {
          this.validateField(field);
        }
      });
    });
  }

  fields() {
    return [...this.form.elements].filter((f) => f.willValidate && f.name);
  }

  message(field) {
    const v = field.validity;
    const key = Object.keys(MESSAGES).find((k) => v[k]);
    if (!key) {
      return "";
    }
    const custom = this.custom[field.name]?.[key];
    const msg = custom || MESSAGES[key];
    return typeof msg === "function" ? msg(field) : msg;
  }

  errorNode(field) {
    const id = `${field.id || field.name}-error`;
    let node = document.getElementById(id);
    if (!node) {
      node = document.createElement("p");
      node.id = id;
      node.className = "field__error";
      const host = field.closest(".field, .checkbox, .plan, fieldset") || field.parentElement;
      host.append(node);
    }
    return node;
  }

  validateField(field) {
    const message = this.message(field);
    const node = this.errorNode(field);
    const described = (field.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== node.id);
    if (message) {
      field.setAttribute("aria-invalid", "true");
      node.textContent = message;
      field.setAttribute("aria-describedby", [...described, node.id].join(" "));
    } else {
      field.removeAttribute("aria-invalid");
      node.textContent = "";
      field.setAttribute("aria-describedby", described.join(" "));
    }
    return !message;
  }

  validate() {
    const invalid = this.fields().filter((field) => !this.validateField(field));
    if (invalid.length) {
      invalid[0].focus();
    }
    return invalid.length === 0;
  }
}
