/* ==========================================================================
   movies.js: the movie list, and the code that shows it on the home page.
   To add a movie later, you only add one more object to the list.
   ========================================================================== */

const movies = [
  {
    id: "ctrl-alt-delete-my-heart",
    title: "Ctrl+Alt+Delete My Heart",
    genre: "Romance",
    tagline: "Some memories refuse to be force-quit.",
    posterGradient: "linear-gradient(160deg, #3a0f26, #8f2447)"
  },
  {
    id: "the-404-chronicles",
    title: "The 404 Chronicles",
    genre: "Mystery",
    tagline: "Somewhere, a page is waiting to be found.",
    posterGradient: "linear-gradient(160deg, #08202c, #17606f)"
  },
  {
    id: "loop-forever",
    title: "Loop Forever",
    genre: "Sci-fi",
    tagline: "Same day. Same sky. Different you.",
    posterGradient: "linear-gradient(160deg, #170e38, #1b6b72)"
  },
  {
    id: "syntax-error-at-midnight",
    title: "Syntax Error at Midnight",
    genre: "Horror",
    tagline: "You missed one semicolon. It never forgave you.",
    posterGradient: "linear-gradient(160deg, #0d0716, #4a2270)"
  }
];


/**
 * Builds the HTML card for ONE movie and returns it.
 * It does not put the card on the page yet; that is the next function's job.
 */
function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";

  card.innerHTML = `
    <div class="movie-poster" style="background: ${movie.posterGradient}">
      <h3 class="movie-poster__title">${movie.title}</h3>
    </div>
    <p class="movie-card__genre">${movie.genre}</p>
    <p class="movie-card__tagline">${movie.tagline}</p>
    <a class="movie-card__link" href="#">Book seats</a>
  `;

  return card;
}


/**
 * Creates a card for every movie in the list and puts them in the grid.
 */
function renderMovieCards() {
  const grid = document.getElementById("movie-grid");

  // no grid on this page? then there is nothing to do
  if (!grid) {
    return;
  }

  movies.forEach(function (movie) {
    grid.appendChild(createMovieCard(movie));
  });
}


document.addEventListener("DOMContentLoaded", renderMovieCards);