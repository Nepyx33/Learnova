// StaticApi: answers json-server style queries from a static copy of db.json.
// Used for the live preview on GitHub Pages, where json-server cannot run.
// Writes (POST / PATCH) are stored in localStorage, so they survive a reload.
import { storage } from "../core/utils.js";

const OVERLAY_KEY = "learnova:demo-db";

const compare = (a, b) => {
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  return String(a ?? "").localeCompare(String(b ?? ""));
};

const matchesSearch = (item, q) => JSON.stringify(item).toLowerCase().includes(q.toLowerCase());

export class StaticApi {
  constructor(url) {
    this.url = url;
    this.db = null;
  }

  async load() {
    if (!this.db) {
      const response = await fetch(this.url);
      if (!response.ok) {
        throw new Error(`Cannot load demo data (${response.status})`);
      }
      const base = await response.json();
      const overlay = storage.get(OVERLAY_KEY, {});
      this.db = { ...base, ...overlay };
    }
    return this.db;
  }

  save(collection) {
    const overlay = storage.get(OVERLAY_KEY, {});
    overlay[collection] = this.db[collection];
    storage.set(OVERLAY_KEY, overlay);
  }

  // "/topic5/courses/3" -> { collection: "t5_courses", id: 3 }
  parse(path) {
    const [, topic, resource, id] = path.split("/");
    const n = topic.replace("topic", "");
    return { collection: `t${n}_${resource}`, id: id ? Number(id) : null };
  }

  async request(method, path, { params = {}, data } = {}) {
    const db = await this.load();
    const { collection, id } = this.parse(path);
    const rows = db[collection] || [];

    if (method === "get" && id !== null) {
      const item = rows.find((row) => row.id === id);
      if (!item) {
        throw Object.assign(new Error("Not found"), { status: 404 });
      }
      return { data: item, total: 1 };
    }
    if (method === "get") {
      return this.query(rows, params);
    }
    if (method === "post") {
      const item = { ...data, id: rows.reduce((max, row) => Math.max(max, row.id), 0) + 1 };
      db[collection] = [...rows, item];
      this.save(collection);
      return { data: item, total: 1 };
    }
    if (method === "patch") {
      const index = rows.findIndex((row) => row.id === id);
      if (index < 0) {
        throw Object.assign(new Error("Not found"), { status: 404 });
      }
      rows[index] = { ...rows[index], ...data };
      this.save(collection);
      return { data: rows[index], total: 1 };
    }
    throw new Error(`Method ${method} is not supported in demo mode`);
  }

  // Supports: field=value (repeatable = OR), field_gte, field_lte, field_ne, field_like, q, _sort, _order, _page, _limit
  query(rows, params) {
    let result = rows.filter((row) =>
      Object.entries(params).every(([key, raw]) => {
        if (key.startsWith("_") || raw === undefined || raw === "") {
          return true;
        }
        const values = Array.isArray(raw) ? raw : [raw];
        if (key === "q") {
          return matchesSearch(row, values[0]);
        }
        const [field, op] = key.split(/_(gte|lte|ne|like)$/);
        const value = row[field];
        return values.some((v) => {
          if (op === "gte") {
            return Number(value) >= Number(v);
          }
          if (op === "lte") {
            return Number(value) <= Number(v);
          }
          if (op === "ne") {
            return String(value) !== String(v);
          }
          if (op === "like") {
            return String(value).toLowerCase().includes(String(v).toLowerCase());
          }
          return String(value) === String(v);
        });
      })
    );

    if (params._sort) {
      const fields = String(params._sort).split(",");
      const orders = String(params._order || "asc").split(",");
      result = [...result].sort((a, b) => {
        for (let i = 0; i < fields.length; i += 1) {
          const diff = compare(a[fields[i]], b[fields[i]]);
          if (diff !== 0) {
            return (orders[i] || orders[0]) === "desc" ? -diff : diff;
          }
        }
        return 0;
      });
    }

    const total = result.length;
    if (params._page) {
      const limit = Number(params._limit) || 10;
      const start = (Number(params._page) - 1) * limit;
      result = result.slice(start, start + limit);
    } else if (params._limit) {
      result = result.slice(0, Number(params._limit));
    }
    return { data: result, total };
  }
}
