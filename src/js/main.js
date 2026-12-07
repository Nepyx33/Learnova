// Entry point: shared UI + page controller chosen by <body data-page="...">.
import { applyTranslations } from "./core/i18n.js";
import { MenuToggle } from "./components/menu-toggle.js";
import { initBookmarks } from "./components/bookmark.js";
import { showApiStatus } from "./components/api-status.js";
import { initHome } from "./pages/home.js";
import { initCourses } from "./pages/courses.js";
import { initCourse } from "./pages/course.js";
import { initEnrollment } from "./pages/enrollment.js";

const pages = {
  home: initHome,
  courses: initCourses,
  course: initCourse,
  enrollment: initEnrollment
};

applyTranslations(document);
document.querySelectorAll(".header__menu-toggle").forEach((button) => new MenuToggle(button));
initBookmarks(document);
showApiStatus();

const page = document.body.dataset.page;
if (pages[page]) {
  pages[page]().catch((error) => console.error(`[${page}]`, error));
}
