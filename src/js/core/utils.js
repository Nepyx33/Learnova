export const qs = (sel, el = document) => el.querySelector(sel);
export const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];
export const el = (tag, attrs = {}) => Object.assign(document.createElement(tag), attrs);

// Escapes text for safe insertion into HTML templates
export const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Tagged template: every ${value} is escaped, arrays are joined, raw() skips escaping
const RAW = Symbol("raw");
export const raw = (value) => ({ [RAW]: true, value: String(value) });
export const html = (strings, ...values) =>
  strings.reduce((out, str, i) => {
    if (i >= values.length) {
      return out + str;
    }
    const v = values[i];
    const text = Array.isArray(v)
      ? v.map((x) => (x && x[RAW] ? x.value : escapeHtml(x))).join("")
      : v && v[RAW]
        ? v.value
        : escapeHtml(v);
    return out + str + text;
  }, "");

export const debounce = (fn, ms = 300) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
};

export const formatPrice = (price) => (Number(price) === 0 ? "Free" : `$${price}`);
export const formatNumber = (n) => Number(n).toLocaleString("en-US");
export const pluralize = (n, word) => `${formatNumber(n)} ${word}${Number(n) === 1 ? "" : "s"}`;

// localStorage wrapper that never throws (private mode, quota)
export const storage = {
  get(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage is not available – the app still works without it
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
};
