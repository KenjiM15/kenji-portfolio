// Shared facts about the intro, so other animations can wait for it.
import { calmMotionOk } from "./gsapSetup";
import { effects } from "./settings";

// Decided once, when the page loads: plays on every load, but not for links straight to a
// section (like #contact), where the visitor wants that section right away.
export const willPlayIntro = effects.intro && window.matchMedia(calmMotionOk).matches && !window.location.hash;

let done;
// Resolves when the intro ends, or straight away if there is none.
// Resolves with "landed" when the intro's name landed on the title screen's name: that name
// should then simply appear instead of rising.
export const introDone = new Promise((resolve) => {
  done = resolve;
  if (!willPlayIntro) resolve();
});

export const finishIntro = (how) => done(how);
