/* ==========================================================================
   main.js: code shared by every page of the site.
   Each page-specific feature gets its own file (movies.js, seats.js...).
   ========================================================================== */


/* ---------- Settings you can change in one place ---------- */
const STAR_COUNT = 140;
const METEOR_MIN_DELAY = 700;      // shortest wait between meteors (milliseconds)
const METEOR_MAX_DELAY = 2800;     // longest wait


/* ---------- Small helpers ---------- */

/**
 * Returns a random number between min and max.
 */
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}


/**
 * True when the visitor asked their device for less motion.
 * We respect that by not launching meteors.
 */
function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}


/* ---------- The footer ---------- */

/**
 * Writes the current year into the footer, so the copyright line
 * never goes out of date. Does nothing on pages without a #year element.
 */
function setFooterYear() {
  const yearSpot = document.getElementById("year");

  if (yearSpot) {
    yearSpot.textContent = new Date().getFullYear();
  }
}


/* ---------- The night sky ---------- */

/**
 * Creates the sky layer and puts it at the very start of the page.
 * It is pure decoration, so screen readers are told to skip it.
 */
function createSky() {
  const sky = document.createElement("div");
  sky.className = "sky";
  sky.setAttribute("aria-hidden", "true");

  document.body.prepend(sky);

  return sky;
}


/**
 * Scatters stars over the sky. Each one gets its own position, size,
 * twinkle speed, and starting delay, so they never blink in sync.
 */
function addStars(sky) {
  for (let i = 0; i < STAR_COUNT; i++) {
    const star = document.createElement("span");
    const size = randomBetween(1, 3);

    star.className = "star";
    star.style.left = `${randomBetween(0, 100)}%`;
    star.style.top = `${randomBetween(0, 85)}%`;          // none right on the horizon
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.setProperty("--twinkle-time", `${randomBetween(2, 6)}s`);
    star.style.animationDelay = `${randomBetween(0, 6)}s`;

    sky.appendChild(star);
  }
}


/**
 * Launches ONE meteor from a random spot in the upper right.
 * The CSS animation moves it, and it removes itself when the animation ends.
 */
function launchMeteor(sky) {
  const meteor = document.createElement("span");

  meteor.className = "meteor";
  meteor.style.left = `${randomBetween(30, 110)}%`;
  meteor.style.top = `${randomBetween(-5, 45)}%`;
  meteor.style.width = `${randomBetween(90, 180)}px`;                // the tail length
  meteor.style.animationDuration = `${randomBetween(0.8, 1.6)}s`;    // the speed

  meteor.addEventListener("animationend", function () {
    meteor.remove();
  });

  sky.appendChild(meteor);
}


/**
 * Waits a random time, launches a meteor, then schedules the next one.
 * It calls itself again at the end, which keeps the shower going forever.
 */
function scheduleNextMeteor(sky) {
  const wait = randomBetween(METEOR_MIN_DELAY, METEOR_MAX_DELAY);

  setTimeout(function () {
    // skip while the tab is in the background, so meteors do not pile up
    if (!document.hidden) {
      launchMeteor(sky);

      // now and then a second meteor follows right behind: a mini shower
      if (Math.random() < 0.35) {
        setTimeout(function () {
          launchMeteor(sky);
        }, randomBetween(150, 500));
      }
    }

    scheduleNextMeteor(sky);
  }, wait);
}


/**
 * Builds the whole sky: the layer, the stars, and (if allowed) the meteors.
 */
function initSky() {
  const sky = createSky();

  addStars(sky);

  if (!prefersReducedMotion()) {
    scheduleNextMeteor(sky);
  }
}


/* ---------- Start everything ---------- */

/**
 * Starts everything that every page needs.
 * New shared features get called from here, one line each.
 */
function init() {
  initSky();
  setFooterYear();
}


// "defer" in the HTML already waits for the page to load; this is a safety net
document.addEventListener("DOMContentLoaded", init);