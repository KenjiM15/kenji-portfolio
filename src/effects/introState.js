// Shared facts about the intro, so other animations can wait for it.
import { calmMotionOk } from "./gsapSetup";
import { effects } from "./settings";

// Was this page reloaded (F5, the reload button), rather than opened from a link?
const reloaded = performance.getEntriesByType?.("navigation")[0]?.type === "reload";

// Decided once, when the page loads: plays on every load and every reload, but not when someone
// opens a link straight to a section (like a /#contact link you sent), where they want that
// section right away. (Clicking the page's own buttons adds #projects to the address, so a
// reload counts even with a # in it.)
export const willPlayIntro =
  effects.intro && window.matchMedia(calmMotionOk).matches && (!window.location.hash || reloaded);

let done;
// Resolves when the intro ends, or straight away if there is none.
// Resolves with "landed" when the intro's name landed on the title screen's name: that name
// should then simply appear instead of rising.
export const introDone = new Promise((resolve) => {
  done = resolve;
  if (!willPlayIntro) resolve();
});

export const finishIntro = (how) => done(how);
