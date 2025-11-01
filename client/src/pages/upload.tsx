import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import FileUpload from "@/components/upload/file-upload";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, AlertCircle, Upload as UploadIcon, FileText } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Document } from "@shared/schema";

type UploadStatus = "idle" | "uploading" | "processing" | "completed" | "error";

export default function Upload() {
  const [, setLocation] = useLocation();
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [uploadedDocument, setUploadedDocument] = useState<Document | null>(null);
  const [error, setError] = useState<string | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      setUploadStatus("uploading");
      setProgress(20);
      
      const response = await apiRequest("POST", "/api/documents/upload", formData);
      const result = await response.json();
      
      setProgress(100);
      setUploadedDocument(result.document);
      setUploadStatus("processing");
      
      return result.document;
    },
    onSuccess: (document) => {
      // Poll for processing completion
      const checkStatus = () => {
        fetch(`/api/documents/${document.id}`)
          .then(res => res.json())
          .then(doc => {
            if (doc.processingStatus === "completed") {
              setUploadStatus("completed");
              setTimeout(() => {
                setLocation(`/dashboard/${document.id}`);
              }, 2000);
            } else if (doc.processingStatus === "failed") {
              setUploadStatus("error");
              setError("Document processing failed");
            } else {
              // Still processing, check again
              setTimeout(checkStatus, 2000);
            }
          })
          .catch(err => {
            setUploadStatus("error");
            setError("Failed to check processing status");
          });
      };
      
      setTimeout(checkStatus, 2000);
    },
    onError: (error) => {
      setUploadStatus("error");
      setError(error instanceof Error ? error.message : "Upload failed");
    },
  });

  const handleFileUpload = (file: File) => {
    setError(null);
    uploadMutation.mutate(file);
  };

  const getStatusIcon = () => {
    switch (uploadStatus) {
      case "uploading":
        return <UploadIcon className="w-6 h-6 text-primary animate-pulse" />;
      case "processing":
        return <FileText className="w-6 h-6 text-warning animate-pulse" />;
      case "completed":
        return <CheckCircle className="w-6 h-6 text-secondary" />;
      case "error":
        return <AlertCircle className="w-6 h-6 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusMessage = () => {
    switch (uploadStatus) {
      case "uploading":
        return "Uploading document...";
      case "processing":
        return "Processing document with AI...";
      case "completed":
        return "Processing completed! Redirecting to dashboard...";
      case "error":
        return error || "An error occurred";
      default:
        return "";
    }
  };

  return (
    <>
      <Header title="Upload Document" subtitle="Upload PDF, DOC, or image files for AI analysis" />
      
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto">
          {uploadStatus === "idle" && (
            <Card>
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="bg-blue-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <UploadIcon className="text-primary text-2xl w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Document</h2>
                  <p className="text-gray-600">Support for PDF, DOC, and image files</p>
                </div>
                
                <FileUpload onFileSelect={handleFileUpload} data-testid="file-upload-component" />
                
                <div className="mt-6 text-sm text-gray-500 text-center">
                  <p>Supported formats: PDF, DOC, DOCX, PNG, JPG, JPEG</p>
                  <p>Maximum file size: 50MB</p>
                </div>
              </CardContent>
            </Card>
          )}

          {uploadStatus !== "idle" && (
            <Card>
              <CardContent className="p-8">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-4">
                    {getStatusIcon()}
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 mb-2" data-testid="text-upload-status">
                    {getStatusMessage()}
                  </h3>
                  
                  {uploadedDocument && (
                    <p className="text-gray-600 mb-6">
                      Processing: {uploadedDocument.filename}
                    </p>
                  )}
                  
                  {uploadStatus === "uploading" && (
                    <div className="max-w-md mx-auto mb-6">
                      <Progress value={progress} className="h-2" data-testid="progress-upload" />
                      <p className="text-sm text-gray-500 mt-2">{progress}% complete</p>
                    </div>
                  )}
                  
                  {uploadStatus === "processing" && (
                    <div className="max-w-md mx-auto mb-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span>Extracting text</span>
                          <CheckCircle className="w-4 h-4 text-secondary" />
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Creating embeddings</span>
                          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-400">
                          <span>Analyzing content</span>
                          <div className="w-4 h-4"></div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {uploadStatus === "error" && (
                    <div className="mt-4">
                      <button
                        onClick={() => {
                          setUploadStatus("idle");
                          setError(null);
                          setProgress(0);
                        }}
                        className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                        data-testid="button-try-again"
                      >
                        Try Again
                      </button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </>
  );
}
