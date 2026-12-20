/* ==========================================================================
   ticket.js: powers ticket.html.
   Reads the booking code from the address, finds that booking in
   localStorage, and fills in the ticket.
   ========================================================================== */


/**
 * Reads the code from the address (ticket.html?code=LB-7Q4K29)
 * and returns the saved booking, or undefined if there is none.
 */
function loadBookingFromUrl() {
  const params = new URLSearchParams(window.location.search);

  return getBookingByCode(params.get("code"));
}


/**
 * Puts text into the element with the given id.
 * A small helper, so we do not repeat getElementById ten times below.
 */
function setText(elementId, text) {
  document.getElementById(elementId).textContent = text;
}


/**
 * Fills the whole ticket and the sentence above it.
 */
function showTicket(record) {
  const mustPayAtCounter = record.method === "counter";

  document.title = `Ticket ${record.code} | The Last Byte Cinema`;

  setText("ticket-intro", mustPayAtCounter
    ? "Your seats are reserved. Show your booking code at the counter and pay 30 minutes before the show."
    : "Keep this page or print it, then show your booking code at the door.");

  setText("ticket-movie", record.movieTitle);
  setText("ticket-time", `${formatDateLabel(record.date)}, ${record.time}`);
  setText("ticket-hall", record.hall);
  setText("ticket-seats", record.seats.join(", "));
  setText("ticket-total-label", mustPayAtCounter ? "Total to pay" : "Total paid");
  setText("ticket-total", `${CURRENCY}${record.total}`);
  setText("ticket-holder", `Booked by ${record.name}`);
  setText("ticket-code", record.code);
}


/**
 * Starts the page: find the booking and show it, or show "not found".
 */
function initTicketPage() {
  const page = document.getElementById("ticket-page");

  // not the ticket page? then there is nothing to do
  if (!page) {
    return;
  }

  const record = loadBookingFromUrl();

  if (!record) {
    page.hidden = true;
    document.getElementById("not-found").hidden = false;
    return;
  }

  showTicket(record);

  document.getElementById("print-button").addEventListener("click", function () {
    window.print();
  });
}


document.addEventListener("DOMContentLoaded", initTicketPage);