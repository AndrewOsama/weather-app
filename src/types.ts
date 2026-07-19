export type Language = 'en' | 'ar';
export type TempUnit = 'C' | 'F';

export interface Coordinates {
  lat: number;
  lon: number;
  name: string;
  country: string;
  admin1?: string; // State or province
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  elevation: number;
  current: {
    time: string;
    temperature: number;
    relativeHumidity: number;
    apparentTemperature: number;
    isDay: boolean;
    weatherCode: number;
    windSpeed: number;
    windDirection: number;
    pressure: number;
  };
  hourly: Array<{
    time: string;
    temperature: number;
    weatherCode: number;
    relativeHumidity: number;
    isDay: boolean;
  }>;
  daily: Array<{
    date: string;
    weatherCode: number;
    tempMax: number;
    tempMin: number;
    sunrise: string;
    sunset: string;
    uvIndexMax: number;
  }>;
  aiSummary?: {
    overview: string;
    clothing: string;
    activities: string;
    health: string;
  };
}

export interface CitySearchResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

export interface WeatherCondition {
  labelEn: string;
  labelAr: string;
  iconName: string; // Used to pick appropriate lucide-react icon
  themeClass: string; // Tailwind gradient classes
  bgType: 'clear' | 'cloudy' | 'rainy' | 'snowy' | 'thunder' | 'foggy';
}
