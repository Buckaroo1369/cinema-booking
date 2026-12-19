/* ==========================================================================
   main.js: code shared by every page of the site.
   Each page-specific feature gets its own file later (movies.js, seats.js...).
   ========================================================================== */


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


/**
 * Starts everything that every page needs.
 * New shared features get called from here, one line each.
 */
function init() {
  setFooterYear();
}


// "defer" in the HTML already waits for the page to load; this is a safety net
document.addEventListener("DOMContentLoaded", init);
