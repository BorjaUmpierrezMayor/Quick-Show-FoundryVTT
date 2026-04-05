/**
 * Quick Show – Image browser application for the GM.
 * @module browser
 */

import { MODULE_ID, isImage, fileName, showImageToPlayers } from "./shared.mjs";

export class QuickShowBrowser extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.api.ApplicationV2
) {
  constructor(options = {}) {
    super(options);
    this.currentPath = "";
    this.contents = { dirs: [], files: [] };
    this.history = [];
    this.favorites = game.settings.get(MODULE_ID, "favorites") ?? [];
  }

  static DEFAULT_OPTIONS = {
    id: "quick-show-browser",
    tag: "div",
    window: {
      icon: "fas fa-images",
      title: "QUICK_SHOW.BrowserTitle",
      resizable: true,
      minimizable: true,
    },
    position: { width: 680, height: 600 },
  };

  static PARTS = {
    body: { template: `modules/${MODULE_ID}/templates/browser.hbs` },
  };

  /* ---------- Template data ---------- */

  async _prepareContext() {
    return {
      currentPath: this.currentPath || "/",
      dirs: this.contents.dirs,
      files: this.contents.files,
      favorites: this.favorites,
      hasFavorites: this.favorites.length > 0,
      hasParent: this.currentPath.includes("/"),
    };
  }

  /* ---------- Navigation ---------- */

  async browse(target = "") {
    try {
      const result = await foundry.applications.apps.FilePicker.implementation.browse("data", target);
      this.currentPath = target;
      this.contents.dirs = result.dirs.map((d) => ({
        path: d,
        name: d.split("/").filter(Boolean).pop(),
      }));
      this.contents.files = result.files
        .filter((f) => isImage(f))
        .map((f) => ({ path: f, name: fileName(f), thumb: f }));
      this.render();
    } catch (err) {
      ui.notifications.error(`Quick Show: ${err.message}`);
    }
  }

  _parentPath(p) {
    const parts = p.split("/").filter(Boolean);
    parts.pop();
    return parts.join("/");
  }

  /* ---------- Listeners ---------- */

  _attachPartListeners(partId, htmlElement, options) {
    super._attachPartListeners(partId, htmlElement, options);
    const html = htmlElement;

    this._bindNavigation(html);
    this._bindFiles(html);
    this._bindFavorites(html);
    this._bindSearch(html);
  }

  /** Folder navigation buttons. */
  _bindNavigation(html) {
    html.querySelectorAll(".qs-folder").forEach((el) => {
      el.addEventListener("click", () => {
        this.history.push(this.currentPath);
        this.browse(el.dataset.path);
      });
    });

    html.querySelector(".qs-go-up")?.addEventListener("click", () => {
      this.history.push(this.currentPath);
      this.browse(this._parentPath(this.currentPath));
    });

    html.querySelector(".qs-go-back")?.addEventListener("click", () => {
      this.browse(this.history.pop() ?? "");
    });

    html.querySelector(".qs-go-root")?.addEventListener("click", () => {
      this.history.push(this.currentPath);
      this.browse("");
    });

    html.querySelector(".qs-path-input")?.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        this.history.push(this.currentPath);
        this.browse(ev.currentTarget.value.trim());
      }
    });
  }

  /** Image show & preview buttons. */
  _bindFiles(html) {
    html.querySelectorAll(".qs-show-btn").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        showImageToPlayers(el.closest(".qs-file").dataset.path);
      });
    });

    html.querySelectorAll(".qs-file-thumb").forEach((el) => {
      el.addEventListener("click", () => {
        const src = el.closest(".qs-file").dataset.path;
        new foundry.applications.apps.ImagePopout({
          src,
          window: { title: fileName(src) },
        }).render(true);
      });
    });
  }

  /** Favorites add / remove / navigate. */
  _bindFavorites(html) {
    html.querySelector(".qs-fav-add")?.addEventListener("click", () => {
      if (!this.currentPath || this.favorites.includes(this.currentPath)) return;
      this.favorites.push(this.currentPath);
      this._saveFavorites();
      this.render();
    });

    html.querySelectorAll(".qs-fav-remove").forEach((el) => {
      el.addEventListener("click", () => {
        this.favorites = this.favorites.filter((f) => f !== el.dataset.path);
        this._saveFavorites();
        this.render();
      });
    });

    html.querySelectorAll(".qs-fav-go").forEach((el) => {
      el.addEventListener("click", () => {
        this.history.push(this.currentPath);
        this.browse(el.dataset.path);
      });
    });
  }

  /** Real-time search filter. */
  _bindSearch(html) {
    html.querySelector(".qs-search")?.addEventListener("input", (ev) => {
      const q = ev.currentTarget.value.toLowerCase();
      html.querySelectorAll(".qs-file, .qs-folder").forEach((el) => {
        const name = el.dataset.name?.toLowerCase() ?? "";
        el.style.display = name.includes(q) ? "" : "none";
      });
    });
  }

  /* ---------- Persistence ---------- */

  _saveFavorites() {
    game.settings.set(MODULE_ID, "favorites", this.favorites);
  }

  /* ---------- First render ---------- */

  async _onRender(context, options) {
    await super._onRender(context, options);
    if (!this.contents.files.length && !this.contents.dirs.length) {
      await this.browse(this.currentPath);
    }
  }
}
