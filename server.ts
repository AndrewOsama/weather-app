import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily to prevent crash if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Helpers for fallback summaries in case Gemini is unavailable or fails
const getFallbackSummary = (temp: number, code: number, lang: 'en' | 'ar') => {
  const isEn = lang === 'en';
  if (temp > 35) {
    return {
      overview: isEn 
        ? "It is extremely hot outside. Please stay in air-conditioned environments if possible." 
        : "الطقس حار جداً في الخارج. يُنصح بالبقاء في أماكن مكيفة ومظللة قدر الإمكان.",
      clothing: isEn
        ? "Wear lightweight, light-colored, and loose-fitting clothing. Sunglasses and a wide-brimmed hat are highly recommended."
        : "ارتدِ ملابس قطنية خفيفة، فضفاضة، وذات ألوان فاتحة. النظارات الشمسية والقبعة ضروريان.",
      activities: isEn
        ? "Prefer indoor activities. Avoid strenuous physical exercise outdoors during the afternoon."
        : "يُفضل ممارسة الأنشطة الداخلية وتجنب التمارين البدنية الشاقة تحت أشعة الشمس المباشرة.",
      health: isEn
        ? "Drink plenty of water even if you don't feel thirsty. Apply SPF 30+ sunscreen and watch for heat exhaustion."
        : "اشرب كميات وفيرة من الماء لتجنب الجفاف، واستخدم واقي الشمس، وتجنب التعرض المباشر للحرارة."
    };
  } else if (temp < 15) {
    return {
      overview: isEn
        ? "The weather is cold. Keep yourself warm and comfortable."
        : "الطقس بارد نسيباً اليوم. احرص على تدفئة نفسك جيداً.",
      clothing: isEn
        ? "Wear warm layers, a jacket or sweater, and thick socks."
        : "ارتدِ ملابس شتوية دافئة، سترة أو معطف سميك مع جوارب مناسبة.",
      activities: isEn
        ? "Great for brisk walks in the sun or cozy indoor gatherings."
        : "مناسب للمشي السريع تحت أشعة الشمس أو التجمع في أماكن دافئة مغلقة.",
      health: isEn
        ? "Keep your skin hydrated. Sip warm herbal teas to maintain core body temperature."
        : "حافظ على ترطيب بشرتك من الجفاف، وتناول المشروبات الدافئة لتعزيز مناعتك."
    };
  } else {
    return {
      overview: isEn
        ? "The weather is highly pleasant and comfortable."
        : "الطقس معتدل وجميل جداً اليوم ويشجع على الحركة.",
      clothing: isEn
        ? "Comfortable casual wear, light layers in the evening just in case."
        : "ملابس مريحة وعادية، مع طبقة خفيفة إضافية للمساء.",
      activities: isEn
        ? "Highly recommended for outdoor walks, picnics, and sports."
        : "فرصة مثالية للنزهات الخارجية، المشي، وممارسة الرياضة في الهواء الطلق.",
      health: isEn
        ? "Stay hydrated, enjoy the clean air, and take a stroll outdoors."
        : "حافظ على ترطيبك المعتاد، واستمتع بنقاء الهواء والقيام بجولة سيراً على الأقدام."
    };
  }
};

// Autocomplete and Search Endpoint
app.get("/api/search", async (req, res) => {
  const query = req.query.q as string;
  const lang = (req.query.lang || "en") as string;

  if (!query || query.trim().length < 2) {
    return res.json([]);
  }

  try {
    const searchUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=${lang === "ar" ? "en" : lang}`;
    const response = await fetch(searchUrl);
    if (!response.ok) {
      throw new Error("Geocoding API responded with an error");
    }

    const data = (await response.json()) as any;
    const results = (data.results || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country,
      admin1: item.admin1 || item.admin2 || undefined,
    }));

    return res.json(results);
  } catch (error) {
    console.error("Error in /api/search:", error);
    return res.status(500).json({ error: "Failed to fetch city suggestions" });
  }
});

// Detailed Weather Endpoint
app.get("/api/weather", async (req, res) => {
  const lat = req.query.lat as string;
  const lon = req.query.lon as string;
  const lang = (req.query.lang || "en") as "en" | "ar";
  const cityName = req.query.name as string || "Current Location";

  if (!lat || !lon) {
    return res.status(400).json({ error: "Latitude and longitude are required" });
  }

  try {
    // 1. Fetch live metrics from Open-Meteo
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl&hourly=temperature_2m,weather_code,relative_humidity_2m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`;
    const response = await fetch(weatherUrl);
    if (!response.ok) {
      throw new Error(`Open-Meteo weather response failed: ${response.statusText}`);
    }

    const rawData = (await response.json()) as any;

    // 2. Format metrics
    const current = {
      time: rawData.current.time,
      temperature: rawData.current.temperature_2m,
      relativeHumidity: rawData.current.relative_humidity_2m,
      apparentTemperature: rawData.current.apparent_temperature,
      isDay: rawData.current.is_day === 1,
      weatherCode: rawData.current.weather_code,
      windSpeed: rawData.current.wind_speed_10m,
      windDirection: rawData.current.wind_direction_10m,
      pressure: rawData.current.pressure_msl,
    };

    // Slice hourly forecast for next 24 elements
    const hourly = [];
    const hourlyRaw = rawData.hourly;
    if (hourlyRaw) {
      for (let i = 0; i < 24; i++) {
        hourly.push({
          time: hourlyRaw.time[i],
          temperature: hourlyRaw.temperature_2m[i],
          weatherCode: hourlyRaw.weather_code[i],
          relativeHumidity: hourlyRaw.relative_humidity_2m[i],
          isDay: hourlyRaw.is_day ? (hourlyRaw.is_day[i] === 1) : true,
        });
      }
    }

    // Daily Forecast
    const daily = [];
    const dailyRaw = rawData.daily;
    if (dailyRaw) {
      const daysCount = dailyRaw.time.length;
      for (let i = 0; i < Math.min(daysCount, 7); i++) {
        daily.push({
          date: dailyRaw.time[i],
          weatherCode: dailyRaw.weather_code[i],
          tempMax: dailyRaw.temperature_2m_max[i],
          tempMin: dailyRaw.temperature_2m_min[i],
          sunrise: dailyRaw.sunrise[i],
          sunset: dailyRaw.sunset[i],
          uvIndexMax: dailyRaw.uv_index_max[i],
        });
      }
    }

    const weatherData: any = {
      latitude: rawData.latitude,
      longitude: rawData.longitude,
      timezone: rawData.timezone,
      elevation: rawData.elevation,
      current,
      hourly,
      daily,
    };

    // 3. AI Insights utilizing Gemini server-side API
    const ai = getAiClient();
    if (ai) {
      try {
        const isAr = lang === "ar";
        const prompt = `
          Analyze the following weather details for the city: "${cityName}".
          
          Current Metrics:
          - Temperature: ${current.temperature}°C (Feels like: ${current.apparentTemperature}°C)
          - Humidity: ${current.relativeHumidity}%
          - Wind speed: ${current.windSpeed} km/h
          - Weather code: ${current.weatherCode}
          - Time of Day: ${current.isDay ? "Daytime" : "Nighttime"}
          
          Please generate a creative, poetic, and highly personalized expert weather forecast and advisory.
          The output must be in the language: ${isAr ? "Arabic (العربية)" : "English"}.
          
          Provide advice across these four sections:
          1. overview: a warm, engaging weather description & poetic summary of the ambient feel.
          2. clothing: specific recommendations on what layers, fabrics, and accessories (e.g. hat, umbrella, sunglasses) are appropriate.
          3. activities: creative suggestions for both indoor or outdoor activities fitting this weather.
          4. health: health tips or safety precautions (such as hydration, skin care, UV protection, air quality safety).
        `;

        const geminiRes = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overview: { type: Type.STRING, description: "Poetic overview of weather" },
                clothing: { type: Type.STRING, description: "Clothing recommendation" },
                activities: { type: Type.STRING, description: "Activities recommendation" },
                health: { type: Type.STRING, description: "Health and wellness tip" },
              },
              required: ["overview", "clothing", "activities", "health"],
            },
          },
        });

        if (geminiRes.text) {
          weatherData.aiSummary = JSON.parse(geminiRes.text.trim());
        } else {
          throw new Error("No text returned from Gemini");
        }
      } catch (geminiError) {
        console.error("Gemini failed to generate summary, falling back:", geminiError);
        weatherData.aiSummary = getFallbackSummary(current.temperature, current.weatherCode, lang);
      }
    } else {
      // No API key or client available
      weatherData.aiSummary = getFallbackSummary(current.temperature, current.weatherCode, lang);
    }

    return res.json(weatherData);
  } catch (error) {
    console.error("Error in /api/weather:", error);
    return res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

// Setup Vite Dev Server / Serve Static Files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode serving static dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
