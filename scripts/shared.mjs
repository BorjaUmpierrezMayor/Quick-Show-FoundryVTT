/**
 * Quick Show – Shared constants and utilities.
 * @module shared
 */

export const MODULE_ID = "quick-show";

/** Supported image file extensions. */
const IMAGE_RE = /\.(webp|png|jpe?g|gif|svg|bmp|tiff?|avif)$/i;

/** Check whether a file path points to an image. */
export function isImage(path) {
  return IMAGE_RE.test(path);
}

/** Extract the file name from a full path. */
export function fileName(path) {
  return path.split("/").pop();
}

/**
 * Show an image to all connected players.
 * Displays a local popout for the GM and broadcasts via socket.
 */
export function showImageToPlayers(src) {
  const title = fileName(src);

  // Local GM preview
  new foundry.applications.apps.ImagePopout({
    src,
    window: { title },
    shareable: true,
  }).render(true);

  // Broadcast to players
  if (typeof foundry.applications.apps.ImagePopout.showImage === "function") {
    foundry.applications.apps.ImagePopout.showImage({ src, window: { title } });
  } else {
    game.socket.emit(`module.${MODULE_ID}`, {
      action: "showImage",
      src,
      title,
    });
  }

  ui.notifications.info(
    game.i18n.format("QUICK_SHOW.Shown", { name: title })
  );
}
