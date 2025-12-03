const API_KEY = "331984986c1ce95de8aff9df07507a28";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/original";
const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='750' viewBox='0 0 500 750'%3E%3Crect width='500' height='750' fill='%232d1b4e'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23a855f7' font-size='24' font-family='Arial'%3ENo Image%3C/text%3E%3C/svg%3E";

// get movie id from url params
const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");

if (!movieId) {
  window.location.href = "index.html";
}

// fetch movie details
async function getMovieDetail() {
  try {
    const res = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}`);
    const movie = await res.json();
    
    document.getElementById("loading").style.display = "none";
    document.getElementById("movieDetail").classList.remove("hidden");
    
    // Update page title
    document.title = `${movie.title} - Mivos`;
    
    // Backdrop
    if (movie.backdrop_path) {
      document.getElementById("backdropImg").src = BACKDROP_BASE + movie.backdrop_path;
    }
    
    // Poster
    const posterPath = movie.poster_path ? IMG_BASE + movie.poster_path : PLACEHOLDER;
    document.getElementById("poster").src = posterPath;
    document.getElementById("poster").alt = movie.title;
    
    // Basic Info
    document.getElementById("title").textContent = movie.title;
    document.getElementById("rating").textContent = `⭐ ${movie.vote_average.toFixed(1)} / 10`;
    document.getElementById("releaseDate").textContent = new Date(movie.release_date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    document.getElementById("runtime").textContent = `${movie.runtime} min`;
    document.getElementById("overview").textContent = movie.overview || "No overview available.";
    document.getElementById("language").textContent = movie.original_language.toUpperCase();
    document.getElementById("popularity").textContent = Math.round(movie.popularity);
    
    // Genres
    const genresContainer = document.getElementById("genres");
    movie.genres.forEach(genre => {
      const badge = document.createElement("span");
      badge.className = "bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 rounded-full text-sm font-semibold";
      badge.textContent = genre.name;
      genresContainer.appendChild(badge);
    });
    
    // Load similar movies
    getSimilarMovies();
  } catch (error) {
    console.error("Error fetching movie details:", error);
    document.getElementById("loading").innerHTML = 
      '<p class="text-red-400">Failed to load movie details. <a href="movies.html" class="text-purple-400 underline">Go back</a></p>';
  }
}

async function getSimilarMovies() {
  try {
    const res = await fetch(`${BASE_URL}/movie/${movieId}/similar?api_key=${API_KEY}`);
    const data = await res.json();
    
    const container = document.getElementById("similarMovies");
    const movies = data.results.slice(0, 10);
    
    if (movies.length === 0) {
      container.innerHTML = '<p class="text-purple-300 col-span-full">No similar movies found.</p>';
      return;
    }
    
    movies.forEach(movie => {
      const card = createMovieCard(movie);
      container.appendChild(card);
    });
  } catch (error) {
    console.error("Error fetching similar movies:", error);
  }
}

function createMovieCard(movie) {
  const card = document.createElement("div");
  card.className = "card bg-[#2d1b4e] shadow-xl hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 cursor-pointer";
  
  const posterPath = movie.poster_path ? IMG_BASE + movie.poster_path : PLACEHOLDER;
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : "N/A";
  
  card.innerHTML = `
    <figure><img src="${posterPath}" alt="${movie.title}" class="w-full h-auto object-cover" onerror="this.src='${PLACEHOLDER}'"></figure>
    <div class="card-body p-4">
      <h3 class="card-title text-base line-clamp-2">${movie.title}</h3>
      <div class="flex items-center justify-between text-sm">
        <span class="badge badge-warning gap-1">⭐ ${rating}</span>
        <span class="text-purple-300">${year}</span>
      </div>
    </div>
  `;
  
  card.addEventListener("click", () => {
    window.location.href = `detail.html?id=${movie.id}`;
  });
  
  return card;
}

// load detail on page load
getMovieDetail();
