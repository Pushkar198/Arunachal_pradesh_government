import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { DocumentProcessor } from "./services/document";
import { vectorDB, SimpleVectorDB } from "./services/vectordb";
import { analyzeDocument, generateEmbedding, chatWithDocument, generateVisualizationHints } from "./services/gemini";
import { insertDocumentSchema, insertChatMessageSchema } from "@shared/schema";
import { randomUUID } from "crypto";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Upload document endpoint
  app.post("/api/documents/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const { buffer, originalname, mimetype, size } = req.file;

      // Process document
      const processedDoc = await DocumentProcessor.processDocument(buffer, mimetype);
      
      // Create document record
      const documentData = insertDocumentSchema.parse({
        filename: originalname,
        originalText: processedDoc.text,
        pageCount: processedDoc.pageCount,
        fileSize: size,
        mimeType: mimetype,
        processingStatus: "processing"
      });

      const document = await storage.createDocument(documentData);

      // Process in background
      setImmediate(async () => {
        try {
          // Chunk the text
          const chunks = DocumentProcessor.chunkText(processedDoc.text);
          
          // Create chunk records with embeddings
          const chunkRecords = chunks.map((content, index) => ({
            id: randomUUID(),
            documentId: document.id,
            chunkIndex: index,
            content,
            embedding: SimpleVectorDB.generateMockEmbedding(content)
          }));

          // Store chunks
          await storage.createDocumentChunks(chunkRecords);
          vectorDB.storeChunks(document.id, chunkRecords);

          // Try to analyze document with Gemini
          try {
            const analysis = await analyzeDocument(processedDoc.text);
            
            // Update document with analysis
            await storage.updateDocument(document.id, {
              schemeName: analysis.scheme_name,
              authority: analysis.authority,
              documentType: analysis.type_of_document,
              reviewDate: analysis.date,
              sentiment: analysis.sentiment,
              chatSummary: analysis.chat_summary,
              keyFindings: analysis.key_findings,
              recommendations: analysis.recommendations,
              structuredData: analysis.structured_data,
              chunkCount: chunks.length,
              processingStatus: "completed"
            });
          } catch (aiError) {
            console.error("Document analysis error:", aiError);
            // Mark as completed but with limited analysis
            await storage.updateDocument(document.id, {
              schemeName: "Analysis Unavailable", 
              authority: "Unknown",
              documentType: "Document",
              sentiment: "neutral",
              chatSummary: "AI analysis temporarily unavailable. Please check API configuration.",
              keyFindings: ["Document uploaded successfully", "AI analysis requires valid API key"],
              recommendations: ["Verify Google Gemini API key is correctly configured"],
              chunkCount: chunks.length,
              processingStatus: "completed"
            });
          }

        } catch (error) {
          console.error("Background processing error:", error);
          await storage.updateDocument(document.id, { processingStatus: "failed" });
        }
      });

      res.json({ document });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Document processing failed" });
    }
  });

  // Get document by ID
  app.get("/api/documents/:id", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch document" });
    }
  });

  // Get all documents
  app.get("/api/documents", async (req, res) => {
    try {
      const documents = await storage.getAllDocuments();
      res.json(documents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  // Delete document
  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDocument(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // Clear all documents
  app.delete("/api/documents", async (req, res) => {
    try {
      const documents = await storage.getAllDocuments();
      for (const doc of documents) {
        await storage.deleteDocument(doc.id);
      }
      res.json({ success: true, deletedCount: documents.length });
    } catch (error) {
      res.status(500).json({ error: "Failed to clear documents" });
    }
  });

  // Chat with document
  app.post("/api/documents/:id/chat", async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      // Store user message
      await storage.createChatMessage({
        documentId: req.params.id,
        role: "user",
        content: message
      });

      // Get relevant chunks using vector search
      const queryEmbedding = SimpleVectorDB.generateMockEmbedding(message);
      const relevantChunks = vectorDB.searchSimilar(req.params.id, queryEmbedding, 5);
      
      // Generate response using Gemini
      const response = await chatWithDocument(
        message,
        relevantChunks.map(chunk => chunk.content).join('\n\n')
      );

      // Store assistant response
      await storage.createChatMessage({
        documentId: req.params.id,
        role: "assistant",
        content: response
      });

      res.json({ response });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Chat failed" });
    }
  });

  // Get chat history
  app.get("/api/documents/:id/chat", async (req, res) => {
    try {
      const messages = await storage.getChatMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat history" });
    }
  });

  // Get visualization hints
  app.get("/api/documents/:id/visualization", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      const hints = await generateVisualizationHints(
        document.keyFindings || [],
        document.sentiment || "Neutral"
      );

      res.json(hints);
    } catch (error) {
      console.error("Visualization error:", error);
      res.status(500).json({ error: "Failed to generate visualization hints" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
