"use client";

import { useState, useEffect } from "react";
import { Card } from "@tremor/react";
import { useCityStore, Severity } from "../../lib/store";
import { Trash2 } from "lucide-react"; // Иконка корзины

export default function AdminPanel() {
  // Достаем функцию removeIncident и список incidents
  const { addIncident, removeIncident, incidents, districts } = useCityStore();

  const [form, setForm] = useState({
    district: "",
    street: "",
    description: "",
    severity: "critical" as Severity,
  });

  useEffect(() => {
    if (districts.length > 0 && !form.district) {
      setForm((prev) => ({ ...prev, district: districts[0] }));
    }
  }, [districts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.district || !form.street || !form.description) return;
    addIncident(form);
    setForm({ ...form, street: "", description: "" });
  };

  return (
    <Card className="mt-6 p-5 bg-white border-slate-200 shadow-sm rounded-xl">
      <h2 className="text-lg font-bold text-slate-800 mb-4">
        ⚙️ Админ-панель: Управление картой
      </h2>

      {/* Форма добавления */}
      <form
        onSubmit={handleSubmit}
        className="flex gap-4 flex-wrap items-end mb-6"
      >
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-500">Район</label>
          <select
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            className="bg-slate-50 border border-slate-300 rounded-md p-2.5 text-slate-900 text-sm w-48 outline-none focus:border-blue-500"
          >
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-500">Улица</label>
          <input
            value={form.street}
            onChange={(e) => setForm({ ...form, street: e.target.value })}
            className="bg-slate-50 border border-slate-300 rounded-md p-2.5 text-slate-900 text-sm w-48 outline-none focus:border-blue-500"
            placeholder="Напр. Абая - Гагарина"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-500">
            Что случилось?
          </label>
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="bg-slate-50 border border-slate-300 rounded-md p-2.5 text-slate-900 text-sm w-48 outline-none focus:border-blue-500"
            placeholder="ДТП / Ремонт"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-500">
            Критичность
          </label>
          <select
            value={form.severity}
            onChange={(e) =>
              setForm({ ...form, severity: e.target.value as Severity })
            }
            className="bg-slate-50 border border-slate-300 rounded-md p-2.5 text-slate-900 text-sm w-48 outline-none focus:border-blue-500"
          >
            <option value="critical">🔴 Красный (Крупная)</option>
            <option value="warning">🟡 Желтый (Локальная)</option>
          </select>
        </div>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-md font-semibold transition-colors shadow-sm"
        >
          Добавить
        </button>
      </form>

      {/* Список активных проблем с кнопкой удаления */}
      {incidents.length > 0 && (
        <div className="pt-4 border-t border-slate-200">
          <h3 className="text-sm font-bold text-slate-700 mb-3">
            Активные инциденты:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {incidents.map((inc) => (
              <div
                key={inc.id}
                className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-200 shadow-sm"
              >
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase">
                    {inc.district}
                  </span>
                  <p className="text-sm font-bold text-slate-800">
                    {inc.description}
                  </p>
                  <p className="text-xs text-slate-500">{inc.street}</p>
                </div>
                <button
                  onClick={() => removeIncident(inc.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-md transition-colors"
                  title="Удалить проблему"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
