// Enrollment: course summary from the API, plan + promo price calculation,
// validated form, draft in localStorage, POST /topic5/enrollments.
import { coursesService, enrollmentsService } from "../services/index.js";
import { FormValidator } from "../components/form-validator.js";
import { coverPicture } from "../components/renderers.js";
import { toast } from "../components/toast.js";
import { html, raw, formatPrice, storage, debounce } from "../core/utils.js";

const MENTOR_EXTRA = 80;
const PROMO_CODES = { LEARN10: 0.1, STUDENT20: 0.2 };
const DRAFT_KEY = "learnova:enroll-draft";
const DRAFT_FIELDS = ["firstName", "lastName", "email", "phone", "plan", "startDate", "experience", "hours", "goal", "newsletter"];

export async function initEnrollment() {
  const form = document.querySelector("[data-enroll-form]");
  const promoForm = document.querySelector("[data-promo-form]");
  const promoInput = promoForm.querySelector("input[name=promo]");
  const promoMessage = document.querySelector("[data-promo-message]");
  const submit = form.querySelector("[data-submit]");
  const courseId = Number(new URLSearchParams(window.location.search).get("course")) || 1;
  const validator = new FormValidator(form, {
    messages: {
      firstName: { patternMismatch: "Use letters, spaces, apostrophes or hyphens." },
      lastName: { patternMismatch: "Use letters, spaces, apostrophes or hyphens." },
      phone: { patternMismatch: "Use the format +380 67 123 45 67." },
      email: { patternMismatch: "Enter an email like name@example.com.", typeMismatch: "Enter an email like name@example.com." },
      terms: { valueMissing: "Please accept the terms to continue." }
    }
  });
  let course = null;
  let discount = 0;

  form.elements.courseId.value = courseId;
  document.querySelectorAll("[data-back-link]").forEach((a) => (a.href = `./course-details.html?id=${courseId}`));

  // ---- price summary ----
  const prices = () => {
    const base = course ? course.price : 0;
    return { "self-paced": base, mentor: base + MENTOR_EXTRA };
  };
  const renderSummary = () => {
    if (!course) {
      return;
    }
    const plan = form.elements.plan.value;
    const base = prices()[plan];
    const off = Math.round(base * discount * 100) / 100;
    document.querySelectorAll("[data-plan-price]").forEach((node) => (node.textContent = formatPrice(prices()[node.dataset.planPrice])));
    document.querySelector("[data-summary-plan]").textContent = plan === "mentor" ? "With mentor plan" : "Self-paced plan";
    document.querySelector("[data-summary-base]").textContent = formatPrice(base);
    const discountRow = document.querySelector("[data-summary-discount-row]");
    discountRow.hidden = off === 0;
    document.querySelector("[data-summary-discount]").textContent = `−$${off}`;
    document.querySelector("[data-summary-total]").textContent = formatPrice(Math.max(0, base - off));
    return Math.max(0, base - off);
  };

  // ---- draft in localStorage ----
  const saveDraft = debounce(() => {
    const data = new FormData(form);
    const draft = Object.fromEntries(DRAFT_FIELDS.map((name) => [name, name === "newsletter" ? data.has(name) : data.get(name)]));
    storage.set(DRAFT_KEY, draft);
  }, 300);
  const restoreDraft = () => {
    const draft = storage.get(DRAFT_KEY);
    if (!draft) {
      return;
    }
    DRAFT_FIELDS.forEach((name) => {
      const field = form.elements[name];
      if (!field || draft[name] === null || draft[name] === undefined) {
        return;
      }
      if (name === "newsletter") {
        field.checked = Boolean(draft[name]);
      } else {
        field.value = draft[name];
      }
    });
    toast.show("Your saved answers were restored.", "info", 3000);
  };
  restoreDraft();
  form.addEventListener("input", saveDraft);
  form.addEventListener("change", () => {
    saveDraft();
    renderSummary();
  });

  // ---- promo code ----
  promoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const code = promoInput.value.trim().toUpperCase();
    if (!promoInput.checkValidity()) {
      promoInput.setAttribute("aria-invalid", "true");
      promoMessage.textContent = "Enter 4–12 letters or digits.";
      promoMessage.className = "promo__help promo__help--error";
      return;
    }
    if (PROMO_CODES[code]) {
      discount = PROMO_CODES[code];
      promoInput.removeAttribute("aria-invalid");
      promoMessage.textContent = `Code ${code} applied: −${discount * 100}%.`;
      promoMessage.className = "promo__help promo__help--success";
      document.querySelector("[data-summary-discount-label]").textContent = `Promo ${code}`;
    } else {
      discount = 0;
      promoInput.setAttribute("aria-invalid", "true");
      promoMessage.textContent = "This code is not valid.";
      promoMessage.className = "promo__help promo__help--error";
    }
    renderSummary();
  });

  // ---- course from API ----
  const summaryCourse = document.querySelector("[data-summary-course]");
  try {
    course = await coursesService.get(courseId);
    summaryCourse.innerHTML = html`
      ${raw(coverPicture(course.category, { block: "summary", sizes: "88px" }))}
      <p class="summary__course-title"><a href="./course-details.html?id=${course.id}">${course.title}</a></p>
      <p class="summary__course-meta">${course.instructor} · ${course.hours} h</p>`;
    document.querySelector(".page-header__title").textContent = `Enroll in “${course.title}”`;
    renderSummary();
  } catch (error) {
    summaryCourse.innerHTML = html`<p class="field__error" role="alert">Could not load the course: ${error.message}</p>`;
    submit.disabled = true;
  }

  // ---- submit ----
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validator.validate()) {
      toast.show("Please fix the highlighted fields.", "error");
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    const payload = {
      courseId,
      courseTitle: course?.title,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      phone: data.phone || null,
      plan: data.plan,
      startDate: data.startDate,
      experience: data.experience,
      hours: Number(data.hours),
      goal: data.goal || "",
      newsletter: data.newsletter === "on",
      total: renderSummary(),
      createdAt: new Date().toISOString()
    };
    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
    submit.textContent = "Sending…";
    try {
      const saved = await enrollmentsService.create(payload);
      storage.remove(DRAFT_KEY);
      storage.set("learnova:last-enrollment", saved);
      document.querySelector('[data-step="details"]').classList.replace("stepper__step--current", "stepper__step--done");
      document.querySelector('[data-step="details"]').removeAttribute("aria-current");
      const confirm = document.querySelector('[data-step="confirm"]');
      confirm.classList.add("stepper__step--current");
      confirm.setAttribute("aria-current", "step");
      form.outerHTML = html`<section class="enrollment__form enroll-success" tabindex="-1" aria-labelledby="success-title" data-success>
        <h2 class="enroll-success__title" id="success-title">You are enrolled! 🎉</h2>
        <p class="enroll-success__text">Thank you, ${payload.firstName}. Enrollment #${saved.id} for “${payload.courseTitle}” is saved. We will send the details to ${payload.email}.</p>
        <p class="enroll-success__text">Plan: ${payload.plan === "mentor" ? "With mentor" : "Self-paced"} · Start: ${payload.startDate} · Total: ${formatPrice(payload.total)}</p>
        <p class="enroll-success__actions">
          <a class="button button--primary" href="./course-details.html?id=${courseId}">Back to the course</a>
          <a class="button button--secondary" href="./courses.html">Browse more courses</a>
        </p>
      </section>`;
      document.querySelector("[data-success]").focus();
      toast.show("Enrollment saved", "success");
    } catch (error) {
      toast.show(`Could not send the form: ${error.message}. Your answers are kept.`, "error", 6000);
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
      submit.textContent = "Confirm enrollment";
    }
  });
}
