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
    poster: "images/posters/ctrl-alt-delete-my-heart.svg",
    runtime: 108,
    hall: 1,
    synopsis: "Mira deletes every message, photo, and voicemail from the person who left. The heart, it turns out, has no recycle bin.",
    showtimes: ["1:00 PM", "4:00 PM", "7:30 PM"]
  },
  {
    id: "the-404-chronicles",
    title: "The 404 Chronicles",
    genre: "Mystery",
    tagline: "Somewhere, a page is waiting to be found.",
    poster: "images/posters/the-404-chronicles.svg",
    runtime: 96,
    hall: 3,
    synopsis: "A detective is hired to find a page that never existed. Every clue leads to a link that goes nowhere.",
    showtimes: ["12:30 PM", "3:30 PM", "6:30 PM", "9:00 PM"]
  },
  {
    id: "loop-forever",
    title: "Loop Forever",
    genre: "Sci-fi",
    tagline: "Same day. Same sky. Different you.",
    poster: "images/posters/loop-forever.svg",
    runtime: 117,
    hall: 2,
    synopsis: "An astronaut wakes up on the same day, again and again. Somewhere in the loop is the one line that breaks it.",
    showtimes: ["2:00 PM", "4:45 PM", "7:30 PM", "10:00 PM"]
  },
  {
    id: "syntax-error-at-midnight",
    title: "Syntax Error at Midnight",
    genre: "Horror",
    tagline: "You missed one semicolon. It never forgave you.",
    poster: "images/posters/syntax-error-at-midnight.svg",
    runtime: 101,
    hall: 4,
    synopsis: "A programmer working late opens an old project in an empty house. Something in there has been waiting for a missing semicolon.",
    showtimes: ["8:00 PM", "10:00 PM", "11:59 PM"]
  },
  {
    id: "fatal-exception",
    title: "Fatal Exception",
    genre: "Thriller",
    tagline: "Nobody caught it. Everything crashed.",
    poster: "images/posters/fatal-exception.svg",
    runtime: 104,
    hall: 8,
    synopsis: "A night-shift engineer notices an error nobody else can see. By morning, every system in the city has crashed, and she is the only one who knows why.",
    showtimes: ["11:30 AM", "2:00 PM", "4:30 PM", "7:00 PM", "9:30 PM"]
  },
  {
    id: "wifi-in-the-wilderness",
    title: "Wi-Fi in the Wilderness",
    genre: "Adventure",
    tagline: "Four bars. Zero civilization.",
    poster: "images/posters/wifi-in-the-wilderness.svg",
    runtime: 112,
    hall: 9,
    synopsis: "Four friends hike into the mountains for a weekend with no signal. When one phone suddenly shows a single bar, they have to decide whether to follow it.",
    showtimes: ["11:00 AM", "1:30 PM", "4:00 PM", "6:30 PM"]
  },
  {
    id: "bits-and-pieces-of-us",
    title: "Bits and Pieces of Us",
    genre: "Drama",
    tagline: "Eight of them make a byte. One of you made a home.",
    poster: "images/posters/bits-and-pieces-of-us.svg",
    runtime: 124,
    hall: 10,
    synopsis: "A grandmother's old hard drive holds fifty years of family photos. Three siblings who have not spoken in years have to open it together.",
    showtimes: ["12:00 PM", "2:45 PM", "5:30 PM", "8:15 PM"]
  },
  {
    id: "return-of-the-null",
    title: "Return of the Null",
    genre: "Fantasy",
    tagline: "Nothing has never been so powerful.",
    poster: "images/posters/return-of-the-null.svg",
    runtime: 131,
    hall: 11,
    synopsis: "A kingdom built on things that exist is threatened by one hooded stranger who carries nothing at all. Nobody knows how to fight an empty hand.",
    showtimes: ["1:15 PM", "4:15 PM", "7:15 PM", "10:15 PM"]
  },
  {
    id: "rons-gone-wrong",
    title: "Ron's Gone Wrong",
    genre: "Animation",
    tagline: "Best friends do not come with an instruction manual.",
    poster: "images/posters/rons-gone-wrong.jpg",
    posterHasTitle: true,
    runtime: 107,
    hall: 5,
    synopsis: "A lonely middle schooler gets a walking, talking robot that is supposed to be his best friend right out of the box. His robot is defective, and learning what friendship really means turns out to be messier than any app promised.",
    showtimes: ["11:00 AM", "1:30 PM", "4:00 PM", "6:30 PM"]
  },
  {
    id: "interstellar",
    title: "Interstellar",
    genre: "Sci-fi",
    tagline: "Some journeys outlast the people who start them.",
    poster: "images/posters/interstellar.jpg",
    posterHasTitle: true,
    runtime: 169,
    hall: 6,
    synopsis: "With Earth running out of time, a former pilot joins a mission through a wormhole in search of a new home, leaving his family behind with a promise to return.",
    showtimes: ["12:00 PM", "3:15 PM", "6:30 PM", "9:45 PM"]
  },
  {
    id: "addicted-heroin",
    title: "Addicted Heroin",
    genre: "Romance",
    tagline: "Some habits you never want to break.",
    poster: "images/posters/addicted-heroin.png",
    posterHasTitle: true,
    runtime: 100,
    hall: 7,
    synopsis: "Two teenagers who could not be more different become inseparable, and slowly realize their friendship has turned into something else. Special screening of episodes 1 to 4 of the 2016 Chinese series.",
    showtimes: ["12:00 PM", "2:30 PM", "5:00 PM", "7:30 PM", "10:00 PM"]
  },
];

/**
 * Looks through the list and returns the movie with the given id.
 * Returns undefined if there is no such movie.
 */
function getMovieById(movieId) {
  return movies.find(function (movie) {
    return movie.id === movieId;
  });
}


/**
 * Builds the HTML card for ONE movie and returns it.
 * It does not put the card on the page yet; that is the next function's job.
 */
function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";

  card.innerHTML = `
    <div class="movie-poster${movie.posterHasTitle ? " movie-poster--printed" : ""}">
      <img class="movie-poster__image" src="${movie.poster}" alt="Poster for ${movie.title}">
      ${movie.posterHasTitle ? "" : `<h3 class="movie-poster__title">${movie.title}</h3>`}
    </div>
    <p class="movie-card__genre">${movie.genre}</p>
    <p class="movie-card__tagline">${movie.tagline}</p>
        <a class="movie-card__link" href="movie.html?id=${movie.id}">Book seats</a>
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