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
    poster: "images/posters/ctrl-alt-delete-my-heart.svg"
  },
  {
    id: "the-404-chronicles",
    title: "The 404 Chronicles",
    genre: "Mystery",
    tagline: "Somewhere, a page is waiting to be found.",
    poster: "images/posters/the-404-chronicles.svg"
  },
  {
    id: "loop-forever",
    title: "Loop Forever",
    genre: "Sci-fi",
    tagline: "Same day. Same sky. Different you.",
    poster: "images/posters/loop-forever.svg"
  },
  {
    id: "syntax-error-at-midnight",
    title: "Syntax Error at Midnight",
    genre: "Horror",
    tagline: "You missed one semicolon. It never forgave you.",
    poster: "images/posters/syntax-error-at-midnight.svg"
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
    <div class="movie-poster">
      <img class="movie-poster__image" src="${movie.poster}" alt="Poster for ${movie.title}">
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