// script.js
// Replace the key below only if you want to use a different key.
// You already provided: 8331cf5e88de4adc96d123741250609
const API_KEY = '8331cf5e88de4adc96d123741250609';
const BASE_URL = 'http://api.weatherapi.com/v1/current.json';

const form = document.getElementById('searchForm');
const locationInput = document.getElementById('locationInput');
const statusEl = document.getElementById('status');
const resultEl = document.getElementById('result');
const placeEl = document.getElementById('place');
const condTextEl = document.getElementById('condText');
const tempCEl = document.getElementById('tempC');
const tempFEl = document.getElementById('tempF');
const isDayEl = document.getElementById('isDay');
const localtimeEl = document.getElementById('localtime');
const condIconEl = document.getElementById('condIcon');

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.style.color = isError ? '#b91c1c' : '';
}

function clearResult() {
  resultEl.classList.add('hidden');
  placeEl.textContent = '';
  condTextEl.textContent = '';
  tempCEl.textContent = '';
  tempFEl.textContent = '';
  isDayEl.textContent = '';
  localtimeEl.textContent = '';
  condIconEl.src = '';
  condIconEl.alt = '';
}

async function fetchWeather(query) {
  // build URL
  const url = `${BASE_URL}?key=${encodeURIComponent(API_KEY)}&q=${encodeURIComponent(query)}&aqi=no`;

  setStatus('Loading...');
  clearResult();

  try {
    const res = await fetch(url);
    if (!res.ok) {
      // try to read body for a helpful message
      let body = '';
      try { body = await res.text(); } catch(e) {}
      throw new Error(`HTTP ${res.status} — ${body || res.statusText}`);
    }
    const data = await res.json();
    // expected structure: { location: {...}, current: {...} }
    showWeather(data);
    setStatus('');
  } catch (err) {
    console.error('Weather API error:', err);
    setStatus('Could not fetch weather. ' + (err.message || ''), true);
  }
}

function showWeather(data) {
  if (!data || !data.location || !data.current) {
    setStatus('Unexpected API response', true);
    return;
  }

  const { location, current } = data;
  const place = `${location.name}${location.region ? ', ' + location.region : ''}${location.country ? ', ' + location.country : ''}`;
  const tempC = `${current.temp_c} °C`;
  const tempF = `${current.temp_f} °F`;
  const condText = current.condition?.text || '';
  const icon = current.condition?.icon || ''; // icon sometimes begins with "//"
  const isDay = current.is_day === 1 ? true : false;
  const localtime = location.localtime || '';

  placeEl.textContent = place;
  condTextEl.textContent = condText;
  tempCEl.textContent = tempC;
  tempFEl.textContent = tempF;
  isDayEl.textContent = isDay ? 'It is currently DAY there ☀️' : 'It is currently NIGHT there 🌙';
  localtimeEl.textContent = localtime;

  // normalise icon url (make it https)
  const iconUrl = icon ? (icon.startsWith('//') ? 'https:' + icon : icon) : '';
  if (iconUrl) {
    condIconEl.src = iconUrl;
    condIconEl.alt = condText;
  } else {
    condIconEl.src = '';
    condIconEl.alt = '';
  }

  resultEl.classList.remove('hidden');
}

// handle form submit
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = locationInput.value.trim();
  if (!q) {
    setStatus('Please enter a location', true);
    return;
  }
  fetchWeather(q);
});


locationInput.focus();
