"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import { useCityStore } from "../../lib/store";

// Словарь для перевода названий районов с английского на русский
const districtNamesRu: { [key: string]: string } = {
  Almaly: "Алмалинский",
  Bostandyq: "Бостандыкский",
  Auezov: "Ауэзовский",
  Medeu: "Медеуский",
  Turksib: "Турксибский",
  Zhetysu: "Жетысуский",
  Alatau: "Алатауский",
  Nauryzbai: "Наурызбайский",
};

export default function CityMap() {
  const almatyCenter: [number, number] = [43.238949, 76.909709];
  const { incidents, setDistricts, traffic } = useCityStore();
  const [geoData, setGeoData] = useState<any>(null);

  useEffect(() => {
    fetch(
      "https://raw.githubusercontent.com/akilbekov/almaty.geo.json/master/almaty-districts.geo.json",
    )
      .then((res) => res.json())
      .then((data) => {
        setGeoData(data);
        const names = data.features.map((f: any) => f.properties.name);
        setDistricts(Array.from(new Set(names)) as string[]);
      });
  }, [setDistricts]);

  const getStyle = (feature: any) => {
    const name = feature.properties.name;
    const districtIncidents = incidents.filter((inc) => inc.district === name);

    let color = "#3b82f6"; // Базовый синий
    if (districtIncidents.some((inc) => inc.severity === "critical"))
      color = "#ef4444"; // Красный для ДТП/Критического
    else if (districtIncidents.some((inc) => inc.severity === "warning"))
      color = "#f59e0b"; // Оранжевый для ремонта

    return {
      fillColor: color,
      weight: 2,
      opacity: 0.6,
      color: "#ffffff",
      fillOpacity: 0.5,
    };
  };

  const onEachFeature = (feature: any, layer: any) => {
    const rawName = feature.properties.name; // Техническое имя (напр. Alatau)
    const nameRu = districtNamesRu[rawName] || rawName; // Красивое имя (Алатауский)

    const districtIncidents = incidents.filter(
      (inc) => inc.district === rawName,
    );
    const score = traffic[rawName] || Math.floor(Math.random() * 3) + 2;

    let popupHtml = `
      <div style="min-width: 200px; font-family: sans-serif;">
        <h3 style="font-size: 13px; font-weight: 800; border-bottom: 2px solid #3b82f6; padding-bottom: 6px; margin-bottom: 8px; color: #0f172a; text-transform: uppercase;">
          📍 ${nameRu} район
        </h3>
        <p style="margin: 0 0 8px 0; font-size: 12px; color: #475569;">
          Уровень пробок: <b style="color: ${score > 6 ? "#ef4444" : "#f59e0b"}; font-size: 14px;">${score} / 10</b>
        </p>
    `;

    if (districtIncidents.length === 0) {
      popupHtml += `<p style="color: #10b981; margin: 0; font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 4px;">✅ Ситуация стабильна</p>`;
    } else {
      popupHtml += `<p style="font-size: 11px; font-weight: 700; color: #1e293b; margin-bottom: 4px;">АКТИВНЫЕ СОБЫТИЯ:</p>`;
      districtIncidents.forEach((inc) => {
        const c = inc.severity === "critical" ? "#ef4444" : "#f59e0b";
        popupHtml += `
          <div style="background: #f8fafc; padding: 8px; border-left: 4px solid ${c}; margin-bottom: 6px; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
            <b style="color: ${c}; font-size: 11px; display: block; margin-bottom: 2px;">${inc.description}</b>
            <span style="color: #64748b; font-size: 10px; font-weight: 500;">📍 ${inc.street}</span>
          </div>`;
      });
    }
    popupHtml += `</div>`;

    layer.bindTooltip(popupHtml, {
      sticky: true,
      className: "custom-map-tooltip",
      permanent: false,
    });

    layer.on({
      mouseover: (e: any) => {
        e.target.setStyle({ fillOpacity: 0.7, weight: 3, color: "#3b82f6" });
        e.target.bringToFront();
      },
      mouseout: (e: any) => {
        e.target.setStyle({ fillOpacity: 0.5, weight: 2, color: "#ffffff" });
      },
    });
  };

  return (
    <div className="h-[600px] w-full rounded-2xl overflow-hidden border border-slate-200 mt-6 relative shadow-lg">
      <MapContainer
        center={almatyCenter}
        zoom={11}
        style={{ height: "100%", background: "#f1f5f9" }}
        zoomControl={true}
        dragging={true}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution="&copy; OpenStreetMap &copy; CARTO"
        />

        {geoData && (
          <GeoJSON
            data={geoData}
            style={getStyle}
            onEachFeature={onEachFeature}
            key={JSON.stringify(incidents)}
          />
        )}
      </MapContainer>
    </div>
  );
}
