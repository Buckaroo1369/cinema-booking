/* ==========================================================================
   booking-utils.js: prices and helpers shared by the booking pages.
   Loaded before seats.js and checkout.js, so both can use these.
   ========================================================================== */

const CURRENCY = "\u20B1";           // the peso sign
const TICKET_PRICE = 250;


/**
 * Turns "2026-12-19" into "Sat, Dec 19" for display.
 */
function formatDateLabel(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(year, month - 1, day);   // months start at 0

  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}