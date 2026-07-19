import { Droplets, Wind, Gauge, Sun, Sunset, Compass } from 'lucide-react';
import { Language, WeatherData, TempUnit } from '../types';
import { translations, getWindDirection, formatTimeOnly } from '../utils';

interface WeatherDetailsProps {
  data: WeatherData;
  lang: Language;
  tempUnit: TempUnit;
}

export default function WeatherDetails({ data, lang, tempUnit }: WeatherDetailsProps) {
  const t = translations[lang];
  const { current, daily } = data;
  const todayDaily = daily[0];

  // Helper to interpret UV index
  const getUvLevel = (uv: number) => {
    if (uv <= 2) return t.uvLow;
    if (uv <= 5) return t.uvMod;
    if (uv <= 7) return t.uvHigh;
    return t.uvVeryHigh;
  };

  const getUvColor = (uv: number) => {
    if (uv <= 2) return 'bg-emerald-500 text-emerald-50';
    if (uv <= 5) return 'bg-amber-500 text-amber-50';
    if (uv <= 7) return 'bg-orange-500 text-orange-50';
    return 'bg-rose-500 text-rose-50';
  };

  // Format Sunrise and Sunset hours
  const sunriseTime = todayDaily ? formatTimeOnly(todayDaily.sunrise, lang) : '--:--';
  const sunsetTime = todayDaily ? formatTimeOnly(todayDaily.sunset, lang) : '--:--';

  const details = [
    {
      id: 'humidity',
      title: t.humidity,
      value: `${current.relativeHumidity}%`,
      icon: <Droplets className="w-5 h-5 text-blue-400" />,
      bgIcon: 'bg-blue-500/10',
      sub: current.relativeHumidity > 60 ? (lang === 'ar' ? 'رطب نسبياً' : 'Humid air') : (lang === 'ar' ? 'جاف ومريح' : 'Comfortable dry'),
      progress: current.relativeHumidity,
      progressColor: 'bg-blue-400',
    },
    {
      id: 'wind',
      title: t.wind,
      value: `${current.windSpeed} ${t.windSpeedUnit}`,
      icon: <Wind className="w-5 h-5 text-teal-400" />,
      bgIcon: 'bg-teal-500/10',
      sub: `${getWindDirection(current.windDirection, lang)} (${current.windDirection}°)`,
      compass: true,
    },
    {
      id: 'uv',
      title: t.uvIndex,
      value: todayDaily ? todayDaily.uvIndexMax.toFixed(1) : '0.0',
      icon: <Sun className="w-5 h-5 text-amber-400" />,
      bgIcon: 'bg-amber-500/10',
      sub: todayDaily ? getUvLevel(todayDaily.uvIndexMax) : '',
      uvBadge: todayDaily ? todayDaily.uvIndexMax : 0,
    },
    {
      id: 'pressure',
      title: t.pressure,
      value: `${Math.round(current.pressure)} ${t.pressureUnit}`,
      icon: <Gauge className="w-5 h-5 text-indigo-400" />,
      bgIcon: 'bg-indigo-500/10',
      sub: current.pressure > 1013 ? (lang === 'ar' ? 'مرتفع' : 'High pressure') : (lang === 'ar' ? 'منخفض' : 'Low pressure'),
    },
  ];

  return (
    <div id="weather-details-section" className="grid grid-cols-2 gap-4">
      {details.map((item) => (
        <div
          key={item.id}
          id={`weather-detail-${item.id}`}
          className="bg-white/5 backdrop-blur-lg rounded-3xl p-5 border border-white/10 flex flex-col justify-between hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">{item.title}</span>
            <div className={`p-2 rounded-xl ${item.bgIcon} shadow-sm`}>{item.icon}</div>
          </div>

          <div className="mt-4">
            <div className="text-2xl font-bold text-white tracking-tight">
              {item.value}
            </div>
            
            {/* Custom details depending on card type */}
            {item.progress !== undefined && (
              <div className="w-full bg-white/10 h-1.5 rounded-full mt-4 overflow-hidden">
                <div
                  className={`h-full ${item.progressColor} rounded-full transition-all duration-500`}
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            )}

            {item.compass && (
              <div className="flex items-center gap-1.5 mt-2.5 text-xs text-slate-300">
                <Compass
                  className="w-3.5 h-3.5 animate-spin-slow text-teal-400"
                  style={{ transform: `rotate(${current.windDirection}deg)` }}
                />
                <span className="truncate">{item.sub}</span>
              </div>
            )}

            {item.uvBadge !== undefined && (
              <div className="flex items-center mt-2.5">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${getUvColor(item.uvBadge)}`}>
                  {item.sub}
                </span>
              </div>
            )}

            {!item.progress && !item.compass && !item.uvBadge && (
              <div className="text-xs text-slate-400 mt-2.5 truncate font-sans">{item.sub}</div>
            )}
          </div>
        </div>
      ))}

      {/* Sun Schedule Block (Sunrise & Sunset) */}
      <div
        id="sun-schedule-card"
        className="col-span-2 bg-white/5 backdrop-blur-lg rounded-3xl p-5 border border-white/10 flex flex-col justify-between hover:bg-white/10 transition-colors"
      >
        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
          {lang === 'ar' ? 'دورة الشمس' : 'Solar Cycle'}
        </span>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
              <Sun className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">{t.sunrise}</span>
              <span className="text-sm md:text-base font-bold text-white">{sunriseTime}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Sunset className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">{t.sunset}</span>
              <span className="text-sm md:text-base font-bold text-white">{sunsetTime}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
