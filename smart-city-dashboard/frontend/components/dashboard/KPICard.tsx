"use client";

import { Card, Metric, Text } from "@tremor/react";
import { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend: string;
  trendPercent: string;
  status: "critical" | "warning" | "normal";
}

export default function KPICard({
  title,
  value,
  icon: Icon,
  status,
}: KPICardProps) {
  // Светлые стили для карточек
  const statusStyles = {
    critical: "border-red-500 bg-red-50",
    warning: "border-amber-500 bg-amber-50",
    normal: "border-slate-200 bg-white",
  };

  const iconColors = {
    critical: "text-red-600 bg-red-100",
    warning: "text-amber-600 bg-amber-100",
    normal: "text-blue-600 bg-blue-50",
  };

  return (
    <Card className={`p-4 border-l-4 shadow-sm ${statusStyles[status]}`}>
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-lg ${iconColors[status]}`}>
          <Icon size={24} />
        </div>
        <div>
          <Text className="text-slate-500 text-xs font-bold uppercase tracking-wider">
            {title}
          </Text>
          <Metric className="text-slate-900 text-2xl font-black">
            {value}
          </Metric>
        </div>
      </div>
    </Card>
  );
}
