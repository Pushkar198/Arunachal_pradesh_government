import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useEffect } from "react";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import SummaryCards from "@/components/dashboard/summary-cards";
import SentimentChart from "@/components/dashboard/sentiment-chart";
import PerformanceMetrics from "@/components/dashboard/performance-metrics";
import StructuredDataTable from "@/components/dashboard/structured-data-table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, FileText, Upload as UploadIcon } from "lucide-react";
import type { Document, VisualizationHints } from "@shared/schema";

export default function Dashboard() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();

  // Get the latest document if no ID is provided
  const { data: documents } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
    enabled: !id,
  });

  const latestDocument = documents?.[0];
  const documentId = id || latestDocument?.id;

  // Redirect to latest document if none specified
  useEffect(() => {
    if (!id && latestDocument) {
      setLocation(`/dashboard/${latestDocument.id}`);
    }
  }, [id, latestDocument, setLocation]);

  const { data: document, isLoading } = useQuery<Document>({
    queryKey: ["/api/documents", documentId],
    enabled: !!documentId,
  });

  const { data: visualization } = useQuery<VisualizationHints>({
    queryKey: ["/api/documents", documentId, "visualization"],
    enabled: !!documentId && document?.processingStatus === "completed",
  });

  if (!documentId || isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Documents Found</h2>
          <p className="text-gray-600 mb-4">Upload a document to get started</p>
          <Button onClick={() => setLocation("/upload")} data-testid="button-upload-start">
            <UploadIcon className="w-4 h-4 mr-2" />
            Upload Document
          </Button>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Document not found</h2>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header 
        title="Document Analysis Dashboard"
        subtitle={`Analyzing: ${document.filename}`}
        documentId={documentId}
      />
      
      <main className="flex-1 overflow-y-auto p-6">
        <SummaryCards document={document} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Document Overview */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Document Overview</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Scheme Name</p>
                  <p className="text-gray-900 mt-1" data-testid="text-scheme-name">
                    {document.schemeName || "Processing..."}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Authority</p>
                  <p className="text-gray-900 mt-1" data-testid="text-authority">
                    {document.authority || "Processing..."}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Document Type</p>
                  <p className="text-gray-900 mt-1" data-testid="text-document-type">
                    {document.documentType || "Processing..."}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Review Date</p>
                  <p className="text-gray-900 mt-1" data-testid="text-review-date">
                    {document.reviewDate || "Processing..."}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Summary</p>
                <p className="text-gray-900 mt-1 leading-relaxed" data-testid="text-chat-summary">
                  {document.chatSummary || "Processing document summary..."}
                </p>
              </div>
            </div>
          </div>

          <SentimentChart document={document} visualization={visualization} />
        </div>

        {/* Key Findings and Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Findings</h3>
              <div className="space-y-3" data-testid="list-key-findings">
                {document.keyFindings?.map((finding, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <p className="text-gray-700 leading-relaxed">{finding}</p>
                  </div>
                )) || (
                  <p className="text-gray-500 italic">Processing key findings...</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommendations</h3>
              <div className="space-y-3" data-testid="list-recommendations">
                {document.recommendations?.map((recommendation, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-secondary rounded-full mt-2"></div>
                    <p className="text-gray-700 leading-relaxed">{recommendation}</p>
                  </div>
                )) || (
                  <p className="text-gray-500 italic">Processing recommendations...</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <PerformanceMetrics visualization={visualization} />

        {/* Structured Data Table */}
        <div className="mb-8">
          <StructuredDataTable data={document.structuredData || []} />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="bg-blue-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="text-primary text-2xl w-8 h-8" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Ask Questions</h4>
              <p className="text-gray-600 mb-4">Chat with the document using natural language queries to get instant insights.</p>
              <Button 
                onClick={() => setLocation(`/chat/${documentId}`)}
                className="w-full"
                data-testid="button-start-chat"
              >
                Start Chat
              </Button>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="bg-green-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="text-secondary text-2xl w-8 h-8" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Generate Report</h4>
              <p className="text-gray-600 mb-4">Create a comprehensive PDF report with all analysis and recommendations.</p>
              <Button 
                onClick={() => setLocation(`/report/${documentId}`)}
                variant="secondary"
                className="w-full"
                data-testid="button-generate-report"
              >
                Create Report
              </Button>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="bg-orange-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
                <UploadIcon className="text-warning text-2xl w-8 h-8" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Upload New Document</h4>
              <p className="text-gray-600 mb-4">Process another scheme review document for comparative analysis.</p>
              <Button 
                onClick={() => setLocation("/upload")}
                variant="outline"
                className="w-full"
                data-testid="button-upload-new"
              >
                Upload Document
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
