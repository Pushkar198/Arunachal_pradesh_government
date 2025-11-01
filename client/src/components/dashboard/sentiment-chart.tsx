import { Card, CardContent } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";
import type { Document, VisualizationHints } from "@shared/schema";

interface SentimentChartProps {
  document: Document;
  visualization?: VisualizationHints;
}

export default function SentimentChart({ document, visualization }: SentimentChartProps) {
  // Default data if no visualization hints are available
  const defaultData = [
    { name: "Positive", value: 40, color: "#4CAF50" },
    { name: "Neutral", value: 20, color: "#FF9800" },
    { name: "Negative", value: 20, color: "#F44336" },
    { name: "Mixed", value: 20, color: "#9E9E9E" },
  ];

  const data = visualization?.sentiment_distribution 
    ? [
        { name: "Positive", value: visualization.sentiment_distribution.positive, color: "#4CAF50" },
        { name: "Neutral", value: visualization.sentiment_distribution.neutral, color: "#FF9800" },
        { name: "Negative", value: visualization.sentiment_distribution.negative, color: "#F44336" },
        { name: "Mixed", value: visualization.sentiment_distribution.mixed, color: "#9E9E9E" },
      ].filter(item => item.value > 0)
    : defaultData;

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sentiment Analysis</h3>
        <div className="h-64" data-testid="sentiment-chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value, entry: any) => (
                  <span style={{ color: entry.color, fontSize: '12px' }}>
                    {value}: {entry.payload.value}%
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
