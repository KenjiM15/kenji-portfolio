// A small shared "remote control" for smooth scrolling, so other parts of the page can pause it
// without knowing anything about Lenis. If smooth scrolling is off, these simply do nothing.
let smooth = null;

export const setSmoothScroll = (instance) => {
  smooth = instance;
};
export const pauseScroll = () => smooth?.stop();
export const resumeScroll = () => smooth?.start();
