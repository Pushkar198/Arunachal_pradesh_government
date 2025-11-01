import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter";
import Header from "@/components/layout/header";
import ChatInterface from "@/components/chat/chat-interface";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import type { Document, ChatMessage } from "@shared/schema";

export default function Chat() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: document } = useQuery<Document>({
    queryKey: ["/api/documents", id],
    enabled: !!id,
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/documents", id, "chat"],
    enabled: !!id,
  });

  const chatMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const response = await apiRequest("POST", `/api/documents/${id}/chat`, {
        message: userMessage,
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/documents", id, "chat"],
      });
      setMessage("");
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!id || !document) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Document not found</h2>
        </div>
      </div>
    );
  }

  const handleSendMessage = () => {
    if (message.trim() && !chatMutation.isPending) {
      chatMutation.mutate(message.trim());
    }
  };

  return (
    <>
      <Header 
        title="Chat Analysis"
        subtitle={`Ask questions about: ${document.filename}`}
        documentId={id}
        actions={
          <Button
            variant="outline"
            onClick={() => setLocation(`/dashboard/${id}`)}
            data-testid="button-back-to-dashboard"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        }
      />
      
      <main className="flex-1 overflow-hidden flex flex-col p-6">
        <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col">
          <Card className="flex-1 flex flex-col">
            <CardContent className="flex-1 flex flex-col p-0">
              <div className="flex-1 overflow-y-auto p-6">
                {messagesLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading chat history...</p>
                    </div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center max-w-md">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Start a conversation</h3>
                      <p className="text-gray-600 mb-4">
                        Ask questions about the document content, key findings, recommendations, or any specific details you'd like to know more about.
                      </p>
                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setMessage("What are the main key findings in this document?")}
                          data-testid="button-suggest-findings"
                        >
                          What are the main key findings?
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setMessage("Summarize the recommendations provided.")}
                          data-testid="button-suggest-recommendations"
                        >
                          Summarize the recommendations
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setMessage("What is the overall sentiment of this review?")}
                          data-testid="button-suggest-sentiment"
                        >
                          What is the overall sentiment?
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6" data-testid="chat-messages-container">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg px-4 py-3 ${
                            msg.role === "user"
                              ? "bg-primary text-white"
                              : "bg-gray-100 text-gray-900"
                          }`}
                          data-testid={`message-${msg.role}-${msg.id}`}
                        >
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {msg.content}
                          </p>
                        </div>
                      </div>
                    ))}
                    {chatMutation.isPending && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 text-gray-900 rounded-lg px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: "0.1s"}}></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: "0.2s"}}></div>
                            </div>
                            <span className="text-sm text-gray-500">AI is thinking...</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>
              
              <ChatInterface
                message={message}
                onMessageChange={setMessage}
                onSendMessage={handleSendMessage}
                isLoading={chatMutation.isPending}
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
