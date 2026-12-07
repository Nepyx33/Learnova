// Static page content for the EJS partials: navigation, footer and marketing copy.
// Courses, categories, instructors and reviews are loaded at runtime from json-server (api/db.json, /topic5/*).

export const IMG = "./src/assets/images";

export const nav = [
  { id: "home", label: "Home", href: "./index.html", i18n: "nav.home" },
  { id: "courses", label: "Courses", href: "./courses.html", i18n: "nav.courses" },
  { id: "course", label: "Course details", href: "./course-details.html", i18n: "nav.courseDetails" },
  { id: "enrollment", label: "Enrollment", href: "./enrollment.html", i18n: "nav.enrollment" }
];

export const features = [
  { title: "Project-based learning", text: "Every course ends with a portfolio project reviewed by a mentor." },
  { title: "Mentors from the industry", text: "Learn from engineers who work at product companies and startups." },
  { title: "Certificate of completion", text: "Share a verified certificate on LinkedIn and in your CV." }
];

export const footerLinks = [
  { title: "Courses", i18n: "footer.courses", links: [["Frontend", "./courses.html?category=frontend"], ["Backend", "./courses.html?category=backend"], ["Data Science", "./courses.html?category=data-science"], ["DevOps & Cloud", "./courses.html?category=devops"]] },
  { title: "Learn", i18n: "footer.learn", links: [["All courses", "./courses.html"], ["Featured course", "./course-details.html"], ["Enroll", "./enrollment.html"]] },
  { title: "Support", i18n: "footer.support", links: [["Why Learnova", "./index.html#why"], ["Contact us", "mailto:hello@learnova.example"]] }
];

export const site = { IMG, nav, features, footerLinks };
