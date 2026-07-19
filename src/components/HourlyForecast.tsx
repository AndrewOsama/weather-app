import { Sun, SunDim, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudRainWind, CloudHail, CloudSnow, Snowflake, CloudLightning, HelpCircle, Moon, CloudMoon } from 'lucide-react';
import { Language, WeatherData, TempUnit } from '../types';
import { translations, weatherConditionsMap, convertTemp, formatHour } from '../utils';

interface HourlyForecastProps {
  hourly: WeatherData['hourly'];
  lang: Language;
  tempUnit: TempUnit;
}

// Map icon string name to the corresponding Lucide Icon React element
const WeatherIcon = ({ name, isDay, className }: { name: string; isDay: boolean; className?: string }) => {
  // If it's night, show night-specific icons for clear/partly cloudy skies
  if (!isDay) {
    if (name === 'Sun') return <Moon className={className} />;
    if (name === 'SunDim') return <Moon className={className} />;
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
    default: return <HelpCircle className={className} />;
  }
};

export default function HourlyForecast({ hourly, lang, tempUnit }: HourlyForecastProps) {
  const t = translations[lang];

  return (
    <div id="hourly-forecast-card" className="bg-white/5 rounded-[40px] p-8 border border-white/10 flex flex-col gap-6">
      <div className="flex justify-between items-center mb-2 px-2">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          {t.hourlyForecast}
        </h3>
        <div className="w-10 h-1 bg-white/20 rounded-full" />
      </div>

      {/* Horizontal Scroll Area */}
      <div
        id="hourly-scroll-container"
        className="flex gap-4 overflow-x-auto pb-4 pt-4 scrollbar-thin scrollbar-thumb-slate-200 hover:scrollbar-thumb-slate-300 scrollbar-track-transparent snap-x"
      >
        {hourly.map((item, index) => {
          const condition = weatherConditionsMap[item.weatherCode] || { labelEn: 'Unknown', labelAr: 'غير معروف', iconName: 'HelpCircle' };
          const displayTemp = convertTemp(item.temperature, tempUnit);
          const hourText = formatHour(item.time, lang);
          const label = lang === 'ar' ? condition.labelAr : condition.labelEn;

          // Check if this is the current active hour (index 0 represents current hour)
          const isCurrent = index === 0;

          return (
            <div
              key={item.time}
              id={`hourly-item-${index}`}
              className={`flex-shrink-0 flex flex-col items-center justify-between text-center snap-start transition-all ${
                isCurrent
                  ? 'bg-white/10 p-5 rounded-3xl mt-[-16px] border border-white/25 w-24'
                  : 'w-20 py-4 px-2 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5'
              }`}
            >
              <span className={`text-[10px] font-semibold uppercase tracking-wider ${isCurrent ? 'text-white font-bold' : 'text-slate-400'}`}>
                {isCurrent ? (lang === 'ar' ? 'الآن' : 'NOW') : hourText}
              </span>

              <div className="my-3">
                <WeatherIcon
                  name={condition.iconName}
                  isDay={item.isDay}
                  className={`w-7 h-7 ${isCurrent ? 'text-yellow-400 animate-bounce-slow' : 'text-slate-300'}`}
                />
              </div>

              <div className="flex flex-col items-center">
                <span className={`text-base font-bold tracking-tight ${isCurrent ? 'text-white text-lg' : 'text-slate-200'}`}>
                  {displayTemp}°
                </span>
                <span className={`text-[8px] font-medium uppercase mt-0.5 max-w-[75px] truncate ${isCurrent ? 'text-slate-300' : 'text-slate-400'}`}>
                  {label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
