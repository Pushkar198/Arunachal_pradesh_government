declare module 'pdf-parse' {
  interface PDFInfo {
    Title?: string;
    Author?: string;
    Subject?: string;
    [key: string]: any;
  }

  interface PDFParseResult {
    text: string;
    numpages: number;
    info: PDFInfo;
  }

  function pdfParse(buffer: Buffer): Promise<PDFParseResult>;
  export = pdfParse;
}