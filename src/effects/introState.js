// Shared facts about the intro, so other animations can wait for it.
import { calmMotionOk } from "./gsapSetup";
import { effects } from "./settings";

const KEY = "introSeen";

const seenAlready = () => {
  try {
    return sessionStorage.getItem(KEY) === "yes";
  } catch {
    return false; // storage blocked: just play it
  }
};

// Decided once, when the page loads. Not for links straight to a section (like #contact).
export const willPlayIntro =
  effects.intro && window.matchMedia(calmMotionOk).matches && !window.location.hash && !seenAlready();

let done;
// Resolves when the intro starts to lift, or straight away if there is none.
export const introDone = new Promise((resolve) => {
  done = resolve;
  if (!willPlayIntro) resolve();
});

export const finishIntro = () => {
  try {
    sessionStorage.setItem(KEY, "yes"); // once per browser tab session
  } catch {
    // storage blocked: it will play again next time, which is fine
  }
  done();
};
