/* ==========================================================================
   checkout.js: powers checkout.html.
   Loads the booking from the address, shows the order summary,
   and checks the form before anything can be paid.
   ========================================================================== */

// The order being paid for. Filled in from the address.
const order = {
  movie: null,
  date: null,
  time: null,
  seats: [],
  total: 0
};

// Settings you can change in one place
const HOLD_MINUTES = 5;                        // how long seats are held
const PROCESSING_MS = 2500;                    // how long the fake payment "thinks"
const DECLINE_TEST_CARD = "4000000000000002";  // this test card is always declined

// What is happening right now
let holdTimerId = null;
let holdEndTime = 0;
let isHoldExpired = false;
let isPaying = false;

/**
 * Reads the booking from the address (checkout.html?movie=...&date=...&time=...&seats=C4,C5).
 * Returns true if everything is there, false if anything is missing.
 */
function loadOrderFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const movie = getMovieById(params.get("movie"));
  const date = params.get("date");
  const time = params.get("time");
  const seatsText = params.get("seats");

  if (!movie || !date || !time || !seatsText) {
    return false;
  }

  order.movie = movie;
  order.date = date;
  order.time = time;
  order.seats = seatsText.split(",").filter(Boolean);
  order.total = order.seats.length * TICKET_PRICE;

  return order.seats.length > 0;
}


/**
 * Fills the order summary on the right.
 */
function showOrderSummary() {
  const count = order.seats.length;
  const ticketWord = count === 1 ? "ticket" : "tickets";

  document.getElementById("summary-movie").textContent = order.movie.title;
  document.getElementById("summary-time").textContent =
    `${formatDateLabel(order.date)}, ${order.time}, Hall ${order.movie.hall}`;
  document.getElementById("summary-seats").textContent = order.seats.join(", ");
  document.getElementById("summary-tickets").textContent =
    `${count} ${ticketWord} x ${CURRENCY}${TICKET_PRICE}`;
  document.getElementById("summary-subtotal").textContent = `${CURRENCY}${order.total}`;
  document.getElementById("summary-total").textContent = `${CURRENCY}${order.total}`;
  document.getElementById("pay-button").textContent = `Pay ${CURRENCY}${order.total}`;
}

/* ---------- The checkers ----------
   Each one takes what the visitor typed and returns an error message,
   or an empty string "" when the value is fine. */

function checkName(value) {
  return value.trim().length >= 2 ? "" : "Please enter your full name.";
}

function checkEmail(value) {
  // something, an @, something, a dot, something
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(value.trim()) ? "" : "Please enter a valid email, like you@example.com.";
}

function checkCardNumber(value) {
  const digits = value.replace(/\s/g, "");
  return /^\d{16}$/.test(digits) ? "" : "Card numbers have 16 digits.";
}

function checkExpiry(value) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim());

  if (!match) {
    return "Use the format MM/YY.";
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  if (month < 1 || month > 12) {
    return "The month must be between 01 and 12.";
  }

  // a card works through the LAST day of its expiry month
  // (day 0 of the following month is the last day of this one)
  const lastMoment = new Date(year, month, 0, 23, 59, 59);

  return lastMoment < new Date() ? "This card has expired." : "";
}

function checkCvc(value) {
  return /^\d{3}$/.test(value.trim()) ? "" : "The CVC is 3 digits.";
}


// Which checker belongs to which input (the keys are the input ids)
const fieldCheckers = {
  name: checkName,
  email: checkEmail,
  card: checkCardNumber,
  expiry: checkExpiry,
  cvc: checkCvc
};


/**
 * Shows an error under a field, or clears it when the message is "".
 * aria-invalid also tells screen readers (and our CSS) that the field is wrong.
 */
function setFieldError(inputId, message) {
  document.getElementById(`${inputId}-error`).textContent = message;
  document.getElementById(inputId).setAttribute("aria-invalid", message ? "true" : "false");
}


/**
 * Checks ONE field and shows its error. Returns true if the field is fine.
 */
function validateField(inputId) {
  const value = document.getElementById(inputId).value;
  const message = fieldCheckers[inputId](value);

  setFieldError(inputId, message);

  return message === "";
}


/**
 * Returns "card", "wallet", or "counter", whichever radio is selected.
 */
function getSelectedMethod() {
  return document.querySelector('input[name="payment"]:checked').value;
}


/**
 * Which fields need checking right now? Card details only matter for card payments.
 */
function getFieldsToCheck() {
  if (getSelectedMethod() === "card") {
    return ["name", "email", "card", "expiry", "cvc"];
  }

  return ["name", "email"];
}


/**
 * Checks every needed field. If any is wrong, jumps to the first one.
 * Returns true only when everything is fine.
 */
function validateForm() {
  let firstInvalid = null;

  getFieldsToCheck().forEach(function (inputId) {
    const isValid = validateField(inputId);

    if (!isValid && !firstInvalid) {
      firstInvalid = inputId;
    }
  });

  if (firstInvalid) {
    document.getElementById(firstInvalid).focus();
    return false;
  }

  return true;
}


/**
 * Shows the card fields only when "card" is the chosen payment method.
 */
function updateCardFieldsVisibility() {
  document.getElementById("card-fields").hidden = getSelectedMethod() !== "card";
}


/* ---------- Typing helpers: tidy what the visitor types ---------- */

/** Keeps only digits and puts a space after every 4: 4242 4242 4242 4242 */
function formatCardNumberInput(event) {
  const digits = event.target.value.replace(/\D/g, "").slice(0, 16);
  event.target.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** Keeps only digits and adds the slash: 1230 becomes 12/30 */
function formatExpiryInput(event) {
  const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
  event.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

/** Keeps only digits, at most 3 */
function formatCvcInput(event) {
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 3);
}

/* ---------- The seat hold timer ---------- */

/** The key under which we remember when this hold ends (so a refresh does not reset it). */
function getHoldStorageKey() {
  return `lastbyte.hold|${order.movie.id}|${order.date}|${order.time}|${order.seats.join(",")}`;
}


/**
 * Returns the moment (in milliseconds) when this hold ends.
 * The first visit starts a new hold; a refresh reuses the one already running.
 */
function loadHoldEndTime() {
  const newEndTime = Date.now() + HOLD_MINUTES * 60 * 1000;

  try {
    const saved = Number(sessionStorage.getItem(getHoldStorageKey()));

    if (saved) {
      return saved;
    }

    sessionStorage.setItem(getHoldStorageKey(), String(newEndTime));
  } catch (error) {
    // storage blocked: the timer still works, it just resets on refresh
  }

  return newEndTime;
}


/** Forgets the hold, so the next visit starts a fresh one. */
function clearHoldEndTime() {
  try {
    sessionStorage.removeItem(getHoldStorageKey());
  } catch (error) {
    // nothing to clean up
  }
}


/** Turns milliseconds into "04:32". */
function formatCountdown(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  return `${minutes}:${seconds}`;
}


/**
 * The hold ran out: tell the visitor, switch off the Pay button,
 * and offer a link back to the seat map.
 */
function expireHold() {
  isHoldExpired = true;
  clearInterval(holdTimerId);
  clearHoldEndTime();

  const banner = document.getElementById("hold-banner");
  banner.classList.add("hold-banner--expired");
  banner.textContent = "Your hold has expired, so these seats went back on sale. ";

  const params = new URLSearchParams({
    movie: order.movie.id,
    date: order.date,
    time: order.time
  });

  const link = document.createElement("a");
  link.href = `seats.html?${params.toString()}`;
  link.textContent = "Pick seats again";
  banner.appendChild(link);

  document.getElementById("pay-button").disabled = true;
}


/**
 * Runs every second: refreshes the countdown, or expires the hold at zero.
 * A payment that is already in progress is never cut off by the timer.
 */
function updateHoldTimer() {
  if (isHoldExpired) {
    return;
  }

  const remaining = holdEndTime - Date.now();

  if (remaining <= 0 && !isPaying) {
    expireHold();
    return;
  }

  document.getElementById("hold-time").textContent = formatCountdown(remaining);
}


/** Starts the countdown. */
function startHoldTimer() {
  holdEndTime = loadHoldEndTime();
  holdTimerId = setInterval(updateHoldTimer, 1000);
  updateHoldTimer();
}


/* ---------- The (fake) payment ---------- */

/**
 * Pretends to talk to a payment provider.
 * Returns a Promise: a result that arrives LATER. After a short wait,
 * it delivers { approved: true } or { approved: false, reason: "..." }.
 */
function processPayment(method, cardNumber) {
  return new Promise(function (resolve) {
    setTimeout(function () {
      if (method === "card" && cardNumber === DECLINE_TEST_CARD) {
        resolve({ approved: false, reason: "Your card was declined by the bank." });
      } else {
        resolve({ approved: true });
      }
    }, PROCESSING_MS);
  });
}


/**
 * Shows or hides the "Processing payment" screen, and locks the Pay button
 * so it cannot be pressed twice.
 */
function setProcessing(isOn) {
  isPaying = isOn;
  document.getElementById("processing").hidden = !isOn;
  document.getElementById("pay-button").disabled = isOn;
}


function showDeclineAlert(reason) {
  const timeLeft = formatCountdown(holdEndTime - Date.now());

  document.getElementById("decline-message").textContent =
    `${reason} No money was taken. Your seats are still held for ${timeLeft}.`;
  document.getElementById("decline-alert").hidden = false;
  document.getElementById("try-again").focus();
}


function hideDeclineAlert() {
  document.getElementById("decline-alert").hidden = true;
}


/**
 * Checks that nobody booked one of our seats while we were on this page
 * (for example in another tab).
 */
function areSeatsStillFree() {
  const bookedSeats = getBookedSeats(order.movie.id, order.date, order.time);

  return !order.seats.some(function (seatId) {
    return bookedSeats.includes(seatId);
  });
}


/**
 * Builds the booking record that gets saved and shown on the ticket.
 * Note what is NOT in it: the card number. Real sites never store that.
 */
function createBookingRecord(method) {
  return {
    code: generateBookingCode(),
    movieId: order.movie.id,
    movieTitle: order.movie.title,
    hall: order.movie.hall,
    date: order.date,
    time: order.time,
    seats: order.seats,
    total: order.total,
    method: method,
    status: method === "counter" ? "Pay at the counter" : "Paid",
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    createdAt: new Date().toISOString()
  };
}

/**
 * Runs when the visitor presses "Pay".
 */
async function handleSubmit(event) {
  event.preventDefault();      // stops the browser from reloading the page

  // ignore a second click while a payment is already running
  if (isPaying) {
    return;
  }

  const status = document.getElementById("form-status");
  hideDeclineAlert();

  if (isHoldExpired) {
    status.textContent = "Your hold has expired. Please pick your seats again.";
    return;
  }

  if (!validateForm()) {
    status.textContent = "Please fix the highlighted fields.";
    return;
  }

  status.textContent = "";

  if (!areSeatsStillFree()) {
    status.textContent = "Sorry, those seats were just booked. Please pick different seats.";
    return;
  }

  const method = getSelectedMethod();
  const cardNumber = document.getElementById("card").value.replace(/\s/g, "");

  // "await" pauses THIS function until the payment answers, without freezing the page
  setProcessing(true);
  const result = await processPayment(method, cardNumber);
  setProcessing(false);

  if (!result.approved) {
    showDeclineAlert(result.reason);
    return;
  }

  const record = createBookingRecord(method);

  if (!saveBooking(record)) {
    status.textContent = "We could not save your booking in this browser. Please allow site storage and try again.";
    return;
  }

  clearHoldEndTime();
  window.location.href = `ticket.html?code=${record.code}`;
}


/**
 * Connects every input and button to the function that should run.
 */
function setUpFormEvents() {
  document.getElementById("checkout-form").addEventListener("submit", handleSubmit);

  document.getElementById("try-again").addEventListener("click", function () {
    hideDeclineAlert();
    document.getElementById("card").focus();
  });

  document.getElementById("change-method").addEventListener("click", function () {
    hideDeclineAlert();
    document.querySelector('input[name="payment"]').focus();
  });

  document.querySelectorAll('input[name="payment"]').forEach(function (radio) {
    radio.addEventListener("change", updateCardFieldsVisibility);
  });

  document.getElementById("card").addEventListener("input", formatCardNumberInput);
  document.getElementById("expiry").addEventListener("input", formatExpiryInput);
  document.getElementById("cvc").addEventListener("input", formatCvcInput);

  // check each field as soon as the visitor leaves it
  Object.keys(fieldCheckers).forEach(function (inputId) {
    document.getElementById(inputId).addEventListener("blur", function () {
      validateField(inputId);
    });
  });
}


/**
 * Starts the page: load the order, fill the summary, wire up the form.
 */
function initCheckout() {
  const page = document.getElementById("checkout-page");

  // not the checkout page? then there is nothing to do
  if (!page) {
    return;
  }

  if (!loadOrderFromUrl()) {
    page.hidden = true;
    document.getElementById("not-found").hidden = false;
    return;
  }

  showOrderSummary();
  updateCardFieldsVisibility();
  setUpFormEvents();
  startHoldTimer();
}


document.addEventListener("DOMContentLoaded", initCheckout);