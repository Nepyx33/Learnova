// Tiny hash router without libraries.
//   #/list?category=frontend&page=2  -> { name: "list", params: { category: "frontend", page: "2" } }
//   #/item/5                          -> { name: "item", id: "5", params: {} }
export class HashRouter {
  constructor() {
    this.listeners = new Set();
    window.addEventListener("hashchange", () => this.emit());
  }

  current() {
    const hash = window.location.hash.replace(/^#\/?/, "");
    const [path, query = ""] = hash.split("?");
    const [name = "", id] = path.split("/");
    return { name: name || "list", id: id ?? null, params: Object.fromEntries(new URLSearchParams(query)) };
  }

  static build(name, params = {}, id = null) {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0))
    ).toString();
    return `#/${name}${id !== null ? `/${id}` : ""}${query ? `?${query}` : ""}`;
  }

  navigate(name, params = {}, { id = null, replace = false } = {}) {
    const hash = HashRouter.build(name, params, id);
    if (hash === window.location.hash) {
      return;
    }
    if (replace) {
      history.replaceState(null, "", hash);
      this.emit();
    } else {
      window.location.hash = hash;
    }
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const route = this.current();
    this.listeners.forEach((fn) => fn(route));
  }
}
