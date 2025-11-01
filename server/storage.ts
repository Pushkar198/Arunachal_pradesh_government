import { 
  type Document, 
  type InsertDocument, 
  type DocumentChunk, 
  type InsertDocumentChunk,
  type ChatMessage,
  type InsertChatMessage
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Document operations
  getDocument(id: string): Promise<Document | undefined>;
  getAllDocuments(): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined>;
  deleteDocument(id: string): Promise<boolean>;

  // Chunk operations
  createDocumentChunks(chunks: InsertDocumentChunk[]): Promise<DocumentChunk[]>;
  getDocumentChunks(documentId: string): Promise<DocumentChunk[]>;

  // Chat operations
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessages(documentId: string): Promise<ChatMessage[]>;
}

export class MemStorage implements IStorage {
  private documents: Map<string, Document> = new Map();
  private chunks: Map<string, DocumentChunk> = new Map();
  private chatMessages: Map<string, ChatMessage> = new Map();

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async getAllDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values()).sort((a, b) => 
      new Date(b.processedAt || 0).getTime() - new Date(a.processedAt || 0).getTime()
    );
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      processedAt: new Date(),
      pageCount: insertDocument.pageCount || 0,
      chunkCount: 0,
      processingStatus: "pending"
    };
    
    this.documents.set(id, document);
    return document;
  }

  async updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined> {
    const existing = this.documents.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updates };
    this.documents.set(id, updated);
    return updated;
  }

  async deleteDocument(id: string): Promise<boolean> {
    const deleted = this.documents.delete(id);
    
    // Delete associated chunks and messages
    Array.from(this.chunks.values())
      .filter(chunk => chunk.documentId === id)
      .forEach(chunk => this.chunks.delete(chunk.id));
    
    Array.from(this.chatMessages.values())
      .filter(message => message.documentId === id)
      .forEach(message => this.chatMessages.delete(message.id));

    return deleted;
  }

  async createDocumentChunks(insertChunks: InsertDocumentChunk[]): Promise<DocumentChunk[]> {
    const chunks: DocumentChunk[] = [];
    
    for (const insertChunk of insertChunks) {
      const id = randomUUID();
      const chunk: DocumentChunk = { ...insertChunk, id };
      this.chunks.set(id, chunk);
      chunks.push(chunk);
    }
    
    return chunks;
  }

  async getDocumentChunks(documentId: string): Promise<DocumentChunk[]> {
    return Array.from(this.chunks.values())
      .filter(chunk => chunk.documentId === documentId)
      .sort((a, b) => a.chunkIndex - b.chunkIndex);
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      ...insertMessage,
      id,
      createdAt: new Date()
    };
    
    this.chatMessages.set(id, message);
    return message;
  }

  async getChatMessages(documentId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.documentId === documentId)
      .sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
  }
}

export const storage = new MemStorage();
