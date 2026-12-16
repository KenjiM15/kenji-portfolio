// On/off switches. Set any one to false and the site still works.
export const effects = {
  intro: true, // intro on every load (~4 s): a Make-style canvas runs the visitor through a scenario, then bursts into gold; with Skip
  smoothScroll: true, // the mouse wheel glides instead of jumping (Lenis)
  reveals: true, // name and headings rise from a mask, cards rise into view
  words: true, // the About text lights up word by word
  pageSlide: true, // the page slides over the title screen
  magnetic: true, // buttons lean towards the mouse
  cursor: true, // gold ring follows the mouse
  scrollRun: true, // scrolling past the Spotlight plays its run: pinned on computers, not on phones (needs holdDemo)
  holdDemo: true, // "Hold to run" simulation in the Spotlight
  panelGrow: true, // a project panel grows out of the card you clicked
  miniNav: true, // small menu that stays on screen after the title
  particles: true, // gold field behind the whole page
  heroDepth: true, // photo and name drift apart with the mouse
  spine: true, // gold dotted line down the page, with a dot that follows your scroll
  rowPreview: true, // project screenshot follows the mouse in the project list
  chapters: true, // gold chapter grows in, its words light up, specks rest mid-page
  sendDot: true, // a sent message flies into the inbox as a gold dot
  scrollStretch: true, // project titles and chapter words lean with your scroll speed
  localTime: true, // your local time next to the location on the title screen
};
