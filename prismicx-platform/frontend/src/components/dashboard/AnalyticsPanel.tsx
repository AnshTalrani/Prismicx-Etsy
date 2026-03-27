import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface BarData {
  label: string;
  value: number;
  color?: string;
}

interface ChartConfig {
  id: string;
  title: string;
  type: "bar" | "line" | "progress" | "donut";
  data: BarData[];
}

interface AnalyticsPanelProps {
  charts: ChartConfig[];
  /** Time range options */
  timeRanges?: { label: string; value: string }[];
  /** Selected time range */
  selectedRange?: string;
  /** Time range change handler */
  onRangeChange?: (range: string) => void;
  /** Max charts to display (enforces 3-5 rule) */
  maxCharts?: number;
  className?: string;
}

/**
 * AnalyticsPanel - Layer 4 of Dashboard
 * Rules: 3-5 charts max, context-sensitive, mandatory time-range selector
 */
export function AnalyticsPanel({
  charts,
  timeRanges = [
    { label: "7 days", value: "7d" },
    { label: "30 days", value: "30d" },
    { label: "90 days", value: "90d" },
    { label: "1 year", value: "1y" },
  ],
  selectedRange = "30d",
  onRangeChange,
  maxCharts = 5,
  className,
}: AnalyticsPanelProps) {
  const [range, setRange] = useState(selectedRange);

  // Enforce 3-5 chart rule
  const displayCharts = charts.slice(0, Math.min(maxCharts, 5));

  const handleRangeChange = (value: string) => {
    setRange(value);
    onRangeChange?.(value);
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Time Range Selector (mandatory) */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg font-display">Analytics</h3>
        <Select value={range} onValueChange={handleRangeChange}>
          <SelectTrigger className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {timeRanges.map((tr) => (
              <SelectItem key={tr.value} value={tr.value}>
                {tr.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Charts */}
      {displayCharts.map((chart, index) => (
        <motion.div
          key={chart.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="border-0 prismicx-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{chart.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {chart.type === "bar" && <MiniBarChart data={chart.data} />}
              {chart.type === "progress" && <ProgressBars data={chart.data} />}
              {chart.type === "donut" && <MiniDonut data={chart.data} />}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

// Mini Bar Chart component
function MiniBarChart({ data }: { data: BarData[] }) {
  const max = Math.max(...data.map((d) => d.value));

  return (
    <div className="flex items-end gap-1.5 h-24">
      {data.map((item, i) => {
        const height = (item.value / max) * 100;
        return (
          <div key={item.label} className="flex-1 flex flex-col items-center gap-1">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              className="w-full rounded-t bg-gradient-to-t from-primary to-prismicx-accent"
            />
            <span className="text-[10px] text-muted-foreground truncate w-full text-center">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// Progress Bars component
function ProgressBars({ data }: { data: BarData[] }) {
  const max = Math.max(...data.map((d) => d.value));

  return (
    <div className="space-y-3">
      {data.slice(0, 4).map((item, i) => (
        <div key={item.label} className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">{item.label}</span>
            <span className="font-medium">{item.value}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item.value / max) * 100}%` }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="h-full bg-gradient-to-r from-primary to-prismicx-accent rounded-full"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// Mini Donut Chart component
function MiniDonut({ data }: { data: BarData[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const colors = [
    "hsl(var(--primary))",
    "hsl(var(--prismicx-accent))",
    "hsl(var(--muted))",
    "hsl(var(--accent))",
  ];

  // Calculate conic gradient
  let accumulated = 0;
  const gradientStops = data.map((item, i) => {
    const start = accumulated;
    accumulated += (item.value / total) * 100;
    return `${colors[i % colors.length]} ${start}% ${accumulated}%`;
  });

  return (
    <div className="flex items-center gap-4">
      <div
        className="w-20 h-20 rounded-full relative"
        style={{
          background: `conic-gradient(${gradientStops.join(", ")})`,
        }}
      >
        <div className="absolute inset-3 rounded-full bg-card" />
      </div>
      <div className="space-y-1">
        {data.slice(0, 4).map((item, i) => (
          <div key={item.label} className="flex items-center gap-2 text-xs">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: colors[i % colors.length] }}
            />
            <span className="text-muted-foreground">{item.label}</span>
            <span className="font-medium">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
