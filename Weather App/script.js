// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherCard = document.getElementById('weather-card');
const errorMessage = document.getElementById('error-message');
const loadingIndicator = document.getElementById('loading');

// Weather Elements
const temperatureEl = document.getElementById('temperature');
const cityNameEl = document.getElementById('city-name');
const weatherIconEl = document.getElementById('weather-icon');
const weatherDescEl = document.getElementById('weather-description');
const feelsLikeEl = document.getElementById('feels-like');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');

// WMO Weather Interpretation Codes (Open-Meteo Standard)
function getWeatherInterpretation(code) {
    const weatherCodes = {
        0: { desc: "Clear sky", icon: "☀️" },
        1: { desc: "Mainly clear", icon: "🌤️" },
        2: { desc: "Partly cloudy", icon: "⛅" },
        3: { desc: "Overcast", icon: "☁️" },
        45: { desc: "Fog", icon: "🌫️" },
        48: { desc: "Depositing rime fog", icon: "🌫️" },
        51: { desc: "Light drizzle", icon: "🌧️" },
        53: { desc: "Moderate drizzle", icon: "🌧️" },
        55: { desc: "Dense drizzle", icon: "🌧️" },
        61: { desc: "Slight rain", icon: "🌦️" },
        63: { desc: "Moderate rain", icon: "🌧️" },
        65: { desc: "Heavy rain", icon: "🌧️" },
        71: { desc: "Slight snow fall", icon: "🌨️" },
        73: { desc: "Moderate snow fall", icon: "❄️" },
        75: { desc: "Heavy snow fall", icon: "❄️" },
        95: { desc: "Thunderstorm", icon: "⛈️" },
        96: { desc: "Thunderstorm with light hail", icon: "⛈️" },
        99: { desc: "Thunderstorm with heavy hail", icon: "⛈️" }
    };
    return weatherCodes[code] || { desc: "Unknown conditions", icon: "🌡️" };
}

// Fetch Geocoding (Convert City Name to Lat/Lon)
async function getCoordinates(city) {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const response = await fetch(geoUrl);
    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
        throw new Error("City not found");
    }
    
    return {
        lat: data.results[0].latitude,
        lon: data.results[0].longitude,
        name: data.results[0].name,
        country: data.results[0].country
    };
}

// Fetch Weather Data
async function getWeatherData(lat, lon) {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
    const response = await fetch(weatherUrl);
    const data = await response.json();
    return data.current;
}

// Main App Logic
async function fetchWeather(city) {
    if (!city) return;

    // Reset UI State
    weatherCard.classList.add('hidden');
    errorMessage.classList.add('hidden');
    loadingIndicator.classList.remove('hidden');

    try {
        // Step 1: Get Coordinates
        const location = await getCoordinates(city);
        
        // Step 2: Get Weather
        const weather = await getWeatherData(location.lat, location.lon);
        
        // Step 3: Interpret Weather Code
        const interpretation = getWeatherInterpretation(weather.weather_code);

        // Update UI
        temperatureEl.textContent = `${Math.round(weather.temperature_2m)}°C`;
        cityNameEl.textContent = `${location.name}, ${location.country}`;
        weatherIconEl.textContent = interpretation.icon;
        weatherDescEl.textContent = interpretation.desc;
        feelsLikeEl.textContent = `${Math.round(weather.apparent_temperature)}°C`;
        humidityEl.textContent = `${weather.relative_humidity_2m}%`;
        windSpeedEl.textContent = `${weather.wind_speed_10m} km/h`;

        // Show Result
        loadingIndicator.classList.add('hidden');
        weatherCard.classList.remove('hidden');

    } catch (error) {
        console.error("Error fetching weather:", error);
        loadingIndicator.classList.add('hidden');
        errorMessage.classList.remove('hidden');
    }
}

// Event Listeners
searchBtn.addEventListener('click', () => {
    fetchWeather(cityInput.value.trim());
});

cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        fetchWeather(cityInput.value.trim());
    }
});

// Load default city on startup
window.addEventListener('DOMContentLoaded', () => {
    fetchWeather("London"); // You can change the default city here
});