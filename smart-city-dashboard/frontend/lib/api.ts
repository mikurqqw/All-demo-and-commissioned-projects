const IQAIR_KEY = "395f6f6e-3d5f-45f8-87e9-c99dc39af2e9";
const TOMTOM_KEY = "3AKQKUIFVG7gFgw84bz2MMv9CHGsKgzL";

// Координаты центра Алматы
const LAT = 43.2389;
const LON = 76.8897;

export const fetchCityData = async () => {
  let results = {
    temp: 18,
    aqi: 45,
    trafficScore: "3.0",
  };

  // 1. ПОГОДА (Через наш бэкенд на 127.0.0.1)
  try {
    const res = await fetch("http://127.0.0.1:8000/api/weather");
    if (res.ok) {
      const data = await res.json();
      results.temp = Math.round(data.temp);
    }
  } catch (e) {
    console.error("Погода через бэкенд недоступна:", e);
  }

  // 2. ВОЗДУХ (IQAir)
  try {
    const res = await fetch(
      `https://api.iqair.com/v2/nearest_city?lat=${LAT}&lon=${LON}&key=${IQAIR_KEY}`,
    );
    const data = await res.json();
    if (data.status === "success") {
      results.aqi = data.data.current.pollution.aqius;
    }
  } catch (e) {
    console.error("Ошибка API воздуха:", e);
  }

  // 3. ТРАФИК (TomTom)
  try {
    const res = await fetch(
      `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?key=${TOMTOM_KEY}&point=${LAT},${LON}`,
    );
    if (res.ok) {
      const data = await res.json();
      const freeFlow = data.flowSegmentData.freeFlowSpeed;
      const current = data.flowSegmentData.currentSpeed;
      let score = ((freeFlow - current) / freeFlow) * 10;
      results.trafficScore = Math.max(0, Math.min(10, score)).toFixed(1);
    }
  } catch (e) {
    console.error("Ошибка API трафика:", e);
  }

  return results;
};
