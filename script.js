// DOM Elements
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const statusMessage = document.getElementById('status-message');
const weatherCard = document.getElementById('weather-card');

const cityNameEl = document.getElementById('city-name');
const countryNameEl = document.getElementById('country-name');
const temperatureEl = document.getElementById('temperature');
const conditionEl = document.getElementById('weather-condition');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const coordinatesEl = document.getElementById('coordinates');

// Helper: Map WMO Weather Codes to Human-Readable Descriptions
function getWeatherDescription(code) {
  const weatherCodes = {
    0: 'Clear Sky',
    1: 'Mainly Clear',
    2: 'Partly Cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing Rime Fog',
    51: 'Light Drizzle',
    53: 'Moderate Drizzle',
    55: 'Dense Drizzle',
    61: 'Slight Rain',
    63: 'Moderate Rain',
    65: 'Heavy Rain',
    71: 'Slight Snowfall',
    80: 'Rain Showers',
    95: 'Thunderstorm'
  };
  return weatherCodes[code] || 'Clear / Moderate Weather';
}

// Show Status (Loading or Error)
function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `status-msg ${type}`;
  statusMessage.classList.remove('hidden');
}

function hideStatus() {
  statusMessage.classList.add('hidden');
}

// Asynchronous Fetch Function using async/await & try/catch
async function fetchWeatherByCity(city) {
  showStatus(`Fetching live weather data for "${city}"...`, 'loading');
  weatherCard.classList.add('hidden');

  try {
    // Step 1: Fetch City Coordinates from Geocoding REST API
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
      throw new Error(`Geocoding network error (Status: ${geoResponse.status})`);
    }

    const geoData = await geoResponse.json();

    // Handle invalid or non-existent city names
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`City "${city}" not found. Please check spelling and try again.`);
    }

    // Parse nested location object
    const location = geoData.results[0];
    const { name, country, latitude, longitude } = location;

    // Step 2: Fetch Real-Time Weather Metrics using Coordinates
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      throw new Error(`Weather service unavailable (Status: ${weatherResponse.status})`);
    }

    const weatherData = await weatherResponse.json();

    // Parse nested 'current' JSON object
    if (!weatherData.current) {
      throw new Error('Malformed weather response received from server.');
    }

    const current = weatherData.current;

    // Render parsed metrics to DOM
    cityNameEl.textContent = name;
    countryNameEl.textContent = country || 'Global';
    temperatureEl.textContent = Math.round(current.temperature_2m);
    conditionEl.textContent = getWeatherDescription(current.weather_code);
    humidityEl.textContent = `${current.relative_humidity_2m}%`;
    windSpeedEl.textContent = `${current.wind_speed_10m} km/h`;
    coordinatesEl.textContent = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;

    hideStatus();
    weatherCard.classList.remove('hidden');

  } catch (error) {
    // Comprehensive error handling for failed network requests or bad input
    console.error('Weather Dashboard Error:', error);
    showStatus(error.message || 'Failed to fetch weather data. Check your internet connection.', 'error');
  }
}

// Form Submit Event Listener
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    fetchWeatherByCity(city);
  }
});

// Load Default City Weather on Initial Page Load
window.addEventListener('DOMContentLoaded', () => {
  fetchWeatherByCity('Greater Noida');
});
