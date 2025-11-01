import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, MessageCircle, Download, Eye, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Document } from "@shared/schema";

export default function History() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const response = await apiRequest("DELETE", `/api/documents/${documentId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Document deleted",
        description: "The document has been successfully removed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Delete failed",
        description: error instanceof Error ? error.message : "Failed to delete document",
        variant: "destructive",
      });
    },
  });

  const handleDelete = (document: Document) => {
    if (window.confirm(`Are you sure you want to delete "${document.filename}"? This action cannot be undone.`)) {
      deleteMutation.mutate(document.id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="default" className="bg-secondary text-white">Completed</Badge>;
      case "processing":
        return <Badge variant="secondary">Processing</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const getSentimentBadge = (sentiment: string | null) => {
    if (!sentiment) return null;
    
    const colors = {
      Positive: "bg-green-100 text-green-800",
      Negative: "bg-red-100 text-red-800",
      Neutral: "bg-gray-100 text-gray-800",
      Mixed: "bg-yellow-100 text-yellow-800",
    };

    return (
      <Badge variant="secondary" className={colors[sentiment as keyof typeof colors] || "bg-gray-100 text-gray-800"}>
        {sentiment}
      </Badge>
    );
  };

  return (
    <>
      <Header title="Document History" subtitle="View and manage your uploaded documents" />
      
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading documents...</p>
              </div>
            </div>
          ) : documents.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No documents uploaded</h3>
                <p className="text-gray-600 mb-6">
                  Upload your first scheme review document to get started with AI analysis.
                </p>
                <Button onClick={() => setLocation("/upload")} data-testid="button-upload-first">
                  Upload Document
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  {documents.length} Document{documents.length !== 1 ? "s" : ""}
                </h2>
                <Button onClick={() => setLocation("/upload")} data-testid="button-upload-new-history">
                  Upload New Document
                </Button>
              </div>

              <div className="grid gap-6">
                {documents.map((document) => (
                  <Card key={document.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-3 mb-2">
                            <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                            <h3 
                              className="font-semibold text-gray-900 truncate" 
                              data-testid={`text-document-name-${document.id}`}
                            >
                              {document.filename}
                            </h3>
                            {getStatusBadge(document.processingStatus)}
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                            <div>
                              <p className="text-gray-600">Scheme</p>
                              <p className="font-medium text-gray-900 truncate" data-testid={`text-scheme-${document.id}`}>
                                {document.schemeName || "Processing..."}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Authority</p>
                              <p className="font-medium text-gray-900 truncate">
                                {document.authority || "Processing..."}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Pages</p>
                              <p className="font-medium text-gray-900">
                                {document.pageCount || 0}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Uploaded</p>
                              <p className="font-medium text-gray-900">
                                {document.processedAt 
                                  ? formatDistanceToNow(new Date(document.processedAt), { addSuffix: true })
                                  : "Unknown"
                                }
                              </p>
                            </div>
                          </div>

                          {document.sentiment && (
                            <div className="flex items-center space-x-2 mb-3">
                              <span className="text-sm text-gray-600">Sentiment:</span>
                              {getSentimentBadge(document.sentiment)}
                            </div>
                          )}

                          {document.chatSummary && (
                            <p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
                              {document.chatSummary}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col space-y-2 ml-4 flex-shrink-0">
                          <Button
                            size="sm"
                            onClick={() => setLocation(`/dashboard/${document.id}`)}
                            data-testid={`button-view-dashboard-${document.id}`}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                          
                          {document.processingStatus === "completed" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setLocation(`/chat/${document.id}`)}
                                data-testid={`button-chat-${document.id}`}
                              >
                                <MessageCircle className="w-4 h-4 mr-2" />
                                Chat
                              </Button>
                              
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setLocation(`/report/${document.id}`)}
                                data-testid={`button-report-${document.id}`}
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Report
                              </Button>
                            </>
                          )}
                          
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(document)}
                            disabled={deleteMutation.isPending}
                            data-testid={`button-delete-${document.id}`}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            {deleteMutation.isPending ? "Deleting..." : "Delete"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
