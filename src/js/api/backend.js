// Chooses the data source:
//   live – json-server on localhost:5174 (npm run dev)
//   demo – StaticApi with a copy of db.json (GitHub Pages or when json-server is not running)
import { http, API_URL } from "./http.js";
import { StaticApi } from "./static-api.js";

const isLocalhost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const DEMO_DB_URL = `${import.meta.env.BASE_URL}data/db.json`;
// small network-like delay in demo mode, so loading states and the optimistic UI are visible
const DEMO_DELAY = { get: 250, write: 500 };
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class Backend {
  constructor() {
    this.mode = null;
    this.ready = null;
    this.demo = new StaticApi(DEMO_DB_URL);
  }

  // Resolves once: pings json-server, falls back to demo mode
  detect() {
    if (!this.ready) {
      this.ready = (async () => {
        if (isLocalhost) {
          try {
            await http.get("/topic5/categories", { timeout: 1500 });
            this.mode = "live";
            return this.mode;
          } catch {
            // json-server is not running -> demo mode
          }
        }
        this.mode = "demo";
        return this.mode;
      })();
    }
    return this.ready;
  }

  // Unified request: resolves to { data, total }
  async request(method, url, { params, data } = {}) {
    await this.detect();
    if (this.mode === "demo") {
      await wait(method === "get" ? DEMO_DELAY.get : DEMO_DELAY.write);
      if (method !== "get") {
        // keep the same failure simulation as the axios interceptor
        await http.request({ method, url: "/__demo__", adapter: () => Promise.resolve({ data: null, status: 200 }) });
      }
      return this.demo.request(method, url, { params, data });
    }
    const response = await http.request({ method, url, params, data, paramsSerializer: { indexes: null } });
    const total = Number(response.headers["x-total-count"] ?? (Array.isArray(response.data) ? response.data.length : 1));
    return { data: response.data, total };
  }
}

export const backend = new Backend();
export { API_URL };
