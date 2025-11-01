import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import Header from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { useLocation } from "wouter";
import SentimentChart from "@/components/dashboard/sentiment-chart";
import PerformanceMetrics from "@/components/dashboard/performance-metrics";
import type { Document } from "@shared/schema";

export default function Report() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();

  const { data: document } = useQuery<Document>({
    queryKey: ["/api/documents", id],
    enabled: !!id,
  });

  const { data: visualization } = useQuery({
    queryKey: ["/api/documents", id, "visualization"],
    enabled: !!id && document?.processingStatus === "completed",
  });

  if (!id || !document) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Document not found</h2>
        </div>
      </div>
    );
  }

  const handleDownloadPDF = () => {
    // In a real implementation, this would generate and download a PDF
    console.log("Generating PDF report for document:", document.id);
    // For now, show a placeholder
    alert("PDF generation would be implemented here using a library like jsPDF or puppeteer");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <Header 
        title="Analysis Report"
        subtitle={`Comprehensive report for: ${document.filename}`}
        documentId={id}
        actions={
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => setLocation(`/dashboard/${id}`)}
              data-testid="button-back-to-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <Button
              variant="outline"
              onClick={handlePrint}
              data-testid="button-print-report"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            <Button
              onClick={handleDownloadPDF}
              data-testid="button-download-pdf"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
        }
      />
      
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-8 print:max-w-none">
          {/* Executive Summary */}
          <Card>
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Executive Summary</h2>
              
              <div className="grid grid-cols-2 gap-8 mb-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Document Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Scheme Name:</span>
                      <span className="font-medium" data-testid="report-scheme-name">
                        {document.schemeName || "Processing..."}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Authority:</span>
                      <span className="font-medium">{document.authority || "Processing..."}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Document Type:</span>
                      <span className="font-medium">{document.documentType || "Processing..."}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Review Date:</span>
                      <span className="font-medium">{document.reviewDate || "Processing..."}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Pages:</span>
                      <span className="font-medium">{document.pageCount || 0}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Analysis Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Overall Sentiment:</span>
                      <span className="font-medium">{document.sentiment || "Processing..."}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Key Findings:</span>
                      <span className="font-medium">{document.keyFindings?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Recommendations:</span>
                      <span className="font-medium">{document.recommendations?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Text Chunks:</span>
                      <span className="font-medium">{document.chunkCount || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {document.chatSummary && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Overview</h3>
                  <p className="text-gray-700 leading-relaxed" data-testid="report-overview">
                    {document.chatSummary}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Analysis Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <SentimentChart document={document} visualization={visualization} />
            <div className="lg:col-span-1">
              <PerformanceMetrics visualization={visualization} />
            </div>
          </div>

          {/* Detailed Findings */}
          <Card>
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Findings</h2>
              <div className="space-y-4" data-testid="report-key-findings">
                {document.keyFindings?.map((finding, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium mt-0.5">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 leading-relaxed">{finding}</p>
                  </div>
                )) || (
                  <p className="text-gray-500 italic">Processing key findings...</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Recommendations</h2>
              <div className="space-y-4" data-testid="report-recommendations">
                {document.recommendations?.map((recommendation, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-secondary text-white rounded-full flex items-center justify-center text-sm font-medium mt-0.5">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 leading-relaxed">{recommendation}</p>
                  </div>
                )) || (
                  <p className="text-gray-500 italic">Processing recommendations...</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <Card className="print:hidden">
            <CardContent className="p-6 text-center bg-gray-50">
              <p className="text-gray-600 text-sm">
                Report generated by Scheme Review Assistant on {new Date().toLocaleDateString()}
              </p>
              <p className="text-gray-500 text-xs mt-2">
                This report was automatically generated using AI analysis. Please review all findings and recommendations carefully.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
