// ItemService: one instance per json-server resource.
// list() supports filters, search, sorting and pagination; GET results are cached.
import { backend } from "../api/backend.js";
import { cache } from "../core/cache.js";

export class ItemService {
  constructor(endpoint) {
    this.endpoint = endpoint;
  }

  key(path, params = {}) {
    const sorted = Object.keys(params)
      .sort()
      .map((k) => `${k}=${[].concat(params[k]).join(",")}`)
      .join("&");
    return `${path}?${sorted}`;
  }

  // -> { items, total }
  async list(params = {}) {
    const result = await cache.wrap(this.key(this.endpoint, params), () => backend.request("get", this.endpoint, { params }));
    return { items: result.data, total: result.total };
  }

  async get(id) {
    const path = `${this.endpoint}/${id}`;
    const result = await cache.wrap(this.key(path), () => backend.request("get", path));
    return result.data;
  }

  async create(data) {
    const result = await backend.request("post", this.endpoint, { data });
    cache.invalidate(this.endpoint);
    return result.data;
  }

  async update(id, patch) {
    const result = await backend.request("patch", `${this.endpoint}/${id}`, { data: patch });
    cache.invalidate(this.endpoint);
    return result.data;
  }
}
