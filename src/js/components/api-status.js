// Banner under the header that explains demo mode (live preview without json-server)
import { backend } from "../api/backend.js";
import { el } from "../core/utils.js";

export async function showApiStatus() {
  const mode = await backend.detect();
  if (mode !== "demo") {
    return;
  }
  const banner = el("p", { className: "api-status" });
  banner.setAttribute("role", "note");
  banner.innerHTML =
    "<strong>Demo mode:</strong> json-server is not running here, data comes from a static copy of <code>db.json</code> and your changes are saved in this browser. Run <code>npm run dev</code> to use the API.";
  document.querySelector(".header")?.after(banner);
}
