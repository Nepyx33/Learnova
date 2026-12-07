// Optimistic "Save to wishlist" (bonus): the UI changes at once,
// PATCH goes to json-server, and on error the change is rolled back.
import { coursesService } from "../services/index.js";
import { toast } from "./toast.js";

const setState = (button, saved) => {
  button.setAttribute("aria-pressed", String(saved));
  button.closest(".course-card")?.classList.toggle("course-card--saved", saved);
};

export function initBookmarks(root = document) {
  root.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-bookmark]");
    if (!button || button.dataset.busy) {
      return;
    }
    const id = Number(button.dataset.bookmark);
    const next = button.getAttribute("aria-pressed") !== "true";
    setState(button, next); // optimistic update
    button.dataset.busy = "1";
    try {
      await coursesService.update(id, { saved: next });
      toast.show(next ? "Saved to your wishlist" : "Removed from your wishlist", "success", 2500);
    } catch (error) {
      setState(button, !next); // rollback
      toast.show(`Could not update wishlist: ${error.message}. Change was undone.`, "error");
    } finally {
      delete button.dataset.busy;
    }
  });
}
