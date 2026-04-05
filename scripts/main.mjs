/**
 * Quick Show – Entry point. Registers hooks and settings.
 * Foundry VTT v14 (Build 359+)
 * @module main
 */

import { MODULE_ID } from "./shared.mjs";
import { QuickShowBrowser } from "./browser.mjs";
import { injectJournalShowButtons } from "./journal-show.mjs";

/* ---- Settings ---- */

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "favorites", {
    scope: "client",
    config: false,
    type: Array,
    default: [],
  });
});

/* ---- Socket listener (players receive image popouts) ---- */

Hooks.once("ready", () => {
  game.socket.on(`module.${MODULE_ID}`, (data) => {
    if (data.action === "showImage") {
      new foundry.applications.apps.ImagePopout({
        src: data.src,
        window: { title: data.title ?? "Image" },
      }).render(true);
    }
  });
});

/* ---- Scene control toolbar button ---- */

Hooks.on("getSceneControlButtons", (controls) => {
  if (!game.user?.isGM) return;
  if (!controls.tiles) return;

  controls.tiles.tools["quick-show"] = {
    name: "quick-show",
    title: game.i18n.localize("QUICK_SHOW.BrowserTitle"),
    icon: "fas fa-images",
    button: true,
    onChange: () => new QuickShowBrowser().render(true),
  };
});

/* ---- Journal image quick-show buttons ---- */

Hooks.on("renderJournalEntrySheet", (app, html) => {
  if (!app.document?.isOwner) return;
  injectJournalShowButtons(html);
});

Hooks.on("renderJournalEntryPageTextSheet", (app, html) => {
  if (!(app.document?.isOwner ?? app.document?.parent?.isOwner)) return;
  injectJournalShowButtons(html);
});

Hooks.on("renderJournalEntryPageImageSheet", (app, html) => {
  if (!(app.document?.isOwner ?? app.document?.parent?.isOwner)) return;
  injectJournalShowButtons(html);
});
