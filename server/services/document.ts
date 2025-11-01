import { createWorker } from 'tesseract.js';
import * as mammoth from 'mammoth';

export interface ProcessedDocument {
  text: string;
  pageCount: number;
  metadata: {
    title?: string;
    author?: string;
    subject?: string;
  };
}

export class DocumentProcessor {
  private static async processImage(buffer: Buffer, mimeType: string): Promise<ProcessedDocument> {
    const worker = await createWorker('eng');
    
    try {
      const { data: { text } } = await worker.recognize(buffer);
      return {
        text: text.trim(),
        pageCount: 1,
        metadata: {}
      };
    } finally {
      await worker.terminate();
    }
  }

  private static async processPDF(buffer: Buffer): Promise<ProcessedDocument> {
    try {
      // Dynamic import to avoid initialization issues
      const pdfParseModule = await import('pdf-parse');
      const pdfParseFunc = pdfParseModule.default || pdfParseModule;
      const data = await pdfParseFunc(buffer);
      return {
        text: data.text,
        pageCount: data.numpages,
        metadata: {
          title: data.info?.Title,
          author: data.info?.Author,
          subject: data.info?.Subject,
        }
      };
    } catch (error) {
      throw new Error(`PDF processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async processWordDocument(buffer: Buffer): Promise<ProcessedDocument> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const text = result.value;
      return {
        text,
        pageCount: Math.ceil(text.length / 3000), // Estimate pages
        metadata: {}
      };
    } catch (error) {
      throw new Error(`Word document processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async processDocument(buffer: Buffer, mimeType: string): Promise<ProcessedDocument> {
    try {
      // Handle PDF documents
      if (mimeType === 'application/pdf') {
        return await this.processPDF(buffer);
      }
      
      // Handle Word documents (DOC/DOCX)
      else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
               mimeType === 'application/msword') {
        return await this.processWordDocument(buffer);
      }
      
      // Handle images - use OCR with Tesseract
      else if (mimeType.startsWith('image/')) {
        return await this.processImage(buffer, mimeType);
      }
      
      // Handle plain text files
      else if (mimeType === 'text/plain' || mimeType.startsWith('text/')) {
        const text = buffer.toString('utf-8');
        return {
          text,
          pageCount: Math.ceil(text.length / 3000), // Estimate pages
          metadata: {}
        };
      }
      
      // Fallback for unknown formats - try to read as text first
      else {
        try {
          const text = buffer.toString('utf-8');
          // Check if it contains readable text (not binary data)
          if (text.length > 0 && !/[\x00-\x08\x0E-\x1F\x7F]/.test(text.substring(0, 100))) {
            return {
              text,
              pageCount: Math.ceil(text.length / 3000),
              metadata: {}
            };
          } else {
            throw new Error('Unsupported file format');
          }
        } catch {
          throw new Error(`Unsupported file format: ${mimeType}`);
        }
      }
    } catch (error) {
      throw new Error(`Document processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static chunkText(text: string, maxTokens: number = 500): string[] {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const chunks: string[] = [];
    let currentChunk = '';
    
    for (const sentence of sentences) {
      const potentialChunk = currentChunk + sentence + '. ';
      // Rough token estimation: 1 token ≈ 4 characters
      if (potentialChunk.length / 4 > maxTokens && currentChunk.length > 0) {
        chunks.push(currentChunk.trim());
        currentChunk = sentence + '. ';
      } else {
        currentChunk = potentialChunk;
      }
    }
    
    if (currentChunk.trim().length > 0) {
      chunks.push(currentChunk.trim());
    }
    
    return chunks;
  }
}
