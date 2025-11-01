import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalText: text("original_text").notNull(),
  processedAt: timestamp("processed_at").defaultNow(),
  pageCount: integer("page_count").default(0),
  fileSize: integer("file_size").notNull(),
  mimeType: text("mime_type").notNull(),
  
  // Analysis results
  schemeName: text("scheme_name"),
  authority: text("authority"),
  documentType: text("document_type"),
  reviewDate: text("review_date"),
  sentiment: text("sentiment"),
  chatSummary: text("chat_summary"),
  keyFindings: jsonb("key_findings").$type<string[]>(),
  recommendations: jsonb("recommendations").$type<string[]>(),
  structuredData: jsonb("structured_data").$type<StructuredDataItem[]>(),
  
  // Vector storage metadata
  chunkCount: integer("chunk_count").default(0),
  processingStatus: text("processing_status").notNull().default("pending"), // pending, processing, completed, failed
});

export const documentChunks = pgTable("document_chunks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").references(() => documents.id).notNull(),
  chunkIndex: integer("chunk_index").notNull(),
  content: text("content").notNull(),
  embedding: jsonb("embedding").$type<number[]>(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").references(() => documents.id).notNull(),
  role: text("role").notNull(), // user, assistant
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  processedAt: true,
});

export const insertChunkSchema = createInsertSchema(documentChunks).omit({
  id: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type DocumentChunk = typeof documentChunks.$inferSelect;
export type InsertDocumentChunk = z.infer<typeof insertChunkSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

// Structured data types for table presentation
export const structuredDataItemSchema = z.object({
  scheme_action_point: z.string(),
  observation: z.string(),
  deadline: z.string(),
  status: z.enum(["Completed", "In Progress", "Pending", "Delayed", "Not Specified"]),
  responsible_authority: z.string(),
  priority: z.enum(["High", "Medium", "Low", "Not Specified"]),
  budget_allocation: z.string(),
  beneficiaries: z.string(),
  performance_metric: z.string(),
});

export type StructuredDataItem = z.infer<typeof structuredDataItemSchema>;

// Analysis response types
export const analysisResultSchema = z.object({
  scheme_name: z.string(),
  authority: z.string(),
  date: z.string(),
  type_of_document: z.string(),
  key_findings: z.array(z.string()),
  sentiment: z.enum(["Positive", "Negative", "Neutral", "Mixed"]),
  recommendations: z.array(z.string()),
  chat_summary: z.string(),
  structured_data: z.array(structuredDataItemSchema),
});

export type AnalysisResult = z.infer<typeof analysisResultSchema>;

export const visualizationHintsSchema = z.object({
  sentiment_distribution: z.object({
    positive: z.number(),
    negative: z.number(),
    neutral: z.number(),
    mixed: z.number(),
  }),
  performance_metrics: z.array(z.object({
    name: z.string(),
    value: z.number(),
    unit: z.string(),
  })),
});

export type VisualizationHints = z.infer<typeof visualizationHintsSchema>;
