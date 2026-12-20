/* ==========================================================================
   storage.js: saves and loads bookings in the browser's localStorage.
   localStorage keeps text on the visitor's own computer, even after they
   close the tab. It only holds text, so we convert to and from JSON.
   ========================================================================== */

const BOOKINGS_KEY = "lastbyte.bookings";


/**
 * Returns the list of all saved bookings (an empty list if there are none).
 */
function loadBookings() {
  try {
    const saved = localStorage.getItem(BOOKINGS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    // storage is blocked or the saved text is damaged: act as if nothing is saved
    return [];
  }
}


/**
 * Adds one booking to the saved list.
 * Returns true if it was saved, false if the browser refused.
 */
function saveBooking(booking) {
  const bookings = loadBookings();
  bookings.push(booking);

  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
    return true;
  } catch (error) {
    return false;
  }
}


/**
 * Finds one saved booking by its code, like "LB-7Q4K29".
 * Returns undefined if there is none.
 */
function getBookingByCode(code) {
  return loadBookings().find(function (booking) {
    return booking.code === code;
  });
}

/**
 * Removes one booking from the saved list, by its code.
 * Returns true if the list was saved again, false if the browser refused.
 */
function deleteBooking(code) {
  const remaining = loadBookings().filter(function (booking) {
    return booking.code !== code;
  });

  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(remaining));
    return true;
  } catch (error) {
    return false;
  }
}


/**
 * Returns every seat already booked for one showing, like ["A1", "A2", "C4"].
 */
function getBookedSeats(movieId, date, time) {
  const seats = [];

  loadBookings().forEach(function (booking) {
    if (booking.movieId === movieId && booking.date === date && booking.time === time) {
      seats.push(...booking.seats);
    }
  });

  return seats;
}


/**
 * Makes a booking code like "LB-7Q4K29" that no saved booking uses yet.
 * The letters skip look-alikes (no 0/O, no 1/I/L) so codes are easy to read aloud.
 */
function generateBookingCode() {
  const characters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code;

  do {
    code = "LB-";

    for (let i = 0; i < 6; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
  } while (getBookingByCode(code));

  return code;
}