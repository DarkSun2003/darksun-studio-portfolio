import * as THREE from 'three';

/**
 * Global Photorealistic Landmark + Local Time-of-Day + Live Weather Window Engine
 * -------------------------------------------------------------------------------
 * 1. Bundled ultra-fast (~55 KB) photorealistic plates for 6 major global hubs
 *    (Lagos, London, New York, Paris, Tokyo, Dubai).
 * 2. Universal Worldwide Country/City Coverage: maps 45+ countries/cities to their iconic
 *    landmark via Wikipedia's free CORS-enabled REST Summary API (plus dynamic city fallback
 *    for ANY other city on Earth!) — zero API keys, zero bundle bloat!
 * 3. Real-Time Local Weather via Open-Meteo (free, CORS-open, zero API key):
 *    Clear, Cloudy, Rain (animated raindrops + glass streaks), Storm (heavy rain + live
 *    lightning flashes that illuminate the 3D apartment!), and Snow (drifting snowflakes).
 */

export const LANDMARKS = {
  lagos: {
    id: 'lagos',
    city: 'Lagos',
    country: 'Nigeria',
    landmark: 'Lekki–Ikoyi Link Bridge',
    image: './assets/landmarks/lagos.jpg',
    lat: 6.5244,
    lon: 3.3792,
  },
  london: {
    id: 'london',
    city: 'London',
    country: 'United Kingdom',
    landmark: 'Big Ben, London Eye & The Shard',
    image: './assets/landmarks/london.jpg',
    lat: 51.5072,
    lon: -0.1276,
  },
  newyork: {
    id: 'newyork',
    city: 'New York',
    country: 'United States',
    landmark: 'Empire State & Midtown Manhattan',
    image: './assets/landmarks/newyork.jpg',
    lat: 40.7128,
    lon: -74.006,
  },
  paris: {
    id: 'paris',
    city: 'Paris',
    country: 'France',
    landmark: 'Eiffel Tower & Haussmann Skyline',
    image: './assets/landmarks/paris.jpg',
    lat: 48.8566,
    lon: 2.3522,
  },
  tokyo: {
    id: 'tokyo',
    city: 'Tokyo',
    country: 'Japan',
    landmark: 'Tokyo Tower & Mt. Fuji',
    image: './assets/landmarks/tokyo.jpg',
    lat: 35.6762,
    lon: 139.6503,
  },
  dubai: {
    id: 'dubai',
    city: 'Dubai',
    country: 'UAE',
    landmark: 'Burj Khalifa & Downtown Skyline',
    image: './assets/landmarks/dubai.jpg',
    lat: 25.2048,
    lon: 55.2708,
  },
  // Bundled local global landmark plates (instant same-origin Vercel edge delivery; zero third-party lag)
  toronto: { id: 'toronto', city: 'Toronto', country: 'Canada', landmark: 'CN Tower', image: './assets/landmarks/toronto.jpg', wiki: 'CN_Tower', lat: 43.6532, lon: -79.3832 },
  sanfrancisco: { id: 'sanfrancisco', city: 'San Francisco', country: 'USA', landmark: 'Golden Gate Bridge', image: './assets/landmarks/sanfrancisco.jpg', wiki: 'Golden_Gate_Bridge', lat: 37.7749, lon: -122.4194 },
  sydney: { id: 'sydney', city: 'Sydney', country: 'Australia', landmark: 'Sydney Opera House', image: './assets/landmarks/sydney.jpg', wiki: 'Sydney_Opera_House', lat: -33.8688, lon: 151.2093 },
  cairo: { id: 'cairo', city: 'Cairo', country: 'Egypt', landmark: 'Great Pyramid of Giza', image: './assets/landmarks/cairo.jpg', wiki: 'Great_Pyramid_of_Giza', lat: 30.0444, lon: 31.2357 },
  accra: { id: 'accra', city: 'Accra', country: 'Ghana', landmark: 'Black Star Gate', image: './assets/landmarks/accra.jpg', wiki: 'Black_Star_Gate', lat: 5.6037, lon: -0.187 },
  nairobi: { id: 'nairobi', city: 'Nairobi', country: 'Kenya', landmark: 'Nairobi Skyline & KICC', image: './assets/landmarks/nairobi.jpg', wiki: 'Kenyatta_International_Convention_Centre', lat: -1.2921, lon: 36.8219 },
  capetown: { id: 'capetown', city: 'Cape Town', country: 'South Africa', landmark: 'Table Mountain', image: './assets/landmarks/capetown.jpg', wiki: 'Table_Mountain', lat: -33.9249, lon: 18.4241 },
  berlin: { id: 'berlin', city: 'Berlin', country: 'Germany', landmark: 'Brandenburg Gate', image: './assets/landmarks/berlin.jpg', wiki: 'Brandenburg_Gate', lat: 52.52, lon: 13.405 },
  rome: { id: 'rome', city: 'Rome', country: 'Italy', landmark: 'Colosseum', image: './assets/landmarks/rome.jpg', wiki: 'Colosseum', lat: 41.9028, lon: 12.4964 },
  barcelona: { id: 'barcelona', city: 'Barcelona', country: 'Spain', landmark: 'Sagrada Família', image: './assets/landmarks/barcelona.jpg', wiki: 'Sagrada_Família', lat: 41.3874, lon: 2.1686 },
  amsterdam: { id: 'amsterdam', city: 'Amsterdam', country: 'Netherlands', landmark: 'Amsterdam Canals', image: './assets/landmarks/amsterdam.jpg', wiki: 'Canals_of_Amsterdam', lat: 52.3676, lon: 4.9041 },
  istanbul: { id: 'istanbul', city: 'Istanbul', country: 'Turkey', landmark: 'Bosphorus & Hagia Sophia', image: './assets/landmarks/istanbul.jpg', wiki: 'Hagia_Sophia', lat: 41.0082, lon: 28.9784 },
  singapore: { id: 'singapore', city: 'Singapore', country: 'Singapore', landmark: 'Marina Bay Sands', image: './assets/landmarks/singapore.jpg', wiki: 'Marina_Bay_Sands', lat: 1.3521, lon: 103.8198 },
  seoul: { id: 'seoul', city: 'Seoul', country: 'South Korea', landmark: 'N Seoul Tower', image: './assets/landmarks/seoul.jpg', wiki: 'N_Seoul_Tower', lat: 37.5665, lon: 126.978 },
  mumbai: { id: 'mumbai', city: 'Mumbai', country: 'India', landmark: 'Gateway of India', image: './assets/landmarks/mumbai.jpg', wiki: 'Gateway_of_India', lat: 19.076, lon: 72.8777 },
  rio: { id: 'rio', city: 'Rio de Janeiro', country: 'Brazil', landmark: 'Christ the Redeemer', image: './assets/landmarks/rio.jpg', wiki: 'Christ_the_Redeemer_(statue)', lat: -22.9068, lon: -43.1729 },
  mexico: { id: 'mexico', city: 'Mexico City', country: 'Mexico', landmark: 'Angel of Independence', image: './assets/landmarks/mexico.jpg', wiki: 'Angel_of_Independence', lat: 19.4326, lon: -99.1332 },
};

/**
 * ISO-3166 Country Code -> Iconic Landmark Wikipedia Article (covers dozens of extra nations!)
 */
const COUNTRY_WIKI_MAP = {
  NG: { id: 'lagos' },
  GB: { id: 'london' },
  IE: { landmark: 'Ha\'penny Bridge, Dublin', wiki: 'Ha\'penny_Bridge', fallback: 'london' },
  US: { id: 'newyork' },
  FR: { id: 'paris' },
  JP: { id: 'tokyo' },
  AE: { id: 'dubai' },
  CA: { id: 'toronto' },
  AU: { id: 'sydney' },
  NZ: { landmark: 'Sky Tower, Auckland', wiki: 'Sky_Tower_(Auckland)', fallback: 'tokyo' },
  EG: { id: 'cairo' },
  GH: { id: 'accra' },
  KE: { id: 'nairobi' },
  ZA: { id: 'capetown' },
  MA: { landmark: 'Hassan II Mosque', wiki: 'Hassan_II_Mosque', fallback: 'dubai' },
  RW: { landmark: 'Kigali Convention Centre', wiki: 'Kigali_Convention_Centre', fallback: 'lagos' },
  ET: { landmark: 'Addis Ababa Skyline', wiki: 'Addis_Ababa', fallback: 'lagos' },
  DE: { id: 'berlin' },
  IT: { id: 'rome' },
  ES: { id: 'barcelona' },
  NL: { id: 'amsterdam' },
  BE: { landmark: 'Atomium, Brussels', wiki: 'Atomium', fallback: 'paris' },
  CH: { landmark: 'Matterhorn & Alps', wiki: 'Matterhorn', fallback: 'paris' },
  AT: { landmark: 'Schönbrunn Palace', wiki: 'Schönbrunn_Palace', fallback: 'paris' },
  PT: { landmark: 'Belém Tower, Lisbon', wiki: 'Belém_Tower', fallback: 'paris' },
  GR: { landmark: 'Acropolis of Athens', wiki: 'Parthenon', fallback: 'paris' },
  SE: { landmark: 'Stockholm Old Town', wiki: 'Gamla_stan', fallback: 'london' },
  NO: { landmark: 'Oslo Opera House', wiki: 'Oslo_Opera_House', fallback: 'london' },
  PL: { landmark: 'Warsaw Palace of Culture', wiki: 'Palace_of_Culture_and_Science', fallback: 'paris' },
  TR: { id: 'istanbul' },
  SA: { landmark: 'Kingdom Centre, Riyadh', wiki: 'Kingdom_Centre', fallback: 'dubai' },
  QA: { landmark: 'Doha West Bay Skyline', wiki: 'Doha', fallback: 'dubai' },
  SG: { id: 'singapore' },
  MY: { landmark: 'Petronas Towers', wiki: 'Petronas_Towers', fallback: 'dubai' },
  TH: { landmark: 'Wat Arun, Bangkok', wiki: 'Wat_Arun', fallback: 'tokyo' },
  ID: { landmark: 'National Monument, Jakarta', wiki: 'National_Monument_(Indonesia)', fallback: 'tokyo' },
  PH: { landmark: 'Manila Skyline', wiki: 'Makati', fallback: 'tokyo' },
  VN: { landmark: 'Landmark 81, Ho Chi Minh', wiki: 'Landmark_81', fallback: 'tokyo' },
  KR: { id: 'seoul' },
  CN: { landmark: 'Oriental Pearl Tower, Shanghai', wiki: 'Oriental_Pearl_Tower', fallback: 'tokyo' },
  IN: { id: 'mumbai' },
  PK: { landmark: 'Faisal Mosque, Islamabad', wiki: 'Faisal_Mosque', fallback: 'dubai' },
  BR: { id: 'rio' },
  AR: { landmark: 'Obelisco de Buenos Aires', wiki: 'Obelisco_de_Buenos_Aires', fallback: 'newyork' },
  CO: { landmark: 'Bogotá Skyline', wiki: 'Bogotá', fallback: 'newyork' },
  MX: { id: 'mexico' },
  JM: { landmark: 'Kingston & Blue Mountains', wiki: 'Blue_Mountains_(Jamaica)', fallback: 'lagos' },
};

export const TIME_PRESETS = {
  morning: {
    id: 'morning',
    label: 'Morning',
    photoFilter: 'brightness(1.16) contrast(1.02) saturate(1.12)',
    skyTintTop: 'rgba(130, 185, 240, 0.35)',
    skyTintHorizon: 'rgba(255, 214, 162, 0.45)',
    tintBlend: 'screen',
    darkGrade: null,
    sunColor: '#fff2d8',
    sunPos: [0.32, 0.28],
    stars: false,
    eclipse: false,
    lighting: {
      bg: 0x101724,
      hemiSky: 0xdcecff,
      hemiGround: 0x6e5642,
      hemiInt: 1.45,
      dirColor: 0xffe4bc,
      dirInt: 2.65,
      dirPos: [-7.5, 4.8, -0.4],
      overheadInt: 1.6,
      lampInt: 1.0,
      exposure: 1.42,
    },
  },
  afternoon: {
    id: 'afternoon',
    label: 'Afternoon',
    photoFilter: 'brightness(1.26) contrast(1.04) saturate(1.14)',
    skyTintTop: 'rgba(72, 152, 240, 0.38)',
    skyTintHorizon: 'rgba(205, 232, 255, 0.32)',
    tintBlend: 'screen',
    darkGrade: null,
    sunColor: '#ffffff',
    sunPos: [0.58, 0.2],
    stars: false,
    eclipse: false,
    lighting: {
      bg: 0x121a28,
      hemiSky: 0xeaf4ff,
      hemiGround: 0x78624d,
      hemiInt: 1.68,
      dirColor: 0xfff5e4,
      dirInt: 3.1,
      dirPos: [-6.5, 7.2, -0.2],
      overheadInt: 1.15,
      lampInt: 0.65,
      exposure: 1.48,
    },
  },
  evening: {
    id: 'evening',
    label: 'Evening',
    photoFilter: 'brightness(0.95) contrast(1.08) saturate(1.22)',
    skyTintTop: 'rgba(42, 32, 78, 0.46)',
    skyTintHorizon: 'rgba(248, 132, 68, 0.56)',
    tintBlend: 'overlay',
    darkGrade: 'rgba(26, 16, 36, 0.22)',
    sunColor: '#ffbe78',
    sunPos: [0.68, 0.42],
    stars: false,
    eclipse: false,
    lighting: {
      bg: 0x0d0e17,
      hemiSky: 0xd8a8c2,
      hemiGround: 0x543526,
      hemiInt: 1.22,
      dirColor: 0xff9e5e,
      dirInt: 2.35,
      dirPos: [-8.0, 2.8, -0.6],
      overheadInt: 2.2,
      lampInt: 2.6,
      exposure: 1.38,
    },
  },
  night: {
    id: 'night',
    label: 'Night',
    photoFilter: 'brightness(0.54) contrast(1.24) saturate(0.95)',
    skyTintTop: 'rgba(6, 10, 28, 0.88)',
    skyTintHorizon: 'rgba(14, 22, 50, 0.45)',
    tintBlend: 'multiply',
    darkGrade: 'rgba(6, 10, 26, 0.46)',
    sunColor: '#ffe0a5',
    sunPos: [0.5, 0.24],
    stars: true,
    eclipse: true,
    lighting: {
      bg: 0x07090f,
      hemiSky: 0xb8cff2,
      hemiGround: 0x4a3829,
      hemiInt: 1.14,
      dirColor: 0xb2d2ff,
      dirInt: 1.9,
      dirPos: [-7.5, 5.4, -0.6],
      overheadInt: 2.75,
      lampInt: 3.3,
      exposure: 1.36,
    },
  },
};

export const WEATHER_PRESETS = {
  clear: { id: 'clear', label: 'Clear', icon: '☀', dimDir: 1.0, extraLamp: 0, fogBoost: 0 },
  cloudy: { id: 'cloudy', label: 'Cloudy', icon: '☁', dimDir: 0.72, extraLamp: 0.35, fogBoost: 0.004 },
  rain: { id: 'rain', label: 'Rain', icon: '🌧', dimDir: 0.56, extraLamp: 0.75, fogBoost: 0.008 },
  storm: { id: 'storm', label: 'Storm', icon: '⛈', dimDir: 0.42, extraLamp: 1.05, fogBoost: 0.011 },
  snow: { id: 'snow', label: 'Snow', icon: '❄', dimDir: 0.78, extraLamp: 0.55, fogBoost: 0.007 },
};

export function mapWmoCodeToWeather(code) {
  if (code == null) return 'clear';
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 2 && code <= 48) return 'cloudy';
  return 'clear';
}

export function detectTimeOfDay(date = new Date()) {
  const h = date.getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 20) return 'evening';
  return 'night';
}

export function detectLandmarkFromTimezone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.startsWith('Africa/Lagos')) return 'lagos';
    if (tz.startsWith('Africa/Accra')) return 'accra';
    if (tz.startsWith('Africa/Nairobi')) return 'nairobi';
    if (tz.startsWith('Africa/Cairo')) return 'cairo';
    if (tz.startsWith('Africa/Johannesburg')) return 'capetown';
    if (tz.startsWith('Europe/London')) return 'london';
    if (tz.startsWith('Europe/Paris')) return 'paris';
    if (tz.startsWith('Europe/Berlin')) return 'berlin';
    if (tz.startsWith('Europe/Rome')) return 'rome';
    if (tz.startsWith('Europe/Madrid')) return 'barcelona';
    if (tz.startsWith('Europe/Amsterdam')) return 'amsterdam';
    if (tz.startsWith('Europe/Istanbul')) return 'istanbul';
    if (tz.startsWith('America/Toronto') || tz.startsWith('America/Montreal')) return 'toronto';
    if (tz.startsWith('America/Los_Angeles')) return 'sanfrancisco';
    if (tz.startsWith('America/Sao_Paulo')) return 'rio';
    if (tz.startsWith('America/Mexico_City')) return 'mexico';
    if (tz.startsWith('America/')) return 'newyork';
    if (tz.startsWith('Asia/Tokyo')) return 'tokyo';
    if (tz.startsWith('Asia/Seoul')) return 'seoul';
    if (tz.startsWith('Asia/Singapore')) return 'singapore';
    if (tz.startsWith('Asia/Kolkata')) return 'mumbai';
    if (tz.startsWith('Asia/Dubai')) return 'dubai';
    if (tz.startsWith('Australia/')) return 'sydney';
  } catch {
    // fallback below
  }
  return 'lagos';
}

export class DynamicWindowWorld {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 640;
    this.canvas.height = 640;
    this.ctx = this.canvas.getContext('2d');

    // Offscreen cache for filtered landmark photo + sky grading (rebuilt ONLY on city/time/weather change!)
    this.backdropCanvas = document.createElement('canvas');
    this.backdropCanvas.width = 640;
    this.backdropCanvas.height = 640;
    this.backdropCtx = this.backdropCanvas.getContext('2d');
    this.backdropKey = '';

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.generateMipmaps = false;
    this.texture.minFilter = THREE.LinearFilter;

    this.landmarkId = detectLandmarkFromTimezone();
    const initialLm = LANDMARKS[this.landmarkId] || LANDMARKS.lagos;
    this.detectedCity = initialLm.city;
    this.detectedLandmarkName = initialLm.landmark;
    this.coords = { lat: initialLm.lat, lon: initialLm.lon };

    this.timeMode = 'auto';
    this.activeTime = detectTimeOfDay();

    this.weatherMode = 'auto'; // 'auto' | 'clear' | 'cloudy' | 'rain' | 'storm' | 'snow'
    this.activeWeather = 'clear';
    this.temperatureC = null;

    // Lightning flash impulse (0..1) used to flash BOTH window sky AND the 3D apartment's directional light!
    this.lightningFlash = 0;
    this.nextLightningAt = 4.0;

    this.onChange = null;
    this.lastDraw = 0;
    this.imageCache = {};

    // Deterministic particles for stars, rain, glass droplets, and snow
    this.stars = Array.from({ length: 85 }, (_, i) => ({
      x: ((i * 197 + 43) % 620) + 10,
      y: ((i * 89 + 18) % 280) + 12,
      r: 0.9 + (i % 3) * 0.45,
      tw: i * 0.7,
    }));
    this.raindrops = Array.from({ length: 120 }, (_, i) => ({
      x: (i * 53) % 640,
      y: (i * 97) % 640,
      len: 18 + (i % 5) * 7,
      speed: 480 + (i % 6) * 75,
    }));
    this.glassDrops = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 89 + 25) % 600) + 20,
      y: ((i * 67 + 15) % 600) + 20,
      r: 2.2 + (i % 4) * 1.1,
      speed: 14 + (i % 5) * 9,
    }));
    this.snowflakes = Array.from({ length: 95 }, (_, i) => ({
      x: (i * 71) % 640,
      y: (i * 109) % 640,
      r: 1.8 + (i % 4) * 1.1,
      speed: 42 + (i % 5) * 18,
      drift: i * 0.9,
    }));

    this._loadLandmarkAsset(this.landmarkId);
    this.draw(0, 0.016);
  }

  _loadImageUrl(cacheKey, url, onFail = null) {
    if (!url || this.imageCache[cacheKey]) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.imageCache[cacheKey] = img;
      this.loadingKey = null;
      this.draw(this.lastDraw, 0.016);
    };
    img.onerror = () => {
      if (onFail) onFail();
    };
    img.src = url;
  }

  /**
   * Fetches a country/city's OWN unique real landmark photograph via the official
   * MediaWiki pageimages API (exact pre-cached thumbnail URL, NEVER rewritten to broken /800px-).
   * Falls back to searching the city/landmark name on Wikipedia rather than reusing another country's photo!
   */
  async _fetchWikipediaPhoto(cacheKey, wikiTitle, altSearchQuery = '') {
    if (this.imageCache[cacheKey] || this.pendingFetches?.has(cacheKey)) return;
    if (!this.pendingFetches) this.pendingFetches = new Set();
    this.pendingFetches.add(cacheKey);
    this.loadingKey = cacheKey;

    const tryPageImages = async (title) => {
      const apiUrl =
        `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
        `&prop=pageimages&piprop=thumbnail|original&pithumbsize=640&redirects=1` +
        `&titles=${encodeURIComponent(title.replace(/_/g, ' '))}`;
      const res = await fetch(apiUrl);
      if (!res.ok) return null;
      const json = await res.json();
      const pages = json?.query?.pages ? Object.values(json.query.pages) : [];
      const page = pages[0];
      if (!page || page.missing) return null;
      return {
        thumb: page.thumbnail?.source || null,
        orig: page.original?.source || null,
      };
    };

    const trySearchImages = async (query) => {
      const apiUrl =
        `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
        `&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=3` +
        `&prop=pageimages&piprop=thumbnail&pithumbsize=640`;
      const res = await fetch(apiUrl);
      if (!res.ok) return null;
      const json = await res.json();
      const pages = json?.query?.pages ? Object.values(json.query.pages) : [];
      const hit = pages.find((p) => p.thumbnail?.source);
      return hit ? { thumb: hit.thumbnail.source, orig: null } : null;
    };

    try {
      let result = await tryPageImages(wikiTitle);
      if ((!result || !result.thumb) && altSearchQuery) {
        result = await trySearchImages(altSearchQuery);
      }
      if (result && (result.thumb || result.orig)) {
        const primary = result.thumb || result.orig;
        const backup = result.orig && result.orig !== primary ? result.orig : null;
        this._loadImageUrl(cacheKey, primary, () => {
          if (backup) this._loadImageUrl(cacheKey, backup);
        });
      }
    } catch {
      // Clean sky-only view stays visible without showing the wrong country's landmark
    } finally {
      this.pendingFetches.delete(cacheKey);
    }
  }

  _loadLandmarkAsset(id) {
    const lm = LANDMARKS[id];
    if (!lm) return;
    if (lm.image) {
      this._loadImageUrl(id, lm.image);
    } else if (lm.wiki) {
      this._fetchWikipediaPhoto(id, lm.wiki, `${lm.landmark} ${lm.city}`);
    }
  }

  getComputedLighting() {
    const tp = TIME_PRESETS[this.activeTime] || TIME_PRESETS.night;
    const wp = WEATHER_PRESETS[this.activeWeather] || WEATHER_PRESETS.clear;
    const lt = tp.lighting;
    return {
      ...lt,
      dirInt: lt.dirInt * wp.dimDir + this.lightningFlash * 5.2,
      dirColor: this.lightningFlash > 0.15 ? 0xdbeeff : lt.dirColor,
      hemiInt: lt.hemiInt * (0.78 + 0.22 * wp.dimDir) + this.lightningFlash * 1.4,
      lampInt: lt.lampInt + wp.extraLamp,
      overheadInt: lt.overheadInt + wp.extraLamp * 0.45,
      fogDensity: 0.028 + wp.fogBoost,
    };
  }

  getState() {
    const tp = TIME_PRESETS[this.activeTime] || TIME_PRESETS.night;
    const wp = WEATHER_PRESETS[this.activeWeather] || WEATHER_PRESETS.clear;
    return {
      landmarkId: this.landmarkId,
      city: this.detectedCity,
      landmarkName: this.detectedLandmarkName,
      timeMode: this.timeMode,
      activeTime: tp.id,
      timeLabel: tp.label,
      weatherMode: this.weatherMode,
      activeWeather: wp.id,
      weatherLabel: wp.label,
      weatherIcon: wp.icon,
      temperatureC: this.temperatureC,
      lighting: this.getComputedLighting(),
    };
  }

  setLandmark(id, customCity = null, customLandmark = null) {
    const lm = LANDMARKS[id];
    if (!lm) return;
    this.landmarkId = id;
    this.detectedCity = customCity || lm.city;
    this.detectedLandmarkName = customLandmark || lm.landmark;
    this.coords = { lat: lm.lat, lon: lm.lon };
    this._loadLandmarkAsset(id);
    this.temperatureC = null;
    this.fetchLiveWeather(lm.lat, lm.lon);
    this.draw(this.lastDraw, 0.016);
    if (this.onChange) this.onChange(this.getState());
  }

  /**
   * Look up ANY city or country on Earth live via Wikipedia + Open-Meteo geocoding!
   */
  async searchAnyCity(query) {
    const q = (query || '').trim();
    if (!q) return false;
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`
      );
      if (!geoRes.ok) return false;
      const geoData = await geoRes.json();
      const hit = geoData.results?.[0];
      if (!hit) return false;

      const cc = (hit.country_code || '').toUpperCase();
      const mapped = COUNTRY_WIKI_MAP[cc];
      const customKey = `custom_${hit.name.toLowerCase().replace(/\W+/g, '_')}`;

      this.landmarkId = mapped?.id && LANDMARKS[mapped.id] && hit.name.toLowerCase() === LANDMARKS[mapped.id].city.toLowerCase()
        ? mapped.id
        : customKey;
      this.detectedCity = hit.name;
      this.coords = { lat: hit.latitude, lon: hit.longitude };

      if (LANDMARKS[this.landmarkId]) {
        this.detectedLandmarkName = LANDMARKS[this.landmarkId].landmark;
        this._loadLandmarkAsset(this.landmarkId);
      } else {
        const wikiTitle = mapped?.wiki || hit.name;
        this.detectedLandmarkName = mapped?.landmark || `${hit.name}, ${hit.country || cc}`;
        this._fetchWikipediaPhoto(customKey, wikiTitle, `${hit.name} ${hit.country || ''} landmark`);
      }

      if (this.weatherMode === 'auto') {
        await this.fetchLiveWeather(hit.latitude, hit.longitude);
      }
      this.draw(this.lastDraw, 0.016);
      if (this.onChange) this.onChange(this.getState());
      return true;
    } catch {
      return false;
    }
  }

  setTimeMode(mode) {
    this.timeMode = mode;
    this.activeTime = mode === 'auto' ? detectTimeOfDay() : mode;
    this.draw(this.lastDraw, 0.016);
    if (this.onChange) this.onChange(this.getState());
  }

  setWeatherMode(mode) {
    this.weatherMode = mode;
    if (mode === 'auto') {
      this.fetchLiveWeather(this.coords.lat, this.coords.lon);
    } else if (WEATHER_PRESETS[mode]) {
      this.activeWeather = mode;
      this.lightningFlash = mode === 'storm' ? 0.9 : 0;
    }
    this.draw(this.lastDraw, 0.016);
    if (this.onChange) this.onChange(this.getState());
  }

  async fetchLiveWeather(lat, lon) {
    if (lat == null || lon == null) return;
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`;
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      const cur = data.current;
      if (!cur) return;
      this.temperatureC = Math.round(cur.temperature_2m);
      if (this.weatherMode === 'auto') {
        this.activeWeather = mapWmoCodeToWeather(cur.weather_code);
      }
      this.draw(this.lastDraw, 0.016);
      if (this.onChange) this.onChange(this.getState());
    } catch {
      // Keep current weather cleanly if offline
    }
  }

  /**
   * Silent non-blocking auto-detection of ANY visitor's country/city + landmark + real-time weather!
   */
  async detectVisitorLocation() {
    try {
      const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
      if (!res.ok) {
        this.fetchLiveWeather(this.coords.lat, this.coords.lon);
        return;
      }
      const geo = await res.json();
      const cc = (geo.country_code || '').toUpperCase();
      const city = geo.city || geo.region || geo.country || this.detectedCity;
      const lat = parseFloat(geo.latitude);
      const lon = parseFloat(geo.longitude);
      if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
        this.coords = { lat, lon };
      }

      // Check direct curated city match first
      const lowerCity = city.toLowerCase();
      const directCity = Object.values(LANDMARKS).find((l) => lowerCity.includes(l.city.toLowerCase()));
      if (directCity) {
        this.landmarkId = directCity.id;
        this.detectedCity = city;
        this.detectedLandmarkName = directCity.landmark;
        this._loadLandmarkAsset(directCity.id);
      } else if (COUNTRY_WIKI_MAP[cc]) {
        const entry = COUNTRY_WIKI_MAP[cc];
        if (entry.id && LANDMARKS[entry.id]) {
          this.landmarkId = entry.id;
          this.detectedCity = city;
          this.detectedLandmarkName = LANDMARKS[entry.id].landmark;
          this._loadLandmarkAsset(entry.id);
        } else {
          const key = `country_${cc}`;
          this.landmarkId = key;
          this.detectedCity = city;
          this.detectedLandmarkName = entry.landmark;
          this._fetchWikipediaPhoto(key, entry.wiki, `${entry.landmark} ${city}`);
        }
      } else {
        // Universal fallback for ANY other country/city on Earth via Wikipedia!
        const key = `city_${cc || 'world'}_${lowerCity.replace(/\W+/g, '_')}`;
        this.landmarkId = key;
        this.detectedCity = city;
        this.detectedLandmarkName = `${city}, ${geo.country || cc}`;
        this._fetchWikipediaPhoto(key, city, `${city} ${geo.country || ''} skyline`);
      }

      await this.fetchLiveWeather(this.coords.lat, this.coords.lon);
      if (this.onChange) this.onChange(this.getState());
    } catch {
      this.fetchLiveWeather(this.coords.lat, this.coords.lon);
    }
  }

  _getActivePhoto() {
    // NEVER reuse another country's photo! Return ONLY this exact city/landmark's own image (or null for clean sky while loading).
    return this.imageCache[this.landmarkId] || null;
  }

  _rebuildBackdrop(img, preset, weather) {
    const ctx = this.backdropCtx;
    const w = this.backdropCanvas.width;
    const h = this.backdropCanvas.height;

    ctx.save();
    if (img) {
      const overcastDesat = weather === 'rain' || weather === 'storm' ? ' saturate(0.72) brightness(0.84)' : weather === 'cloudy' ? ' saturate(0.86)' : '';
      ctx.filter = preset.photoFilter + overcastDesat;
      const imgAspect = img.width / (img.height || 1);
      let sw = img.width, sh = img.height, sx = 0, sy = 0;
      if (imgAspect > 1) {
        sw = img.height;
        sx = (img.width - sw) * 0.5;
      } else if (imgAspect < 1) {
        sh = img.width;
        sy = (img.height - sh) * 0.35;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
      ctx.filter = 'none';
    } else {
      const fallback = ctx.createLinearGradient(0, 0, 0, h);
      fallback.addColorStop(0, '#091124');
      fallback.addColorStop(1, '#1a243d');
      ctx.fillStyle = fallback;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();

    // Smooth upper-sky time-of-day atmospheric grade
    ctx.save();
    ctx.globalCompositeOperation = preset.tintBlend;
    const skyGrade = ctx.createLinearGradient(0, 0, 0, h * 0.64);
    skyGrade.addColorStop(0, preset.skyTintTop);
    skyGrade.addColorStop(1, preset.skyTintHorizon);
    ctx.fillStyle = skyGrade;
    ctx.fillRect(0, 0, w, h * 0.68);
    ctx.restore();

    if (preset.darkGrade) {
      const nightGrad = ctx.createLinearGradient(0, 0, 0, h * 0.66);
      nightGrad.addColorStop(0, 'rgba(4, 7, 18, 0.88)');
      nightGrad.addColorStop(0.55, preset.darkGrade);
      nightGrad.addColorStop(1, 'rgba(4, 7, 18, 0)');
      ctx.fillStyle = nightGrad;
      ctx.fillRect(0, 0, w, h * 0.66);
    }

    // Static sun / Dark Sun eclipse baked into cached backdrop (no per-frame gradient allocations!)
    const skyClearEnough = weather === 'clear' || weather === 'snow';
    if (skyClearEnough) {
      const sx = preset.sunPos[0] * w;
      const sy = preset.sunPos[1] * h;
      if (preset.eclipse) {
        const corona = ctx.createRadialGradient(sx, sy, 32, sx, sy, 102);
        corona.addColorStop(0, 'rgba(255, 224, 165, 0.92)');
        corona.addColorStop(0.28, 'rgba(232, 170, 92, 0.34)');
        corona.addColorStop(0.65, 'rgba(99, 102, 241, 0.1)');
        corona.addColorStop(1, 'rgba(5, 7, 17, 0)');
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(sx, sy, 102, 0, Math.PI * 2);
        ctx.fill();

        const glint = ctx.createRadialGradient(sx - 26, sy - 20, 1, sx - 26, sy - 20, 22);
        glint.addColorStop(0, '#ffffff');
        glint.addColorStop(0.45, 'rgba(255, 226, 170, 0.72)');
        glint.addColorStop(1, 'rgba(255, 226, 170, 0)');
        ctx.fillStyle = glint;
        ctx.beginPath();
        ctx.arc(sx - 26, sy - 20, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#05060b';
        ctx.beginPath();
        ctx.arc(sx, sy, 34, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const sunGlow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 145);
        sunGlow.addColorStop(0, preset.sunColor);
        sunGlow.addColorStop(0.35, preset.skyTintHorizon);
        sunGlow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 145, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  draw(elapsed, dt) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const preset = TIME_PRESETS[this.activeTime] || TIME_PRESETS.night;
    const weather = this.activeWeather;
    const img = this._getActivePhoto();

    // 1. Blit pre-filtered offscreen backdrop (avoids expensive per-frame ctx.filter stalls!)
    const nextKey = `${this.landmarkId}|${this.activeTime}|${weather}|${img ? img.src : 'none'}`;
    if (this.backdropKey !== nextKey) {
      this._rebuildBackdrop(img, preset, weather);
      this.backdropKey = nextKey;
    }
    ctx.drawImage(this.backdropCanvas, 0, 0);

    // 2. Twinkling night stars (only when sky is clear/snow at night)
    const skyClearEnough = weather === 'clear' || weather === 'snow';
    if (preset.stars && skyClearEnough) {
      for (const s of this.stars) {
        const a = 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(elapsed * 1.4 + s.tw));
        ctx.fillStyle = `rgba(226, 232, 240, ${a.toFixed(2)})`;
        ctx.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
      }
    }

    // 4. LIVE WEATHER LAYERS (Cloudy / Rain / Storm + Lightning / Snow!)
    if (weather === 'cloudy' || weather === 'rain' || weather === 'storm') {
      const darkClouds = preset.stars || weather === 'storm';
      const cloudCol = darkClouds ? 'rgba(24, 30, 44, 0.68)' : 'rgba(218, 226, 238, 0.62)';
      const drift = (elapsed * (weather === 'storm' ? 32 : 14)) % (w + 260);
      ctx.fillStyle = cloudCol;
      [
        [80, 95, 130, 44],
        [290, 135, 165, 52],
        [490, 82, 145, 46],
        [180, 195, 150, 38],
      ].forEach(([bx, by, rx, ry]) => {
        const cx = ((bx + drift) % (w + 260)) - 130;
        ctx.beginPath();
        ctx.ellipse(cx, by, rx, ry, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - rx * 0.45, by + 12, rx * 0.6, ry * 0.8, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + rx * 0.45, by + 10, rx * 0.55, ry * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (weather === 'rain' || weather === 'storm') {
      const heavy = weather === 'storm';
      const windX = heavy ? -95 : -45;
      ctx.strokeStyle = preset.stars ? 'rgba(186, 214, 248, 0.42)' : 'rgba(232, 242, 255, 0.48)';
      ctx.lineWidth = heavy ? 1.8 : 1.3;
      const count = heavy ? this.raindrops.length : 72;

      for (let i = 0; i < count; i++) {
        const drop = this.raindrops[i];
        drop.y += drop.speed * (heavy ? 1.3 : 1.0) * dt;
        drop.x += windX * dt;
        if (drop.y > h) {
          drop.y = -20;
          drop.x = Math.random() * (w + 120);
        }
        if (drop.x < -40) drop.x += w + 120;

        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + windX * 0.04, drop.y + drop.len);
        ctx.stroke();
      }

      // Shimmering water droplets sliding slowly down the window pane glass!
      for (const gd of this.glassDrops) {
        gd.y += gd.speed * dt;
        if (gd.y > h + 10) {
          gd.y = -10;
          gd.x = Math.random() * w;
        }
        ctx.fillStyle = 'rgba(220, 236, 255, 0.34)';
        ctx.beginPath();
        ctx.ellipse(gd.x, gd.y, gd.r * 0.72, gd.r * 1.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (weather === 'storm' && this.lightningFlash > 0.02) {
      // Dramatic lightning flash illuminating the sky & clouds!
      ctx.fillStyle = `rgba(220, 238, 255, ${(this.lightningFlash * 0.65).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);

      if (this.lightningFlash > 0.55) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w * 0.62, 0);
        ctx.lineTo(w * 0.58, h * 0.14);
        ctx.lineTo(w * 0.63, h * 0.22);
        ctx.lineTo(w * 0.56, h * 0.38);
        ctx.stroke();
      }
    }

    if (weather === 'snow') {
      // Subtle frosty edge mist + gentle drifting snowflakes!
      ctx.fillStyle = 'rgba(225, 238, 255, 0.12)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(248, 252, 255, 0.85)';
      for (const f of this.snowflakes) {
        f.y += f.speed * dt;
        f.x += Math.sin(elapsed * 1.4 + f.drift) * 26 * dt;
        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    this.texture.needsUpdate = true;
  }

  update(elapsed) {
    const isPrecip = this.activeWeather === 'rain' || this.activeWeather === 'storm' || this.activeWeather === 'snow';
    const isCloudy = this.activeWeather === 'cloudy';
    const isNightClear = this.activeWeather === 'clear' && this.activeTime === 'night';

    // When daytime/evening is clear, zero animated sky overlays -> skip GPU uploads completely!
    if (!isPrecip && !isCloudy && !isNightClear) {
      if (this.timeMode === 'auto' && elapsed - this.lastDraw > 30) {
        this.lastDraw = elapsed;
        const nowTime = detectTimeOfDay();
        if (nowTime !== this.activeTime) {
          this.activeTime = nowTime;
          this.draw(elapsed, 0.016);
          if (this.onChange) this.onChange(this.getState());
        }
      }
      return;
    }

    const targetFps = isPrecip ? 16 : isCloudy ? 8 : 3;
    const dt = elapsed - this.lastDraw;
    if (dt < 1 / targetFps) return;
    this.lastDraw = elapsed;

    // Storm lightning generator (updates both window flash & room lighting!)
    const prevFlash = this.lightningFlash;
    if (this.activeWeather === 'storm') {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.8);
      if (elapsed >= this.nextLightningAt) {
        this.lightningFlash = 0.95;
        this.nextLightningAt = elapsed + 3.5 + Math.random() * 5.0;
      }
    } else {
      this.lightningFlash = 0;
    }

    if (this.timeMode === 'auto') {
      const nowTime = detectTimeOfDay();
      if (nowTime !== this.activeTime) {
        this.activeTime = nowTime;
        if (this.onChange) this.onChange(this.getState());
      }
    }

    this.draw(elapsed, Math.min(dt, 0.08));

    // Propagate lightning flashes into the 3D apartment's directional sun/window light!
    if ((this.lightningFlash > 0.01 || prevFlash > 0.01) && this.onChange) {
      this.onChange(this.getState());
    }
  }
}
