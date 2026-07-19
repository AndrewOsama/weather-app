import { Sun, SunDim, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudRainWind, CloudHail, CloudSnow, Snowflake, CloudLightning, HelpCircle, Calendar } from 'lucide-react';
import { Language, WeatherData, TempUnit } from '../types';
import { translations, weatherConditionsMap, convertTemp, formatDate } from '../utils';

interface DailyForecastProps {
  daily: WeatherData['daily'];
  lang: Language;
  tempUnit: TempUnit;
}

const WeatherIcon = ({ name, className }: { name: string; className?: string }) => {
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

export default function DailyForecast({ daily, lang, tempUnit }: DailyForecastProps) {
  const t = translations[lang];

  return (
    <div id="daily-forecast-card" className="bg-white/5 backdrop-blur-lg rounded-3xl p-6 border border-white/10 flex flex-col gap-5">
      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-blue-400" />
        {t.dailyForecast}
      </h3>

      <div className="flex flex-col gap-2">
        {daily.map((day, index) => {
          const condition = weatherConditionsMap[day.weatherCode] || { labelEn: 'Unknown', labelAr: 'غير معروف', iconName: 'HelpCircle' };
          const displayMax = convertTemp(day.tempMax, tempUnit);
          const displayMin = convertTemp(day.tempMin, tempUnit);
          const dateText = formatDate(day.date, lang);
          const label = lang === 'ar' ? condition.labelAr : condition.labelEn;

          return (
            <div
              key={day.date}
              id={`daily-day-row-${index}`}
              className="flex items-center justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-white"
            >
              {/* Day Name & Label */}
              <div className="flex flex-col min-w-0 pr-2">
                <span className="text-sm font-bold text-white truncate">
                  {index === 0 ? (lang === 'ar' ? 'اليوم' : 'Today') : dateText}
                </span>
                <span className="text-[10px] text-slate-400 truncate font-sans">
                  {label}
                </span>
              </div>

              {/* Weather Status Icon */}
              <div className="flex items-center justify-center shrink-0">
                <WeatherIcon name={condition.iconName} className="w-6 h-6 text-yellow-400 drop-shadow-md" />
              </div>

              {/* Range Temps */}
              <div className="flex items-center gap-2 text-sm font-sans shrink-0">
                <span className="font-bold text-white">{displayMax}°</span>
                <span className="text-slate-400 text-xs">{displayMin}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
