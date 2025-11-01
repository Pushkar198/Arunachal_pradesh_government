import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Upload as UploadIcon,
  MessageCircle,
  FileText,
  History,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Document } from "@shared/schema";

type NavigationItem = {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  disabled?: boolean;
};

export default function Sidebar() {
  const [location] = useLocation();

  // Get the latest document to determine if context-dependent features should be enabled
  const { data: documents } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const latestDocument = documents?.[0];
  const hasCompletedDocument = latestDocument?.processingStatus === "completed";

  // Generate navigation items dynamically
  const navigation: NavigationItem[] = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Upload Document", href: "/upload", icon: UploadIcon },
    {
      name: "Chat Analysis",
      href: hasCompletedDocument ? `/chat/${latestDocument.id}` : "/chat",
      icon: MessageCircle,
    },
    {
      name: "Generate Report",
      href: hasCompletedDocument ? `/report/${latestDocument.id}` : "/report",
      icon: FileText,
    },
    { name: "Document History", href: "/history", icon: History },
  ];

  return (
    <div className="w-64 bg-primary-dark text-white shadow-lg">
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <FileText className="text-2xl text-secondary w-8 h-8" />
          <h1 className="text-xl font-bold">Scheme Review Assistant</h1>
        </div>
      </div>

      <nav className="mt-8">
        {navigation.map((item) => {
          const isActive =
            location === item.href ||
            (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;

          if (item.disabled) {
            return (
              <div
                key={item.name}
                className="flex items-center px-6 py-3 text-blue-200 opacity-50 cursor-not-allowed"
              >
                <Icon className="mr-3 w-5 h-5" />
                <span>{item.name}</span>
              </div>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center px-6 py-3 transition-colors",
                isActive
                  ? "text-white bg-primary"
                  : "text-blue-200 hover:text-white hover:bg-primary",
              )}
              data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <Icon className="mr-3 w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-0 w-64 p-6 border-t border-blue-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
            <User className="text-white text-sm w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-medium">Admin User</p>
            <p className="text-xs text-blue-200">Government Analyst</p>
          </div>
        </div>
      </div>
    </div>
  );
}
