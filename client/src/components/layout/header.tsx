import { Button } from "@/components/ui/button";
import { Download, Plus } from "lucide-react";
import { useLocation } from "wouter";

interface HeaderProps {
  title: string;
  subtitle?: string;
  documentId?: string;
  actions?: React.ReactNode;
}

export default function Header({ title, subtitle, documentId, actions }: HeaderProps) {
  const [, setLocation] = useLocation();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900" data-testid="header-title">
            {title}
          </h2>
          {subtitle && (
            <p className="text-gray-600 mt-1" data-testid="header-subtitle">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-4">
          {actions || (
            <>
              <Button
                variant="secondary"
                onClick={() => setLocation("/upload")}
                data-testid="header-button-new-upload"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Upload
              </Button>
              {documentId && (
                <Button
                  onClick={() => setLocation(`/report/${documentId}`)}
                  data-testid="header-button-export-report"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
