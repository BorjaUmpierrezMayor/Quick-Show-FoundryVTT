/**
 * Quick Show – Inject "Show to Players" buttons on journal images.
 * @module journal-show
 */

import { showImageToPlayers } from "./shared.mjs";

/**
 * Scan an HTML element for images and overlay a Show button on each.
 * Only runs for GMs. Skips data-URIs and already-processed images.
 */
export function injectJournalShowButtons(html) {
  if (!game.user?.isGM) return;

  const images = html.querySelectorAll(
    ".journal-entry-pages img, .journal-page-content img"
  );

  for (const img of images) {
    if (img.closest(".qs-journal-img-wrapper")) continue;

    const src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) continue;

    // Wrap image in a relative container
    const wrapper = document.createElement("span");
    wrapper.classList.add("qs-journal-img-wrapper");
    img.parentNode.insertBefore(wrapper, img);
    wrapper.appendChild(img);

    // Overlay button
    const btn = document.createElement("button");
    btn.type = "button";
    btn.classList.add("qs-journal-show-btn");
    btn.title = game.i18n.localize("QUICK_SHOW.ShowToPlayers");
    btn.innerHTML = `<i class="fas fa-eye"></i> ${game.i18n.localize("QUICK_SHOW.Show")}`;
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      showImageToPlayers(src);
    });
    wrapper.appendChild(btn);
  }
}
