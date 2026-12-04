import { UI_LOCALE_DICT } from "./UiLocaleDict.js";

/**
 * Global singleton managing live Vietnamese / English switching, persistence, and DOM auto-translation.
 */
class LocalizationService {
  /** Loads saved language preference ("vi" or "en") from localStorage. */
  constructor() {
    this.lang = localStorage.getItem("tet_lang") === "en" ? "en" : "vi";
    this.listeners = new Set();
  }

  /** Returns true when English is the active language. */
  isEn() { return this.lang === "en"; }

  /** Picks either the Vietnamese or English string inline for concise story scripts. */
  pick(viText, enText) { return this.lang === "en" ? enText : viText; }

  /** Looks up a UI dictionary key for the active language. */
  t(key) { return UI_LOCALE_DICT[this.lang]?.[key] ?? UI_LOCALE_DICT.vi[key] ?? key; }

  /** Switches active language, persists it, updates static DOM nodes, and notifies subscribers. */
  setLang(nextLang) {
    const normalized = nextLang === "en" ? "en" : "vi";
    if (this.lang === normalized) return;
    this.lang = normalized;
    localStorage.setItem("tet_lang", normalized);
    this.applyDom();
    for (const fn of this.listeners) fn(normalized);
  }

  /** Subscribes a callback invoked whenever the user switches language. */
  onChange(fn) { this.listeners.add(fn); }

  /** Translates all declarative [data-i18n] and [data-i18n-placeholder] DOM elements. */
  applyDom() {
    document.documentElement.lang = this.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = this.t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", this.t(el.getAttribute("data-i18n-placeholder")));
    });
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang-btn") === this.lang);
    });
  }
}

export const i18n = new LocalizationService();
