// DOM Element Elements Selection
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const loadingText = document.getElementById('loading-text');
const errorMessage = document.getElementById('error-message');
const weatherCard = document.getElementById('weather-card');

const locationName = document.getElementById('location-name');
const tempVal = document.getElementById('temp-val');
const humidityVal = document.getElementById('humidity-val');
const windVal = document.getElementById('wind-val');

// Core Feature: Async Function with Fetch API & Network Error Handling
async function fetchWeather() {
    const city = cityInput.value.trim();
    if (!city) return;

    // Reset UI State visibility
    errorMessage.classList.add('hidden');
    weatherCard.classList.add('hidden');
    loadingText.classList.remove('hidden');

    try {
        // API Request 1: Geocoding (Converts City Text into Latitude & Longitude)
        const geoUrl = `https://open-meteo.com{encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);
        
        if (!geoResponse.ok) throw new Error('Geocoding service network connection failed.');
        
        const geoData = await geoResponse.json();
        
        // Complex Nested Object Verification Handling
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error(`City "${city}" not found. Please verify spelling.`);
        }

        // Extracted nested structural data matching coordinates
        const { latitude, longitude, name, country } = geoData.results[0];

        // API Request 2: Live Weather Metrics Fetch using coordinates
        const weatherUrl = `https://open-meteo.com{latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;
        const weatherResponse = await fetch(weatherUrl);
        
        if (!weatherResponse.ok) throw new Error('Weather metrics delivery server failed.');

        const weatherData = await weatherResponse.json();

        // Parse and Dynamically Render Complex Nested JSON Objects to UI elements
        locationName.innerText = `${name}, ${country}`;
        tempVal.innerText = `${weatherData.current.temperature_2m}°C`;
        humidityVal.innerText = `${weatherData.current.relative_humidity_2m}%`;
        windVal.innerText = `${weatherData.current.wind_speed_10m} km/h`;

        // Display results block
        weatherCard.classList.remove('hidden');
    } catch (error) {
        // Fallback catch-all for structural errors, missing targets, or zero internet connectivity
        errorMessage.innerText = error.message || 'An unexpected error occurred.';
        errorMessage.classList.remove('hidden');
    } finally {
        loadingText.classList.add('hidden');
    }
}

// Event Listeners for Search Actions
searchBtn.addEventListener('click', fetchWeather);
cityInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') fetchWeather(); });
