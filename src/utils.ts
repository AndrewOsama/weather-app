import { WeatherCondition } from './types';

export const weatherConditionsMap: Record<number, { labelEn: string; labelAr: string; iconName: string; bgType: WeatherCondition['bgType'] }> = {
  0: { labelEn: 'Clear Sky', labelAr: 'سماء صافية', iconName: 'Sun', bgType: 'clear' },
  1: { labelEn: 'Mainly Clear', labelAr: 'صافٍ غالباً', iconName: 'SunDim', bgType: 'clear' },
  2: { labelEn: 'Partly Cloudy', labelAr: 'غائم جزئياً', iconName: 'CloudSun', bgType: 'cloudy' },
  3: { labelEn: 'Overcast', labelAr: 'غائم كلياً', iconName: 'Cloud', bgType: 'cloudy' },
  45: { labelEn: 'Foggy', labelAr: 'ضبابي', iconName: 'CloudFog', bgType: 'foggy' },
  48: { labelEn: 'Depositing Rime Fog', labelAr: 'ضباب جليدي', iconName: 'CloudFog', bgType: 'foggy' },
  51: { labelEn: 'Light Drizzle', labelAr: 'رذاذ خفيف', iconName: 'CloudDrizzle', bgType: 'rainy' },
  53: { labelEn: 'Moderate Drizzle', labelAr: 'رذاذ معتدل', iconName: 'CloudDrizzle', bgType: 'rainy' },
  55: { labelEn: 'Dense Drizzle', labelAr: 'رذاذ كثيف', iconName: 'CloudDrizzle', bgType: 'rainy' },
  56: { labelEn: 'Light Freezing Drizzle', labelAr: 'رذاذ متجمد خفيف', iconName: 'CloudSnow', bgType: 'snowy' },
  57: { labelEn: 'Dense Freezing Drizzle', labelAr: 'رذاذ متجمد كثيف', iconName: 'CloudSnow', bgType: 'snowy' },
  61: { labelEn: 'Slight Rain', labelAr: 'أمطار خفيفة', iconName: 'CloudRain', bgType: 'rainy' },
  63: { labelEn: 'Moderate Rain', labelAr: 'أمطار متوسطة', iconName: 'CloudRainWind', bgType: 'rainy' },
  65: { labelEn: 'Heavy Rain', labelAr: 'أمطار غزيرة', iconName: 'CloudHail', bgType: 'rainy' },
  66: { labelEn: 'Light Freezing Rain', labelAr: 'مطر متجمد خفيف', iconName: 'CloudSnow', bgType: 'snowy' },
  67: { labelEn: 'Heavy Freezing Rain', labelAr: 'مطر متجمد غزير', iconName: 'CloudSnow', bgType: 'snowy' },
  71: { labelEn: 'Slight Snowfall', labelAr: 'تساقط ثلوج خفيف', iconName: 'Snowflake', bgType: 'snowy' },
  73: { labelEn: 'Moderate Snowfall', labelAr: 'تساقط ثلوج معتدل', iconName: 'Snowflake', bgType: 'snowy' },
  75: { labelEn: 'Heavy Snowfall', labelAr: 'تساقط ثلوج كثيف', iconName: 'Snowflake', bgType: 'snowy' },
  77: { labelEn: 'Snow Grains', labelAr: 'حبيبات ثلجية', iconName: 'Snowflake', bgType: 'snowy' },
  80: { labelEn: 'Slight Rain Showers', labelAr: 'زخات مطر خفيفة', iconName: 'CloudDrizzle', bgType: 'rainy' },
  81: { labelEn: 'Moderate Rain Showers', labelAr: 'زخات مطر معتدلة', iconName: 'CloudRain', bgType: 'rainy' },
  82: { labelEn: 'Violent Rain Showers', labelAr: 'زخات مطر غزيرة جداً', iconName: 'CloudHail', bgType: 'rainy' },
  85: { labelEn: 'Slight Snow Showers', labelAr: 'زخات ثلج خفيفة', iconName: 'Snowflake', bgType: 'snowy' },
  86: { labelEn: 'Heavy Snow Showers', labelAr: 'زخات ثلج كثيفة', iconName: 'Snowflake', bgType: 'snowy' },
  95: { labelEn: 'Thunderstorm', labelAr: 'عاصفة رعدية', iconName: 'CloudLightning', bgType: 'thunder' },
  96: { labelEn: 'Thunderstorm with Hail', labelAr: 'عاصفة رعدية مصحوبة بالبَرَد', iconName: 'CloudLightning', bgType: 'thunder' },
  99: { labelEn: 'Severe Thunderstorm with Hail', labelAr: 'عاصفة رعدية شديدة مع بَرَد', iconName: 'CloudLightning', bgType: 'thunder' },
};

export function getWeatherCondition(code: number, isDay: boolean): WeatherCondition {
  const info = weatherConditionsMap[code] || { labelEn: 'Unknown', labelAr: 'غير معروف', iconName: 'HelpCircle', bgType: 'clear' as const };
  
  let themeClass = '';
  if (!isDay) {
    themeClass = 'from-slate-950 via-slate-900 to-indigo-950 text-slate-100';
  } else {
    switch (info.bgType) {
      case 'clear':
        themeClass = 'from-amber-500/10 via-orange-400/10 to-sky-500/10 text-slate-800';
        break;
      case 'cloudy':
        themeClass = 'from-blue-200/20 via-sky-300/20 to-slate-400/20 text-slate-800';
        break;
      case 'rainy':
        themeClass = 'from-slate-600/10 via-blue-500/10 to-slate-800/10 text-slate-800';
        break;
      case 'snowy':
        themeClass = 'from-sky-100/30 via-slate-200/30 to-blue-500/10 text-slate-800';
        break;
      case 'thunder':
        themeClass = 'from-indigo-900/15 via-slate-800/15 to-purple-900/15 text-slate-800';
        break;
      case 'foggy':
        themeClass = 'from-zinc-300/20 via-slate-400/20 to-zinc-500/20 text-slate-800';
        break;
    }
  }

  return {
    ...info,
    themeClass,
  };
}

// Convert temperature from Celsius to Fahrenheit
export function convertTemp(celsius: number, unit: 'C' | 'F'): number {
  if (unit === 'C') return celsius;
  return Math.round((celsius * 9) / 5 + 32);
}

// Format UTC date string into clean date (e.g., Sat, 19 Jul) in Arabic or English
export function formatDate(dateStr: string, lang: 'en' | 'ar'): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' };
  return date.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', options);
}

// Format UTC hour string into clean hour (e.g., 2:00 PM / ٢:٠٠ م)
export function formatHour(timeStr: string, lang: 'en' | 'ar'): string {
  const date = new Date(timeStr);
  if (isNaN(date.getTime())) return timeStr;

  const options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
  return date.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', options);
}

export function formatTimeOnly(timeStr: string, lang: 'en' | 'ar'): string {
  const date = new Date(timeStr);
  if (isNaN(date.getTime())) return timeStr;
  return date.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });
}

// Wind direction degrees to text translation (N, NE, E, SE, etc.)
export function getWindDirection(deg: number, lang: 'en' | 'ar'): string {
  const index = Math.floor(((deg + 22.5) % 360) / 45);
  const directionsEn = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const directionsAr = ['شمال', 'شمال شرقي', 'شرق', 'جنوب شرقي', 'جنوب', 'جنوب غربي', 'غرب', 'شمال غربي'];

  return lang === 'ar' ? directionsAr[index] : directionsEn[index];
}

// Translation Dictionary
export const translations = {
  en: {
    appTitle: 'Ajwaa Weather',
    searchPlaceholder: 'Search city or country...',
    searching: 'Searching cities...',
    noCitiesFound: 'No cities found',
    detectLocation: 'Detect Location',
    detecting: 'Locating...',
    humidity: 'Humidity',
    wind: 'Wind',
    pressure: 'Pressure',
    feelsLike: 'Feels like',
    hourlyForecast: 'Hourly Forecast (24h)',
    dailyForecast: '7-Day Forecast',
    uvIndex: 'UV Index',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    high: 'High',
    low: 'Low',
    aiAssistantTitle: 'Gemini AI Weather Assistant',
    aiGenerating: 'Analysing atmospheric patterns with Gemini...',
    aiOverview: 'Overview',
    aiClothing: 'What to Wear',
    aiActivities: 'Best Activities',
    aiHealth: 'Health & Wellness',
    celsius: 'Celsius',
    fahrenheit: 'Fahrenheit',
    arabic: 'العربية',
    english: 'English',
    windSpeedUnit: 'km/h',
    pressureUnit: 'hPa',
    uvLow: 'Low',
    uvMod: 'Moderate',
    uvHigh: 'High',
    uvVeryHigh: 'Very High',
    errorLocationDenied: 'Location permission was denied. Please select a city using the search bar.',
    errorLocationFailed: 'Could not retrieve your location. Showing default city (Cairo).',
    favoriteCities: 'Saved Places',
    noFavorites: 'No saved places yet. Click the star icon to save!',
    saveLocation: 'Save location',
    removeLocation: 'Remove location'
  },
  ar: {
    appTitle: 'تطبيق الطقس أجواء',
    searchPlaceholder: 'ابحث عن مدينة أو دولة...',
    searching: 'جاري البحث عن المدن...',
    noCitiesFound: 'لم يتم العثور على مدن',
    detectLocation: 'تحديد موقعي',
    detecting: 'جاري التحديد...',
    humidity: 'الرطوبة',
    wind: 'الرياح',
    pressure: 'الضغط الجوي',
    feelsLike: 'الحرارة المحسوسة',
    hourlyForecast: 'توقعات الساعات القادمة (٢٤ ساعة)',
    dailyForecast: 'توقعات الـ ٧ أيام القادمة',
    uvIndex: 'مؤشر الأشعة فوق البنفسجية',
    sunrise: 'الشروق',
    sunset: 'الغروب',
    high: 'العظمى',
    low: 'الصغرى',
    aiAssistantTitle: 'مساعد الطقس الذكي من Gemini',
    aiGenerating: 'جاري تحليل الأنماط الجوية بواسطة مساعد Gemini ذكي...',
    aiOverview: 'نظرة عامة',
    aiClothing: 'ماذا ترتدي؟',
    aiActivities: 'أنشطة مقترحة',
    aiHealth: 'الصحة والوقاية',
    celsius: 'سيليسيوس',
    fahrenheit: 'فهرنهايت',
    arabic: 'العربية',
    english: 'English',
    windSpeedUnit: 'كم/ساعة',
    pressureUnit: 'مليبار',
    uvLow: 'منخفض',
    uvMod: 'معتدل',
    uvHigh: 'مرتفع',
    uvVeryHigh: 'مرتفع جداً',
    errorLocationDenied: 'تم رفض إذن تحديد الموقع. يرجى اختيار مدينة باستخدام شريط البحث.',
    errorLocationFailed: 'فشل تحديد موقعك الحالي. تم عرض المدينة الافتراضية (القاهرة).',
    favoriteCities: 'الأماكن المحفوظة',
    noFavorites: 'لا توجد أماكن محفوظة بعد. اضغط على النجمة لحفظ مدينة!',
    saveLocation: 'حفظ هذا الموقع',
    removeLocation: 'إزالة من المحفوظات'
  }
};
