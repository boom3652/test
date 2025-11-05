"use client";

import { useData } from "@/context/DataContext";
import { Area, Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "@/components/ui/chart";

const chartConfig = {
  oeufs: {
    label: "Œufs",
    color: "hsl(var(--primary))",
  },
  revenus: {
    label: "Revenus (K FCFA)",
    color: "hsl(var(--accent))",
  },
  couts: {
    label: "Coûts (K FCFA)",
    color: "hsl(var(--destructive))",
  },
} satisfies ChartConfig;

export default function PerformanceChart() {
  const { productions, sales, expenses } = useData();

  const last30Days = [...Array(30)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toISOString().split('T')[0];
  });

  const chartData = last30Days.map(date => {
    const dayProds = productions.filter(p => p.date === date);
    const eggs = dayProds.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
    const daySales = sales.filter(s => s.date === date);
    const revenue = daySales.reduce((sum, s) => sum + Number(s.amount || 0), 0);
    const dayExp = expenses.filter(e => e.date === date);
    const costs = dayExp.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    return {
      date: new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
      oeufs: eggs,
      revenus: revenue / 1000,
      couts: costs / 1000,
    };
  });

  return (
    <ChartContainer config={chartConfig} className="min-h-[350px] w-full">
      <ResponsiveContainer width="100%" height={350}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <defs>
            <linearGradient id="colorOeufs" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-oeufs)" stopOpacity={0.4}/>
              <stop offset="95%" stopColor="var(--color-oeufs)" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis yAxisId="left" stroke="hsl(var(--foreground))" orientation="left" />
          <YAxis yAxisId="right" stroke="hsl(var(--foreground))" orientation="right" />
          <Tooltip content={<ChartTooltipContent />} />
          <Legend />
          <Area yAxisId="left" type="monotone" dataKey="oeufs" stroke="var(--color-oeufs)" fillOpacity={1} fill="url(#colorOeufs)" name="Œufs" />
          <Line yAxisId="right" type="monotone" dataKey="revenus" stroke="var(--color-revenus)" strokeWidth={2} name="Revenus (K)" dot={false} />
          <Line yAxisId="right" type="monotone" dataKey="couts" stroke="var(--color-couts)" strokeWidth={2} name="Coûts (K)" dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
