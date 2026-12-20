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


/**
 * Runs when the visitor presses "Pay".
 */
function handleSubmit(event) {
  event.preventDefault();      // stops the browser from reloading the page

  const status = document.getElementById("form-status");

  if (!validateForm()) {
    status.textContent = "Please fix the highlighted fields.";
    return;
  }

  // temporary: the real payment arrives in the next commit
  status.textContent = "Your details look good. Payment comes in the next step.";
}


/**
 * Connects every input and button to the function that should run.
 */
function setUpFormEvents() {
  document.getElementById("checkout-form").addEventListener("submit", handleSubmit);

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
}


document.addEventListener("DOMContentLoaded", initCheckout);