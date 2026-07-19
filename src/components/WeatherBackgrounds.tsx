import { motion } from 'motion/react';

interface WeatherBackgroundsProps {
  bgType: 'clear' | 'cloudy' | 'rainy' | 'snowy' | 'thunder' | 'foggy';
  isDay: boolean;
}

export default function WeatherBackgrounds({ bgType, isDay }: WeatherBackgroundsProps) {
  // Determine standard background gradients - keeping all premium, dark, and sleek
  let bgGradient = '';
  switch (bgType) {
    case 'clear':
      bgGradient = 'from-[#1e293b] via-[#111827] to-[#0f172a]';
      break;
    case 'cloudy':
      bgGradient = 'from-[#1e293b] via-[#111827] to-[#0f172a]';
      break;
    case 'rainy':
      bgGradient = 'from-[#0f172a] via-[#0b0f19] to-[#020617]';
      break;
    case 'snowy':
      bgGradient = 'from-[#1e293b] via-[#111827] to-[#020617]';
      break;
    case 'thunder':
      bgGradient = 'from-[#110e2e] via-[#09071a] to-[#020208]';
      break;
    case 'foggy':
      bgGradient = 'from-[#1e293b] via-[#111827] to-[#0f172a]';
      break;
    default:
      bgGradient = 'from-[#1e293b] to-[#0f172a]';
  }

  return (
    <div id="weather-background" className={`fixed inset-0 -z-50 bg-gradient-to-br ${bgGradient} transition-colors duration-1000 overflow-hidden`}>
      {/* Dynamic ambient color glow spots */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {bgType === 'clear' && (
          <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-yellow-500/5 rounded-full blur-[120px] animate-pulse" />
        )}
        {bgType === 'rainy' && (
          <div className="absolute top-1/3 left-1/4 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[140px]" />
        )}
        {bgType === 'thunder' && (
          <div className="absolute top-1/4 right-1/3 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[130px]" />
        )}
        <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[100px]" />
      </div>

      {/* 1. Deep space night star twinkling (enabled at night or storm) */}
      {(!isDay || bgType === 'thunder') && (
        <div className="absolute inset-0">
          {[...Array(30)].map((_, i) => {
            const size = Math.random() * 1.5 + 1;
            const top = Math.random() * 100;
            const left = Math.random() * 100;
            const delay = Math.random() * 5;
            const duration = Math.random() * 4 + 3;

            return (
              <motion.div
                key={`star-${i}`}
                id={`star-particle-${i}`}
                className="absolute bg-white rounded-full opacity-40"
                style={{
                  width: size,
                  height: size,
                  top: `${top}%`,
                  left: `${left}%`,
                }}
                animate={{
                  opacity: [0.1, 0.7, 0.1],
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration,
                  repeat: Infinity,
                  delay,
                  ease: 'easeInOut',
                }}
              />
            );
          })}
        </div>
      )}

      {/* 2. Sunny Flare & golden particles */}
      {isDay && bgType === 'clear' && (
        <div className="absolute inset-0">
          {/* Glowing Sun Flare */}
          <motion.div
            id="sunny-sun-flare"
            className="absolute -top-24 -right-24 md:-top-40 md:-right-40 w-80 h-80 md:w-160 md:h-160 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 opacity-10 blur-3xl"
            animate={{
              scale: [1, 1.05, 1],
              opacity: [0.08, 0.15, 0.08],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          {/* Dust particles floating */}
          {[...Array(12)].map((_, i) => {
            const top = Math.random() * 100;
            const left = Math.random() * 100;
            const size = Math.random() * 3 + 2;
            const duration = Math.random() * 15 + 10;
            
            return (
              <motion.div
                key={`sunny-dust-${i}`}
                id={`sunny-particle-${i}`}
                className="absolute rounded-full bg-yellow-400/10 blur-[1px]"
                style={{
                  width: size,
                  height: size,
                  top: `${top}%`,
                  left: `${left}%`,
                }}
                animate={{
                  y: [-30, 30],
                  x: [-15, 15],
                  opacity: [0.05, 0.25, 0.05],
                }}
                transition={{
                  duration,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            );
          })}
        </div>
      )}

      {/* 3. Rainy animation */}
      {bgType === 'rainy' && (
        <div className="absolute inset-0">
          {[...Array(30)].map((_, i) => {
            const left = Math.random() * 100;
            const delay = Math.random() * 2;
            const duration = Math.random() * 0.8 + 0.6;
            const height = Math.random() * 20 + 15;

            return (
              <motion.div
                key={`rain-${i}`}
                id={`rain-drop-${i}`}
                className="absolute w-[1.5px] bg-gradient-to-b from-blue-300/40 to-blue-500/10 rounded-full"
                style={{
                  left: `${left}%`,
                  top: '-10%',
                  height: `${height}px`,
                }}
                animate={{
                  top: '110%',
                }}
                transition={{
                  duration,
                  repeat: Infinity,
                  delay,
                  ease: 'linear',
                }}
              />
            );
          })}
        </div>
      )}

      {/* 4. Snowy fall */}
      {bgType === 'snowy' && (
        <div className="absolute inset-0">
          {[...Array(30)].map((_, i) => {
            const left = Math.random() * 100;
            const delay = Math.random() * 3;
            const duration = Math.random() * 4 + 4;
            const size = Math.random() * 5 + 3;

            return (
              <motion.div
                key={`snow-${i}`}
                id={`snow-flake-${i}`}
                className="absolute rounded-full bg-white/70 blur-[0.5px]"
                style={{
                  left: `${left}%`,
                  top: '-10%',
                  width: `${size}px`,
                  height: `${size}px`,
                }}
                animate={{
                  top: '110%',
                  x: [0, Math.random() * 30 - 15, 0],
                }}
                transition={{
                  duration,
                  repeat: Infinity,
                  delay,
                  ease: 'linear',
                }}
              />
            );
          })}
        </div>
      )}

      {/* 5. Cloudy layered clouds drifting */}
      {bgType === 'cloudy' && (
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            id="cloud-drift-1"
            className="absolute top-[10%] -left-[40%] w-[120%] h-48 rounded-full bg-white/10 blur-2xl"
            animate={{ x: ['-20%', '20%'] }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            id="cloud-drift-2"
            className="absolute top-[35%] -right-[30%] w-[100%] h-64 rounded-full bg-sky-200/5 blur-3xl"
            animate={{ x: ['20%', '-20%'] }}
            transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      )}

      {/* 6. Thunder Storm flashing and hard rain */}
      {bgType === 'thunder' && (
        <div className="absolute inset-0">
          {/* Lightning flash */}
          <motion.div
            id="thunder-lightning-flash"
            className="absolute inset-0 bg-white/30"
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0, 0, 0.8, 0, 0, 0.5, 0, 0, 0, 0]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
          {/* Severe wind and fast rain drops */}
          {[...Array(40)].map((_, i) => {
            const left = Math.random() * 100;
            const delay = Math.random() * 1.5;
            const duration = Math.random() * 0.5 + 0.4;
            const height = Math.random() * 30 + 20;

            return (
              <motion.div
                key={`storm-rain-${i}`}
                id={`storm-rain-drop-${i}`}
                className="absolute w-[2px] bg-gradient-to-b from-indigo-200/50 to-blue-400/10 rounded-full"
                style={{
                  left: `${left}%`,
                  top: '-10%',
                  height: `${height}px`,
                  transform: 'rotate(15deg)', // slanted by wind
                }}
                animate={{
                  top: '110%',
                  x: [0, 50],
                }}
                transition={{
                  duration,
                  repeat: Infinity,
                  delay,
                  ease: 'linear',
                }}
              />
            );
          })}
        </div>
      )}

      {/* 7. Foggy low visibility roll */}
      {bgType === 'foggy' && (
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            id="fog-low-vis-overlay-1"
            className="absolute bottom-0 left-0 right-0 h-[60%] bg-white/10 blur-3xl"
            animate={{
              opacity: [0.3, 0.5, 0.3],
              y: [0, 20, 0],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </div>
      )}
    </div>
  );
}
