"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  color: 'emerald' | 'blue' | 'amber' | 'purple';
}

const colorClasses = {
  emerald: 'from-emerald-500 to-teal-600',
  blue: 'from-blue-500 to-indigo-600',
  amber: 'from-amber-500 to-orange-600',
  purple: 'from-purple-500 to-pink-600',
};

export default function KpiCard({ title, value, subtitle, icon: Icon, color }: KpiCardProps) {
  return (
    <Card className={cn("bg-gradient-to-br text-white shadow-lg border-0", colorClasses[color])}>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
                <Icon size={24} />
            </div>
            <div className="text-right text-sm font-medium opacity-90">{subtitle}</div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold mb-1">{value}</div>
        <p className="text-sm opacity-90">{title}</p>
      </CardContent>
    </Card>
  );
}
