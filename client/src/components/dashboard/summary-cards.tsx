import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, FileText, Lightbulb, PieChart } from "lucide-react";
import type { Document } from "@shared/schema";

interface SummaryCardsProps {
  document: Document;
}

export default function SummaryCards({ document }: SummaryCardsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-secondary";
      case "processing":
        return "text-warning";
      case "failed":
        return "text-destructive";
      default:
        return "text-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Processed";
      case "processing":
        return "Processing";
      case "failed":
        return "Failed";
      default:
        return "Pending";
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Document Status</p>
              <p className={`text-2xl font-bold mt-1 ${getStatusColor(document.processingStatus)}`} data-testid="card-status">
                {getStatusText(document.processingStatus)}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="text-secondary text-xl w-6 h-6" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Pages</p>
              <p className="text-2xl font-bold text-gray-900 mt-1" data-testid="card-pages">
                {document.pageCount || 0}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <FileText className="text-primary text-xl w-6 h-6" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Key Findings</p>
              <p className="text-2xl font-bold text-gray-900 mt-1" data-testid="card-findings">
                {document.keyFindings?.length || 0}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Lightbulb className="text-warning text-xl w-6 h-6" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Sentiment</p>
              <p className="text-2xl font-bold text-primary mt-1" data-testid="card-sentiment">
                {document.sentiment || "Processing"}
              </p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <PieChart className="text-purple-600 text-xl w-6 h-6" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
