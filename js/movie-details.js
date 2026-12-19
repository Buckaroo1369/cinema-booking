/* ==========================================================================
   movie-details.js: powers movie.html.
   It finds the movie named in the address, fills in the page, and lets the
   visitor pick a day and a showtime.
   ========================================================================== */

// What the visitor has picked so far. Starts empty, fills up as they click.
const selection = {
  movieId: null,
  date: null,
  time: null
};


/**
 * Reads the movie id from the address (movie.html?id=loop-forever)
 * and returns that movie, or undefined if it does not exist.
 */
function getMovieFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get("id");

  return getMovieById(movieId);
}


/**
 * Fills the poster, title, details line, and synopsis for one movie.
 */
function showMovieInfo(movie) {
  document.title = `${movie.title} | The Last Byte Cinema`;

  const poster = document.getElementById("movie-poster");
  poster.src = movie.poster;
  poster.alt = `Poster for ${movie.title}`;

  document.getElementById("movie-title").textContent = movie.title;
  document.getElementById("movie-meta").textContent =
    `${movie.genre}, ${movie.runtime} min, Hall ${movie.hall}`;
  document.getElementById("movie-synopsis").textContent = movie.synopsis;
}


/**
 * Turns a Date into "2026-12-19", the format we use to pass dates around.
 * (We build it by hand because toISOString() would use UTC and could be a day off.)
 */
function formatDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");   // months start at 0
  const dayOfMonth = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${dayOfMonth}`;
}


/**
 * Returns the next few days, starting today, as a list of
 * { value: "2026-12-19", label: "Sat, Dec 19" } objects.
 */
function getNextDays(count) {
  const days = [];

  for (let i = 0; i < count; i++) {
    const day = new Date();
    day.setDate(day.getDate() + i);

    days.push({
      value: formatDateValue(day),
      label: day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
    });
  }

  return days;
}


/**
 * Makes one clickable choice button (used for both days and times).
 * "onPick" is the function to run when the button is clicked.
 */
function createChoiceButton(label, onPick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "choice";
  button.textContent = label;
  button.setAttribute("aria-pressed", "false");

  button.addEventListener("click", function () {
    onPick(button);
  });

  return button;
}


/**
 * Highlights the clicked button and un-highlights the others in the same row.
 */
function markAsPicked(container, pickedButton) {
  container.querySelectorAll(".choice").forEach(function (button) {
    button.setAttribute("aria-pressed", button === pickedButton ? "true" : "false");
  });
}


/**
 * Shows a button for each of the next 5 days.
 */
function renderDateOptions() {
  const container = document.getElementById("date-options");

  getNextDays(5).forEach(function (day) {
    const button = createChoiceButton(day.label, function (clickedButton) {
      selection.date = day.value;
      markAsPicked(container, clickedButton);
      updateContinueButton();
    });

    container.appendChild(button);
  });
}


/**
 * Shows a button for each showtime of this movie.
 */
function renderTimeOptions(movie) {
  const container = document.getElementById("time-options");

  movie.showtimes.forEach(function (time) {
    const button = createChoiceButton(time, function (clickedButton) {
      selection.time = time;
      markAsPicked(container, clickedButton);
      updateContinueButton();
    });

    container.appendChild(button);
  });
}


/**
 * Turns the "Choose seats" button on only when BOTH a day and a time are picked.
 * When it is on, its link carries the whole choice to the next page.
 */
function updateContinueButton() {
  const button = document.getElementById("continue-button");
  const isReady = selection.date && selection.time;

  if (isReady) {
    const params = new URLSearchParams({
      movie: selection.movieId,
      date: selection.date,
      time: selection.time
    });

    button.href = `seats.html?${params.toString()}`;
    button.classList.remove("btn--disabled");
    button.setAttribute("aria-disabled", "false");
    button.removeAttribute("tabindex");
  } else {
    button.href = "#";
    button.classList.add("btn--disabled");
    button.setAttribute("aria-disabled", "true");
    button.setAttribute("tabindex", "-1");      // keeps keyboard users from landing on it
  }
}


/**
 * Starts the page: find the movie, fill the page, or show "not found".
 */
function initMovieDetails() {
  const detailsSection = document.getElementById("movie-details");

  // not the movie page? then there is nothing to do
  if (!detailsSection) {
    return;
  }

  const movie = getMovieFromUrl();

  if (!movie) {
    detailsSection.hidden = true;
    document.getElementById("not-found").hidden = false;
    return;
  }

  selection.movieId = movie.id;
  showMovieInfo(movie);
  renderDateOptions();
  renderTimeOptions(movie);
  updateContinueButton();
}


document.addEventListener("DOMContentLoaded", initMovieDetails);