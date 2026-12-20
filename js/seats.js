/* ==========================================================================
   seats.js: powers seats.html.
   Reads the chosen showing from the address, draws the seat map,
   and keeps the booking summary up to date as seats are picked.
   ========================================================================== */

// Settings you can change in one place
const ROWS = ["A", "B", "C", "D", "E", "F"];
const SEATS_PER_ROW = 8;
const AISLE_AFTER_SEAT = 4;          // the walkway sits after this seat number
const TICKET_PRICE = 250;
const MAX_SEATS = 6;                 // most seats one person can book at once
const CURRENCY = "\u20B1";           // the peso sign

// The booking in progress. Starts empty, fills up as the visitor clicks.
const booking = {
  movie: null,
  date: null,
  time: null,
  pickedSeats: []
};


/**
 * Reads the movie, date, and time from the address (seats.html?movie=...&date=...&time=...).
 * Returns the movie, or undefined if anything is missing or the movie does not exist.
 */
function loadShowingFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const movie = getMovieById(params.get("movie"));
  const date = params.get("date");
  const time = params.get("time");

  if (!movie || !date || !time) {
    return undefined;
  }

  booking.movie = movie;
  booking.date = date;
  booking.time = time;

  return movie;
}


/**
 * Makes a "random number machine" that always gives the same numbers
 * for the same starting text. Each call returns a number from 0 up to 1.
 * This is how a showing always gets the same taken seats.
 */
function createSeededRandom(seedText) {
  let seed = 0;

  // turn the text into one starting number
  for (let i = 0; i < seedText.length; i++) {
    seed = (seed * 31 + seedText.charCodeAt(i)) % 4294967296;
  }

  return function () {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}


/**
 * Returns a Set of seat ids that are already taken for this showing,
 * like Set { "A3", "B6", "D1" }. About a quarter of the seats are taken.
 */
function getTakenSeats() {
  const random = createSeededRandom(`${booking.movie.id}|${booking.date}|${booking.time}`);
  const taken = new Set();

  ROWS.forEach(function (row) {
    for (let number = 1; number <= SEATS_PER_ROW; number++) {
      if (random() < 0.25) {
        taken.add(`${row}${number}`);
      }
    }
  });

  return taken;
}


/**
 * Turns "2026-12-19" into "Sat, Dec 19" for display.
 */
function formatDateLabel(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(year, month - 1, day);   // months start at 0

  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}


/**
 * Shows a short message under the legend. Pass "" to clear it.
 */
function showSeatMessage(text) {
  document.getElementById("seat-message").textContent = text;
}


/**
 * Builds ONE seat button. Taken seats are disabled, so they cannot be clicked.
 */
function createSeatButton(seatId, isTaken) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "seat";

  if (isTaken) {
    button.disabled = true;
    button.setAttribute("aria-label", `Seat ${seatId}, taken`);
    return button;
  }

  button.setAttribute("aria-label", `Seat ${seatId}`);
  button.setAttribute("aria-pressed", "false");

  button.addEventListener("click", function () {
    toggleSeat(seatId, button);
  });

  return button;
}


/**
 * Draws every row of seats into the seat map.
 */
function renderSeatMap(takenSeats) {
  const seatMap = document.getElementById("seat-map");

  ROWS.forEach(function (row) {
    const rowElement = document.createElement("div");
    rowElement.className = "seat-row";

    const label = document.createElement("span");
    label.className = "seat-row__label";
    label.textContent = row;
    rowElement.appendChild(label);

    for (let number = 1; number <= SEATS_PER_ROW; number++) {
      const seatId = `${row}${number}`;
      rowElement.appendChild(createSeatButton(seatId, takenSeats.has(seatId)));

      // leave a gap for the walkway
      if (number === AISLE_AFTER_SEAT) {
        const aisle = document.createElement("span");
        aisle.className = "seat-row__aisle";
        rowElement.appendChild(aisle);
      }
    }

    seatMap.appendChild(rowElement);
  });
}


/**
 * Picks the seat if it is free, un-picks it if it was already picked.
 */
function toggleSeat(seatId, button) {
  const position = booking.pickedSeats.indexOf(seatId);

  if (position !== -1) {
    // already picked, so remove it
    booking.pickedSeats.splice(position, 1);
    button.setAttribute("aria-pressed", "false");
    showSeatMessage("");
  } else {
    if (booking.pickedSeats.length >= MAX_SEATS) {
      showSeatMessage(`You can book up to ${MAX_SEATS} seats at a time.`);
      return;
    }

    booking.pickedSeats.push(seatId);
    button.setAttribute("aria-pressed", "true");
    showSeatMessage("");
  }

  updateSummary();
}


/**
 * Sorts seat ids in a natural order: A1, A2, A10, B1.
 */
function compareSeats(a, b) {
  return a.localeCompare(b, undefined, { numeric: true });
}


/**
 * Turns the checkout button on or off.
 * When on, its link carries the whole booking to the next page.
 */
function setCheckoutEnabled(isEnabled, href) {
  const button = document.getElementById("checkout-button");

  if (isEnabled) {
    button.href = href;
    button.classList.remove("btn--disabled");
    button.setAttribute("aria-disabled", "false");
    button.removeAttribute("tabindex");
  } else {
    button.href = "#";
    button.classList.add("btn--disabled");
    button.setAttribute("aria-disabled", "true");
    button.setAttribute("tabindex", "-1");
  }
}


/**
 * Refreshes the booking summary: seats, ticket count, total, and the checkout button.
 * Called every time a seat is picked or un-picked.
 */
function updateSummary() {
  const count = booking.pickedSeats.length;
  const sortedSeats = [...booking.pickedSeats].sort(compareSeats);
  const total = count * TICKET_PRICE;
  const ticketWord = count === 1 ? "ticket" : "tickets";

  document.getElementById("summary-seats").textContent =
    count === 0 ? "None yet" : sortedSeats.join(", ");
  document.getElementById("summary-tickets").textContent =
    `${count} ${ticketWord} x ${CURRENCY}${TICKET_PRICE}`;
  document.getElementById("summary-subtotal").textContent = `${CURRENCY}${total}`;
  document.getElementById("summary-total").textContent = `${CURRENCY}${total}`;

  if (count === 0) {
    setCheckoutEnabled(false);
    return;
  }

  const params = new URLSearchParams({
    movie: booking.movie.id,
    date: booking.date,
    time: booking.time,
    seats: sortedSeats.join(",")
  });

  setCheckoutEnabled(true, `checkout.html?${params.toString()}`);
}


/**
 * Starts the page: load the showing, draw the seats, or show "not found".
 */
function initSeatPage() {
  const page = document.getElementById("seats-page");

  // not the seat page? then there is nothing to do
  if (!page) {
    return;
  }

  const movie = loadShowingFromUrl();

  if (!movie) {
    page.hidden = true;
    document.getElementById("not-found").hidden = false;
    return;
  }

  document.title = `Seats for ${movie.title} | The Last Byte Cinema`;
  document.getElementById("show-info").textContent =
    `${movie.title}, ${formatDateLabel(booking.date)}, ${booking.time}, Hall ${movie.hall}`;
  document.getElementById("summary-movie").textContent = movie.title;
  document.getElementById("summary-time").textContent =
    `${formatDateLabel(booking.date)}, ${booking.time}, Hall ${movie.hall}`;

  renderSeatMap(getTakenSeats());
  updateSummary();
}


document.addEventListener("DOMContentLoaded", initSeatPage);