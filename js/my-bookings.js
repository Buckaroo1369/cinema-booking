/* ==========================================================================
   my-bookings.js: powers my-bookings.html.
   Lists every saved booking, newest first, with a link to its ticket
   and a button to cancel it.
   ========================================================================== */


/**
 * Makes one element with a class and some plain text.
 * Using textContent (not innerHTML) means saved text can never inject HTML.
 */
function makeElement(tagName, className, text) {
  const element = document.createElement(tagName);

  if (className) {
    element.className = className;
  }

  if (text) {
    element.textContent = text;
  }

  return element;
}


/**
 * Builds the card for ONE booking and returns it.
 */
function createBookingCard(record) {
  const card = makeElement("article", "booking-card");

  // left side: what the booking is
  const info = makeElement("div", "booking-card__info");
  info.appendChild(makeElement("h2", "booking-card__title", record.movieTitle));
  info.appendChild(makeElement("p", "booking-card__meta",
    `${formatDateLabel(record.date)}, ${record.time}, Hall ${record.hall}`));
  info.appendChild(makeElement("p", "booking-card__meta",
    `Seats ${record.seats.join(", ")}, ${CURRENCY}${record.total}`));

  const isPaid = record.status === "Paid";
  info.appendChild(makeElement("span",
    isPaid ? "badge badge--paid" : "badge badge--counter",
    record.status));

  // right side: the code and the buttons
  const actions = makeElement("div", "booking-card__actions");
  actions.appendChild(makeElement("p", "booking-card__code", record.code));

  const viewLink = makeElement("a", "btn btn--small", "View ticket");
  viewLink.href = `ticket.html?code=${record.code}`;
  actions.appendChild(viewLink);

  const cancelButton = makeElement("button", "btn btn--outline btn--small", "Cancel booking");
  cancelButton.type = "button";
  cancelButton.addEventListener("click", function () {
    cancelBooking(record);
  });
  actions.appendChild(cancelButton);

  card.appendChild(info);
  card.appendChild(actions);

  return card;
}


/**
 * Asks first, then deletes the booking and redraws the list.
 * Its seats are free again straight away, because the seat map
 * reads the saved bookings every time it opens.
 */
function cancelBooking(record) {
  const question = `Cancel booking ${record.code}? Your seats will go back on sale.`;

  if (!window.confirm(question)) {
    return;
  }

  const message = document.getElementById("bookings-message");

  if (deleteBooking(record.code)) {
    message.textContent = `Booking ${record.code} was cancelled.`;
  } else {
    message.textContent = "We could not cancel that booking. Please try again.";
  }

  renderBookings();
}


/**
 * Draws the whole list, newest booking first, or the "no bookings" message.
 */
function renderBookings() {
  const list = document.getElementById("booking-list");
  const emptyState = document.getElementById("empty-state");

  // newest first: bookings are saved oldest first, so flip a copy of the list
  const bookings = loadBookings().slice().reverse();

  list.innerHTML = "";                          // clear the old cards before drawing again
  emptyState.hidden = bookings.length > 0;

  bookings.forEach(function (record) {
    list.appendChild(createBookingCard(record));
  });
}


/**
 * Starts the page.
 */
function initMyBookings() {
  // not the bookings page? then there is nothing to do
  if (!document.getElementById("booking-list")) {
    return;
  }

  renderBookings();
}


document.addEventListener("DOMContentLoaded", initMyBookings);