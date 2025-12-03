// tmdb api setup
const API_KEY = "331984986c1ce95de8aff9df07507a28";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='750' viewBox='0 0 500 750'%3E%3Crect width='500' height='750' fill='%232d1b4e'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23a855f7' font-size='24' font-family='Arial'%3ENo Image%3C/text%3E%3C/svg%3E";

let currentPage = 1;
let isLoading = false;

// fetch popular movies
async function getPopularMovies(page = 1) {
  if (isLoading) return;
  
  isLoading = true;
  const loading = document.getElementById("loading");
  const container = document.getElementById("movies-container");
  const loadMoreBtn = document.getElementById("loadMore");
  
  loading.style.display = "flex";
  
  try {
    const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`);
    const data = await res.json();
    
    loading.style.display = "none";
    console.log('Loaded page:', page);
    
    data.results.forEach(movie => {
      const card = createMovieCard(movie);
      container.appendChild(card);
    });
    
    currentPage = page;
    isLoading = false;
    
    // Hide load more if we've reached the end
    if (page >= data.total_pages) {
      loadMoreBtn.style.display = "none";
    }
  } catch (error) {
    console.error("Error fetching movies:", error);
    loading.innerHTML = '<p class="text-red-400">Failed to load movies. Please try again later.</p>';
    isLoading = false;
  }
}

function createMovieCard(movie) {
  const card = document.createElement("div");
  card.className = "card bg-[#2d1b4e] shadow-xl hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 cursor-pointer";
  
  const posterPath = movie.poster_path 
    ? IMG_BASE + movie.poster_path 
    : PLACEHOLDER;
  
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

// load more button handler
document.getElementById("loadMore").addEventListener("click", () => {
  getPopularMovies(currentPage + 1);
});

// init
getPopularMovies(1);
