import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { Language, CitySearchResult } from '../types';
import { translations } from '../utils';

interface CitySearchProps {
  lang: Language;
  onSelectCity: (city: { name: string; lat: number; lon: number; country: string }) => void;
  onDetectLocation: () => void;
  isDetecting: boolean;
  locationError: string | null;
}

export default function CitySearch({
  lang,
  onSelectCity,
  onDetectLocation,
  isDetecting,
  locationError,
}: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<CitySearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const t = translations[lang];

  // Click outside listener to dismiss search dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced autocomplete search API call
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&lang=${lang}`);
        if (response.ok) {
          const data = await response.json();
          setSuggestions(data);
          setShowDropdown(true);
        }
      } catch (error) {
        console.error('Failed to autocomplete cities:', error);
      } finally {
        setIsLoading(false);
      }
    }, 450);

    return () => clearTimeout(delayDebounce);
  }, [query, lang]);

  const handleSelect = (item: CitySearchResult) => {
    onSelectCity({
      name: item.name,
      lat: item.latitude,
      lon: item.longitude,
      country: item.country,
    });
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  return (
    <div ref={containerRef} id="city-search-container" className="relative w-full z-40">
      <div className="flex gap-2 items-center">
        {/* Search Input Box */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 rtl:left-auto rtl:right-0 rtl:pr-4">
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
            ) : (
              <Search className="w-5 h-5 text-slate-400" />
            )}
          </span>
          <input
            id="city-search-input"
            type="text"
            className="w-full h-12 pl-12 pr-10 rounded-2xl bg-white/10 border border-white/20 focus:border-white/40 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-white placeholder-slate-400 transition-all font-sans text-sm md:text-base text-left rtl:text-right rtl:pl-10 rtl:pr-12"
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => {
              if (suggestions.length > 0) setShowDropdown(true);
            }}
          />
          {query && (
            <button
              id="clear-search-btn"
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200 rtl:right-auto rtl:left-0 rtl:pl-3"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
              }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Location Detection Button */}
        <button
          id="detect-location-btn"
          type="button"
          onClick={onDetectLocation}
          disabled={isDetecting}
          className="h-12 px-3 md:px-5 flex items-center justify-center gap-2 rounded-2xl bg-white/10 border border-white/15 hover:bg-white/15 text-slate-200 font-medium text-xs md:text-sm shadow-md transition-all cursor-pointer whitespace-nowrap"
          title={t.detectLocation}
        >
          {isDetecting ? (
            <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
          ) : (
            <MapPin className="w-4 h-4 text-blue-400" />
          )}
          <span className="hidden sm:inline">
            {isDetecting ? t.detecting : t.detectLocation}
          </span>
        </button>
      </div>

      {/* Autocomplete Suggestions Dropdown List */}
      {showDropdown && (suggestions.length > 0 || (query.trim().length >= 2 && !isLoading)) && (
        <div
          id="city-search-dropdown"
          className="absolute left-0 right-0 mt-2 max-h-64 overflow-y-auto rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/15 shadow-2xl z-50 divide-y divide-white/5 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          {suggestions.length > 0 ? (
            suggestions.map((item) => (
              <button
                key={item.id}
                id={`suggestion-item-${item.id}`}
                type="button"
                className="w-full px-4 py-3 text-left rtl:text-right flex items-center justify-between hover:bg-white/5 transition-colors text-slate-200"
                onClick={() => handleSelect(item)}
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-sm md:text-base text-white">{item.name}</span>
                  <span className="text-xs text-slate-400 mt-0.5">
                    {item.admin1 ? `${item.admin1}, ` : ''}{item.country}
                  </span>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider bg-white/10 text-slate-300 px-2 py-0.5 rounded">
                  {item.country.substring(0, 3)}
                </span>
              </button>
            ))
          ) : (
            <div className="px-4 py-4 text-center text-sm text-slate-400">
              {t.noCitiesFound}
            </div>
          )}
        </div>
      )}

      {/* Geolocation Alert/Error */}
      {locationError && (
        <div
          id="location-error-alert"
          className="mt-2 p-3 rounded-xl bg-red-500/10 text-red-300 border border-red-500/20 text-xs md:text-sm flex items-center gap-2 animate-in slide-in-from-top-1"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping shrink-0" />
          <span className="flex-1">{locationError}</span>
        </div>
      )}
    </div>
  );
}
