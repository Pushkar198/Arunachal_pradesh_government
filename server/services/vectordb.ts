import { DocumentChunk } from '@shared/schema';

interface StoredChunk extends DocumentChunk {
  similarity?: number;
}

export class SimpleVectorDB {
  private chunks: Map<string, StoredChunk[]> = new Map();

  storeChunks(documentId: string, chunks: DocumentChunk[]): void {
    this.chunks.set(documentId, chunks);
  }

  // Simplified similarity search using basic text matching
  searchSimilar(documentId: string, queryEmbedding: number[], topK: number = 5): StoredChunk[] {
    const documentChunks = this.chunks.get(documentId) || [];
    
    // In a real implementation, this would use cosine similarity with embeddings
    // For now, we'll return all chunks with a basic relevance score
    return documentChunks
      .map(chunk => ({
        ...chunk,
        similarity: Math.random() // Mock similarity score
      }))
      .sort((a, b) => (b.similarity || 0) - (a.similarity || 0))
      .slice(0, topK);
  }

  getDocumentChunks(documentId: string): StoredChunk[] {
    return this.chunks.get(documentId) || [];
  }

  deleteDocument(documentId: string): void {
    this.chunks.delete(documentId);
  }

  // Simplified embedding generation (in production, use Gemini embeddings)
  static generateMockEmbedding(text: string): number[] {
    const embedding = new Array(768); // Standard embedding dimension
    for (let i = 0; i < 768; i++) {
      embedding[i] = (Math.random() - 0.5) * 2; // Random values between -1 and 1
    }
    return embedding;
  }
}

export const vectorDB = new SimpleVectorDB();
