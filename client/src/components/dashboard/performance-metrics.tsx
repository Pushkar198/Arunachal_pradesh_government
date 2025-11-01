import { Card, CardContent } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { VisualizationHints } from "@shared/schema";

interface PerformanceMetricsProps {
  visualization?: VisualizationHints;
}

export default function PerformanceMetrics({ visualization }: PerformanceMetricsProps) {
  // Default data if no visualization hints are available
  const defaultData = [
    { name: "Employment Generation", value: 82, unit: "M", color: "#1565C0" },
    { name: "Fund Utilization", value: 94, unit: "%", color: "#4CAF50" },
    { name: "Digital Coverage", value: 78, unit: "%", color: "#FF9800" },
    { name: "Infrastructure Projects", value: 15, unit: "K+", color: "#9C27B0" },
    { name: "Women Participation", value: 57, unit: "%", color: "#E91E63" },
    { name: "Beneficiary Satisfaction", value: 87, unit: "%", color: "#3F51B5" },
  ];

  const data = visualization?.performance_metrics || defaultData;

  const formatLabel = (value: number, unit: string) => {
    if (unit === "M") return `${value / 10}M`;
    if (unit === "K+") return `${value}K+`;
    return `${value}${unit}`;
  };

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
        <div className="h-80" data-testid="performance-metrics-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={100}
                fontSize={12}
              />
              <YAxis fontSize={12} />
              <Tooltip 
                formatter={(value: number, name, props: any) => [
                  formatLabel(value, props.payload.unit || ""),
                  name
                ]}
                labelStyle={{ color: '#374151' }}
              />
              <Bar 
                dataKey="value" 
                radius={[4, 4, 0, 0]}
                fill={(entry: any) => entry.color || "#1565C0"}
              >
                {data.map((entry, index) => (
                  <Bar key={index} fill={entry.color || "#1565C0"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
