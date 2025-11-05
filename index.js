
const searchInputEl = document.querySelector('.search__bar--input')
  const searchFormEl = document.querySelector('.search-form') || document.querySelector('.search__form')
  const titleListEl = document.querySelector('.title__list')

   


function renderLoading(isLoading) {
  if (!titleListEl) return
  if (isLoading) {
    titleListEl.classList.add('movies__loading')
  } else {
    titleListEl.classList.remove('movies__loading')
  }
}



async function fetchTitles(query) {
    const response = await fetch(`https://www.omdbapi.com/?i=tt3896198&apikey=1e139a71&s=${encodeURIComponent(query)}`)
  const data = await response.json()
   console.log('API Response:', data)
    return data
}
       
async function getMovieDetails(imdbID) {
    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=1e139a71&i=${imdbID}&plot=short`)
        const data = await response.json()
        return data
    } catch (error) {
        console.error('Error fetching movie details:', error)
        return null
    }
}

async function buildCardsWithGenre(titles) {
    const cardsPromises = titles.map(async (title) => {
    
        const details = await getMovieDetails(title.imdbID);
        const genre = details && details.Response === 'True' ? details.Genre : 'N/A';
        
        return `
            <div class="title__card">
                <div class="title__container">
                    <div class="title">
                        <figure class="title__img--wrapper">
                            <img class="title__img" src="${title.Poster}" alt="${title.Title}">
                        </figure>
                        <div class="movie__info">
                            <div class="movie__title">${title.Title}</div>
                            <div class="movie__year">Year: ${title.Year}</div>
                            <div class="movie__type">Genre: ${genre}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    const cards = await Promise.all(cardsPromises);
    return cards.join('');
}

function buildCards(titles) {
        return titles.map((title) => `
            <div class="title__card">
                <div class="title__container">
                    <div class="title">
                        <figure class="title__img--wrapper">
                            <img class="title__img" src="${title.Poster}" alt="${title.Title}">
                        </figure>
                        <div class="movie__info">
                            <div class="movie__title">${title.Title}</div>
                            <div class="movie__year">Year: ${title.Year}</div>
                            <div class="movie__type">Genre: Loading...</div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('')
    }

    function renderResults(html) {
      titleListEl.innerHTML = html

    }

    async function showMovieDetails(imdbID) {
        const detailsDiv = document.getElementById(`details-${imdbID}`)
        const button = event.target
        
        if (detailsDiv.style.display === 'none') {
            detailsDiv.style.display = 'block'
            button.textContent = 'Hide Details'
            
            
            if (detailsDiv.innerHTML === '<div class="loading-details">Loading details...</div>') {
                const movieDetails = await getMovieDetails(imdbID)
                
                if (movieDetails && movieDetails.Response === 'True') {
                    detailsDiv.innerHTML = `
                        <div class="movie__plot"><strong>Plot:</strong> ${movieDetails.Plot}</div>
                        <div class="movie__director"><strong>Director:</strong> ${movieDetails.Director}</div>
                        <div class="movie__actors"><strong>Actors:</strong> ${movieDetails.Actors}</div>
                        <div class="movie__genre"><strong>Genre:</strong> ${movieDetails.Genre}</div>
                        <div class="movie__rating"><strong>IMDb Rating:</strong> ${movieDetails.imdbRating}/10</div>
                        <div class="movie__runtime"><strong>Runtime:</strong> ${movieDetails.Runtime}</div>
                        <div class="movie__released"><strong>Released:</strong> ${movieDetails.Released}</div>
                    `
                } else {
                    detailsDiv.innerHTML = '<div class="error-details">Could not load movie details.</div>'
                }
            }
        } else {
            detailsDiv.style.display = 'none'
            button.textContent = 'Show More Details'
        }
    }

    
    window.showMovieDetails = showMovieDetails
    
    async function handleSearch(event) {
event.preventDefault()

const q = searchInputEl.value.trim()

if (!q) return

renderLoading(true)

try {

const data = await fetchTitles(q)
console.log('Search query:', q)
console.log('Data received:', data)

if (data.Response === 'True') {


const loadingCards = buildCards(data.Search.slice(0, 6))
renderResults(loadingCards)


const cards = await buildCardsWithGenre(data.Search.slice(0, 6))
console.log('Cards generated:', cards) 

renderResults(cards)

} else {

console.log('No results or error:', data.Error) 
renderResults('<p>No results found.</p>')

}

} catch (e) {

console.error('Search error:', e)

} finally {

renderLoading(false)

}

}

  searchFormEl.addEventListener('submit', (event) => {

event.preventDefault()

handleSearch(event)

})