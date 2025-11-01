import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload as UploadIcon, File, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  className?: string;
}

export default function FileUpload({ onFileSelect, className }: FileUploadProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setError(null);
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors.some((e: any) => e.code === 'file-too-large')) {
        setError("File is too large. Maximum size is 50MB.");
      } else if (rejection.errors.some((e: any) => e.code === 'file-invalid-type')) {
        setError("Invalid file type. Please upload PDF, DOC, or image files.");
      } else {
        setError("File upload failed. Please try again.");
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'text/plain': ['.txt'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: false,
  });

  return (
    <div className={cn("w-full", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
          isDragActive
            ? "border-primary bg-blue-50"
            : "border-gray-300 hover:border-primary",
          error && "border-red-300 bg-red-50"
        )}
        data-testid="dropzone-area"
      >
        <input {...getInputProps()} data-testid="file-input" />
        
        <div className="flex flex-col items-center space-y-4">
          {error ? (
            <AlertCircle className="w-12 h-12 text-red-400" />
          ) : (
            <UploadIcon className="w-12 h-12 text-gray-400" />
          )}
          
          <div>
            {error ? (
              <p className="text-red-600 font-medium">{error}</p>
            ) : isDragActive ? (
              <p className="text-primary font-medium">Drop the file here...</p>
            ) : (
              <>
                <p className="text-gray-600">
                  Drag and drop your file here, or{" "}
                  <span className="text-primary font-medium">browse</span>
                </p>
                <p className="text-sm text-gray-500 mt-2">Max file size: 50MB</p>
              </>
            )}
          </div>
          
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <File className="w-4 h-4" />
            <span>Supports: PDF, DOC, DOCX, PNG, JPG, TXT</span>
          </div>
        </div>
      </div>
    </div>
  );
}
