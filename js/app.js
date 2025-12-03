// API config
const API_KEY = "331984986c1ce95de8aff9df07507a28";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='750' viewBox='0 0 500 750'%3E%3Crect width='500' height='750' fill='%232d1b4e'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23a855f7' font-size='24' font-family='Arial'%3ENo Image%3C/text%3E%3C/svg%3E";

// marquee for popular movies
async function loadMarquee() {
  try {
    const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&page=1`);
    const data = await res.json();
    
    const container = document.getElementById("marquee-container");
    const topMovies = data.results.slice(0, 8);
    
    // duplicate for seamless loop
    const allMovies = [...topMovies, ...topMovies];
    
    allMovies.forEach(movie => {
      const item = document.createElement("div");
      item.className = "marquee-item cursor-pointer hover:scale-105 transition-transform";
      
      const posterPath = movie.poster_path ? IMG_BASE + movie.poster_path : PLACEHOLDER;
      const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
      
      item.innerHTML = `
        <div class="flex-shrink-0 relative">
          <img src="${posterPath}" alt="${movie.title}" class="w-48 h-72 object-cover rounded-xl shadow-2xl" onerror="this.src='${PLACEHOLDER}'">
        </div>
        <div class="flex-1 flex flex-col justify-center max-w-xs">
          <h4 class="text-2xl font-bold mb-3 line-clamp-2">${movie.title}</h4>
          <div class="flex items-center gap-2 mb-3">
            <span class="text-yellow-400 text-xl">⭐ ${rating}</span>
          </div>
          <p class="text-sm text-purple-300 leading-relaxed line-clamp-2">${movie.overview || 'No description available'}</p>
        </div>
      `;
      
      item.addEventListener("click", () => {
        window.location.href = `detail.html?id=${movie.id}`;
      });
      
      container.appendChild(item);
    });
    
    // start animation
    container.classList.add("marquee-animate");
    
    // enable manual scroll with mouse drag
    const wrapper = document.getElementById("marquee-wrapper");
    let isDown = false;
    let startX;
    let scrollLeft;
    
    wrapper.addEventListener('mousedown', (e) => {
      isDown = true;
      wrapper.style.cursor = 'grabbing';
      startX = e.pageX - wrapper.offsetLeft;
      scrollLeft = wrapper.scrollLeft;
      container.style.animationPlayState = 'paused';
    });
    
    wrapper.addEventListener('mouseleave', () => {
      isDown = false;
      wrapper.style.cursor = 'grab';
    });
    
    wrapper.addEventListener('mouseup', () => {
      isDown = false;
      wrapper.style.cursor = 'grab';
    });
    
    wrapper.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - wrapper.offsetLeft;
      const walk = (x - startX) * 2;
      wrapper.scrollLeft = scrollLeft - walk;
    });
    
    // enable scroll wheel
    wrapper.style.cursor = 'grab';
    
  } catch (error) {
    console.error("Error loading marquee:", error);
  }
}

// get trending movies from API
async function getTrendingMovies() {
  try {
    const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&page=1`);
    const data = await res.json();
    
    const loading = document.getElementById("loading");
    const container = document.getElementById("movies-container");
    
    loading.style.display = "none";
    
    // only show 10 movies on homepage
    const movies = data.results.slice(0, 10);
    
    movies.forEach(movie => {
      const card = createMovieCard(movie);
      container.appendChild(card);
    });
  } catch (error) {
    console.error("Error fetching movies:", error);
    document.getElementById("loading").innerHTML = 
      '<p class="text-red-400">Failed to load movies. Please try again later.</p>';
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
    <figure>
      <img src="${posterPath}" alt="${movie.title}" class="w-full h-auto object-cover" onerror="this.src='${PLACEHOLDER}'">
    </figure>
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

// load movies on page load
loadMarquee();
getTrendingMovies();
