import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Languages, 
  Star, 
  MapPin, 
  Compass, 
  Sun, 
  SunDim,
  CloudSun, 
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudHail,
  CloudSnow,
  Snowflake,
  CloudLightning,
  HelpCircle,
  Moon,
  CloudMoon,
  Loader2, 
  Thermometer,
  CloudSunRain
} from 'lucide-react';
import { Language, TempUnit, Coordinates, WeatherData } from './types';
import { translations, getWeatherCondition, convertTemp } from './utils';

// Import our custom visual sub-components
import WeatherBackgrounds from './components/WeatherBackgrounds';
import CitySearch from './components/CitySearch';
import WeatherDetails from './components/WeatherDetails';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import AiAssistant from './components/AiAssistant';

const getWeatherIconComponent = (name: string, isDay: boolean, className?: string) => {
  if (!isDay) {
    if (name === 'Sun' || name === 'SunDim') return <Moon className={className} />;
    if (name === 'CloudSun') return <CloudMoon className={className} />;
  }
  switch (name) {
    case 'Sun': return <Sun className={className} />;
    case 'SunDim': return <SunDim className={className} />;
    case 'CloudSun': return <CloudSun className={className} />;
    case 'Cloud': return <Cloud className={className} />;
    case 'CloudFog': return <CloudFog className={className} />;
    case 'CloudDrizzle': return <CloudDrizzle className={className} />;
    case 'CloudRain': return <CloudRain className={className} />;
    case 'CloudRainWind': return <CloudRainWind className={className} />;
    case 'CloudHail': return <CloudHail className={className} />;
    case 'CloudSnow': return <CloudSnow className={className} />;
    case 'Snowflake': return <Snowflake className={className} />;
    case 'CloudLightning': return <CloudLightning className={className} />;
    default: return <CloudSun className={className} />;
  }
};

const DEFAULT_CITY: Coordinates = {
  name: 'Cairo',
  country: 'Egypt',
  lat: 30.0444,
  lon: 31.2357,
};

export default function App() {
  // Read preferences from localStorage or default
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('ajwaa-lang');
    return (saved === 'en' || saved === 'ar') ? saved : 'ar'; // Default to Arabic (ar) as prompt is Arabic
  });

  const [tempUnit, setTempUnit] = useState<TempUnit>(() => {
    const saved = localStorage.getItem('ajwaa-temp-unit');
    return (saved === 'C' || saved === 'F') ? saved : 'C';
  });

  const [currentCity, setCurrentCity] = useState<Coordinates>(() => {
    const saved = localStorage.getItem('ajwaa-current-city');
    return saved ? JSON.parse(saved) : DEFAULT_CITY;
  });

  const [savedPlaces, setSavedPlaces] = useState<Coordinates[]>(() => {
    const saved = localStorage.getItem('ajwaa-saved-places');
    return saved ? JSON.parse(saved) : [DEFAULT_CITY];
  });

  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const t = translations[lang];

  // Sync preferences with localStorage and document body
  useEffect(() => {
    localStorage.setItem('ajwaa-lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('ajwaa-temp-unit', tempUnit);
  }, [tempUnit]);

  useEffect(() => {
    localStorage.setItem('ajwaa-current-city', JSON.stringify(currentCity));
  }, [currentCity]);

  useEffect(() => {
    localStorage.setItem('ajwaa-saved-places', JSON.stringify(savedPlaces));
  }, [savedPlaces]);

  // Fetch detailed weather from server proxy
  const fetchWeather = async (city: Coordinates) => {
    setIsLoading(true);
    setIsAiLoading(true);
    setLocationError(null);
    try {
      // Get the localized display name for Cairo
      const displayName = city.name === 'Cairo' && lang === 'ar' ? 'القاهرة' : city.name;
      const response = await fetch(
        `/api/weather?lat=${city.lat}&lon=${city.lon}&lang=${lang}&name=${encodeURIComponent(displayName)}`
      );
      if (!response.ok) {
        throw new Error('Failed to fetch weather metrics');
      }
      const data = await response.json();
      setWeatherData(data);
    } catch (error) {
      console.error('Error fetching weather data:', error);
    } finally {
      setIsLoading(false);
      setIsAiLoading(false);
    }
  };

  // Trigger weather fetch when city changes or language is toggled (re-triggering Gemini)
  useEffect(() => {
    fetchWeather(currentCity);
  }, [currentCity, lang]);

  // Detect Geolocation
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(lang === 'ar' ? 'تحديد الموقع غير مدعوم في متصفحك.' : 'Geolocation is not supported by your browser.');
      return;
    }

    setIsDetecting(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const localizedName = lang === 'ar' ? 'موقعي الحالي' : 'My Location';
        
        const detectedCity: Coordinates = {
          name: localizedName,
          country: '',
          lat: latitude,
          lon: longitude,
        };

        setCurrentCity(detectedCity);
        setIsDetecting(false);
      },
      (error) => {
        console.warn('Geolocation handled warning:', error.message || error);
        setIsDetecting(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(t.errorLocationDenied);
        } else {
          setLocationError(t.errorLocationFailed);
          // Fallback to DEFAULT
          setCurrentCity((prev) => prev || DEFAULT_CITY);
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Toggle saving/starring city
  const isFavorite = savedPlaces.some(
    (item) => Math.abs(item.lat - currentCity.lat) < 0.01 && Math.abs(item.lon - currentCity.lon) < 0.01
  );

  const handleToggleFavorite = () => {
    if (isFavorite) {
      setSavedPlaces(
        savedPlaces.filter(
          (item) => !(Math.abs(item.lat - currentCity.lat) < 0.01 && Math.abs(item.lon - currentCity.lon) < 0.01)
        )
      );
    } else {
      setSavedPlaces([...savedPlaces, currentCity]);
    }
  };

  // Select place from favorite sidebar list
  const handleSelectFavorite = (city: Coordinates) => {
    setCurrentCity(city);
  };

  // Get active condition properties
  const activeCondition = weatherData
    ? getWeatherCondition(weatherData.current.weatherCode, weatherData.current.isDay)
    : null;

  return (
    <div className="min-h-screen relative font-sans flex flex-col antialiased text-white selection:bg-blue-500/30">
      {/* 1. Dynamic Animated Atmospheric Background */}
      {activeCondition && (
        <WeatherBackgrounds bgType={activeCondition.bgType} isDay={weatherData?.current.isDay ?? true} />
      )}

      {/* 2. Main Dashboard Layout Container */}
      <div className="flex flex-col lg:flex-row min-h-screen w-full relative z-10">
        
        {/* Sidebar: Search, Favorites & 7-Day Forecast */}
        <aside className="w-full lg:w-80 flex-shrink-0 bg-white/5 backdrop-blur-xl border-b lg:border-b-0 border-white/10 p-6 flex flex-col gap-6 lg:h-screen lg:sticky lg:top-0 lg:overflow-y-auto rtl:lg:border-l ltr:lg:border-r">
          
          {/* Search Box */}
          <div className="flex flex-col gap-1">
            <CitySearch
              lang={lang}
              onSelectCity={setCurrentCity}
              onDetectLocation={handleDetectLocation}
              isDetecting={isDetecting}
              locationError={locationError}
            />
          </div>

          {/* Saved / Favorite Places */}
          {savedPlaces.length > 0 && (
            <div id="saved-places-sidebar" className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 px-1">
                {t.favoriteCities}
              </h3>
              <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
                {savedPlaces.map((city, index) => {
                  const isSelected = Math.abs(city.lat - currentCity.lat) < 0.01 && Math.abs(city.lon - currentCity.lon) < 0.01;
                  const localizedName = city.name === 'Cairo' && lang === 'ar' ? 'القاهرة' : city.name;
                  
                  return (
                    <button
                      key={`${city.lat}-${city.lon}-${index}`}
                      id={`favorite-place-btn-${index}`}
                      type="button"
                      onClick={() => handleSelectFavorite(city)}
                      className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left rtl:text-right border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white/10 border-white/15 text-white font-bold shadow-sm'
                          : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="text-xs font-semibold truncate">
                          {localizedName}
                        </span>
                      </div>
                      {city.country && (
                        <span className="text-[10px] font-mono opacity-65 text-slate-400">
                          {city.country.substring(0, 3)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7-Day Forecast */}
          {!isLoading && weatherData && (
            <div className="flex-1 flex flex-col min-h-0">
              <DailyForecast daily={weatherData.daily} lang={lang} tempUnit={tempUnit} />
            </div>
          )}

          {/* Language Switch */}
          <div className="mt-auto pt-4 flex p-1 bg-white/5 rounded-2xl border border-white/10">
            <button
              onClick={() => setLang('ar')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                lang === 'ar' ? 'bg-white/10 shadow-sm text-white border border-white/10' : 'text-slate-400 hover:text-white'
              }`}
            >
              العربية
            </button>
            <button
              onClick={() => setLang('en')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                lang === 'en' ? 'bg-white/10 shadow-sm text-white border border-white/10' : 'text-slate-400 hover:text-white'
              }`}
            >
              English
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col p-6 md:p-10 lg:h-screen lg:overflow-y-auto">
          {isLoading ? (
            <div id="dashboard-loading-skeleton" className="flex-1 flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-blue-400" />
              <span className="text-sm text-slate-300 font-medium">
                {lang === 'ar' ? 'جاري تحميل الأجواء وتوقعات الطقس...' : 'Fetching ambient weather forecast...'}
              </span>
            </div>
          ) : weatherData && activeCondition ? (
            <div className="flex flex-col gap-8 md:gap-10">
              
              {/* Header */}
              <header className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold mb-1.5 text-white flex items-center gap-2 tracking-tight">
                    {currentCity.name === 'Cairo' && lang === 'ar' ? 'القاهرة' : currentCity.name}
                    {currentCity.country && `, ${currentCity.country}`}
                    
                    <button
                      id="bookmark-toggle-btn"
                      onClick={handleToggleFavorite}
                      className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                        isFavorite ? 'text-yellow-400' : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                      title={isFavorite ? t.removeLocation : t.saveLocation}
                    >
                      <Star className="w-5 h-5 fill-current" />
                    </button>
                  </h1>
                  <p className="text-slate-400 text-sm md:text-base font-medium">
                    {new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                
                {/* Temp switches */}
                <div className="flex gap-2 bg-white/5 p-1 rounded-2xl border border-white/10 shrink-0">
                  <button
                    onClick={() => setTempUnit('C')}
                    className={`w-11 h-11 flex items-center justify-center rounded-xl text-sm font-bold transition-all cursor-pointer ${
                      tempUnit === 'C' ? 'bg-white/10 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    C°
                  </button>
                  <button
                    onClick={() => setTempUnit('F')}
                    className={`w-11 h-11 flex items-center justify-center rounded-xl text-sm font-bold transition-all cursor-pointer ${
                      tempUnit === 'F' ? 'bg-white/10 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    F°
                  </button>
                </div>
              </header>

              {/* Hero Section */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                <div className="flex flex-col">
                  <span className="text-[100px] md:text-[140px] leading-none font-thin flex items-start text-white tracking-tighter">
                    {convertTemp(weatherData.current.temperature, tempUnit)}
                    <span className="text-4xl md:text-5xl mt-6 font-light">°</span>
                  </span>
                  
                  <div className="flex items-center gap-3 mt-[-4px] md:mt-[-10px] pl-2 rtl:pl-0 rtl:pr-2">
                    <div className={`w-3.5 h-3.5 rounded-full animate-pulse ${
                      activeCondition.bgType === 'clear' ? 'bg-yellow-400 shadow-lg shadow-yellow-400/50' :
                      activeCondition.bgType === 'rainy' ? 'bg-blue-400 shadow-lg shadow-blue-400/50' :
                      activeCondition.bgType === 'thunder' ? 'bg-purple-400 shadow-lg shadow-purple-400/50' : 'bg-slate-400'
                    }`} />
                    <span className="text-xl md:text-2xl font-semibold tracking-wide text-white">
                      {lang === 'ar' ? activeCondition.labelAr : activeCondition.labelEn}
                    </span>
                  </div>
                  
                  <div className="text-xs text-slate-400 font-sans flex items-center gap-3 mt-3.5 pl-2 rtl:pl-0 rtl:pr-2">
                    <span>
                      {t.feelsLike}: <span className="font-bold text-slate-200">{convertTemp(weatherData.current.apparentTemperature, tempUnit)}°{tempUnit}</span>
                    </span>
                  </div>
                </div>
                
                {/* Large animated weather icon with deep glowing blur */}
                <div className="relative self-center md:self-auto flex items-center justify-center shrink-0">
                  <div className="absolute w-48 h-48 md:w-64 md:h-64 bg-blue-500/15 blur-[80px] md:blur-[110px] rounded-full animate-pulse" />
                  <div className="relative z-10 text-yellow-400 drop-shadow-2xl animate-bounce-slow">
                    {getWeatherIconComponent(activeCondition.iconName, weatherData.current.isDay, "w-40 h-40 md:w-56 md:h-56 stroke-[1.25]")}
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div id="stats-grid-wrapper">
                <WeatherDetails data={weatherData} lang={lang} tempUnit={tempUnit} />
              </div>

              {/* AI Assistant recommendation panel */}
              <div id="ai-assistant-wrapper">
                <AiAssistant summary={weatherData.aiSummary} lang={lang} isLoading={isAiLoading} />
              </div>

              {/* Hourly Forecast */}
              <div id="hourly-forecast-wrapper">
                <HourlyForecast hourly={weatherData.hourly} lang={lang} tempUnit={tempUnit} />
              </div>

            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
