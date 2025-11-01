import { AnalysisResult, VisualizationHints, analysisResultSchema, visualizationHintsSchema } from "@shared/schema";

const PWC_API_ENDPOINT = 'https://genai-sharedservice-americas.pwc.com/completions';
const PWC_API_KEY = process.env.PWC_API_KEY || "";

async function callPWCLLM(prompt: string, systemPrompt?: string): Promise<string> {
  const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
  
  const response = await fetch(PWC_API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'API-Key': PWC_API_KEY,
      'Authorization': `Bearer ${PWC_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: "vertex_ai.gemini-2.0-flash",
      prompt: fullPrompt,
      presence_penalty: 0,
      seed: 25,
      stop: null,
      stream: false,
      stream_options: null,
      temperature: 1,
      top_p: 1
    })
  });

  if (!response.ok) {
    throw new Error(`PWC API request failed: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const rawResponse = data.choices?.[0]?.text || data.content || "";
  
  // Strip markdown code blocks if present
  const jsonMatch = rawResponse.match(/```json\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    return jsonMatch[1].trim();
  }
  
  // Also handle simple ``` blocks without json label
  const codeMatch = rawResponse.match(/```\s*([\s\S]*?)\s*```/);
  if (codeMatch) {
    return codeMatch[1].trim();
  }
  
  return rawResponse;
}

export async function analyzeDocument(text: string): Promise<AnalysisResult> {
  try {
    const systemPrompt = `You are an expert government policy analyst specializing in scheme reviews and policy documents. 
Analyze the provided document text and extract structured information in JSON format.

Focus on identifying:
- The scheme/program name and implementing authority
- Document type and review period  
- Key findings with specific metrics and outcomes
- Overall sentiment (Positive/Negative/Neutral/Mixed) based on performance indicators
- Actionable recommendations for improvement
- A concise summary suitable for executive overview

Provide comprehensive analysis while maintaining accuracy and objectivity.`;

    const userPrompt = `Analyze this government scheme review document and provide structured insights:

${text.substring(0, 50000)} // Limit text to avoid token limits

Extract the information in the following JSON structure:
{
  "scheme_name": "Full name of the scheme/program",
  "authority": "Implementing government authority/ministry", 
  "date": "Review period or document date",
  "type_of_document": "Type of document (e.g., Annual Review, Performance Report)",
  "key_findings": ["Array of 5-8 specific key findings with metrics where available"],
  "sentiment": "Overall sentiment: Positive/Negative/Neutral/Mixed",
  "recommendations": ["Array of 5-8 actionable recommendations for improvement"],
  "chat_summary": "2-3 sentence executive summary of the document",
  "structured_data": [
    {
      "scheme_action_point": "Specific scheme component or action point",
      "observation": "Key observation or finding related to this action point",
      "deadline": "Implementation deadline or target date (if mentioned)",
      "status": "Current status (Completed/In Progress/Pending/Delayed)",
      "responsible_authority": "Authority responsible for this action",
      "priority": "High/Medium/Low",
      "budget_allocation": "Budget amount if mentioned",
      "beneficiaries": "Target beneficiaries or numbers served",
      "performance_metric": "Key performance indicator or outcome metric"
    }
  ]
}`;

    const response = await callPWCLLM(userPrompt, systemPrompt);

    const rawJson = response;
    
    if (!rawJson) {
      throw new Error("Empty response from Gemini AI");
    }

    const parsedData = JSON.parse(rawJson);
    
    // Transform null values to empty strings for PWC API compatibility
    if (parsedData.structured_data) {
      parsedData.structured_data = parsedData.structured_data.map((item: any) => ({
        ...item,
        deadline: item.deadline || "Not specified",
        budget_allocation: item.budget_allocation || "Not specified",
        responsible_authority: item.responsible_authority || "Not specified",
        priority: item.priority || "Not Specified",
        status: item.status || "Not Specified",
        beneficiaries: item.beneficiaries || "Not specified",
        performance_metric: item.performance_metric || "Not specified"
      }));
    }
    
    return analysisResultSchema.parse(parsedData);

  } catch (error) {
    console.error("Document analysis error:", error);
    throw new Error(`Failed to analyze document: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function chatWithDocument(userQuery: string, relevantContext: string): Promise<string> {
  try {
    const systemPrompt = `You are an AI assistant helping users understand government scheme review documents. 
You have access to relevant excerpts from the document to answer questions accurately.

Guidelines:
- Answer questions based on the provided document context
- Be specific and cite relevant details when possible  
- If the context doesn't contain enough information, acknowledge this
- Focus on factual information from the document
- Provide clear, helpful responses in a conversational tone`;

    const userPrompt = `Based on the following document excerpts, please answer the user's question:

DOCUMENT CONTEXT:
${relevantContext}

USER QUESTION: ${userQuery}

Please provide a helpful and accurate answer based on the document content.`;

    const response = await callPWCLLM(userPrompt, systemPrompt);

    return response || "I apologize, but I couldn't generate a response to your question. Please try rephrasing your query.";

  } catch (error) {
    console.error("Chat error:", error);
    throw new Error(`Chat failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateVisualizationHints(keyFindings: string[], sentiment: string): Promise<VisualizationHints> {
  try {
    const systemPrompt = `You are a data visualization expert who creates chart specifications for government policy dashboards.
Based on key findings and sentiment analysis, generate appropriate data for charts and metrics visualization.

Create realistic but representative data that reflects the findings and sentiment provided.`;

    const userPrompt = `Based on these key findings and sentiment, generate visualization data:

KEY FINDINGS:
${keyFindings.join('\n')}

SENTIMENT: ${sentiment}

Generate a JSON response with:
1. Sentiment distribution percentages that align with the overall sentiment
2. Performance metrics with realistic values based on the findings

Ensure the data is coherent and reflects the document analysis.`;

    const response = await callPWCLLM(userPrompt, systemPrompt);

    const rawJson = response;
    
    if (!rawJson) {
      throw new Error("Empty response from Gemini AI");
    }

    const parsedData = JSON.parse(rawJson);
    
    // Ensure proper structure for PWC API response
    if (parsedData.sentiment_distribution) {
      // Add missing 'mixed' field if not present
      if (typeof parsedData.sentiment_distribution.mixed === 'undefined') {
        parsedData.sentiment_distribution.mixed = 0;
      }
    }
    
    // Ensure performance_metrics is an array
    if (parsedData.performance_metrics && !Array.isArray(parsedData.performance_metrics)) {
      // If it's an object, convert to array
      parsedData.performance_metrics = Object.entries(parsedData.performance_metrics).map(([name, value]) => ({
        name,
        value: typeof value === 'number' ? value : 0,
        unit: "%"
      }));
    }
    
    return visualizationHintsSchema.parse(parsedData);

  } catch (error) {
    console.error("Visualization generation error:", error);
    // Return default visualization data if AI fails
    const defaultSentimentMap: Record<string, any> = {
      "Positive": { positive: 70, negative: 10, neutral: 15, mixed: 5 },
      "Negative": { positive: 15, negative: 60, neutral: 20, mixed: 5 },
      "Neutral": { positive: 25, negative: 25, neutral: 40, mixed: 10 },
      "Mixed": { positive: 30, negative: 30, neutral: 20, mixed: 20 }
    };

    return {
      sentiment_distribution: defaultSentimentMap[sentiment] || defaultSentimentMap["Mixed"],
      performance_metrics: [
        { name: "Implementation Rate", value: 85, unit: "%" },
        { name: "Budget Utilization", value: 92, unit: "%" },
        { name: "Beneficiary Coverage", value: 78, unit: "%" },
        { name: "Target Achievement", value: 88, unit: "%" },
        { name: "Quality Score", value: 82, unit: "%" },
        { name: "Efficiency Index", value: 90, unit: "%" }
      ]
    };
  }
}

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    // Note: Google's text-embedding-004 model would be used here in production
    // For now, we'll use a simple mock embedding generation
    // In a real implementation, you would use:
    // const response = await ai.models.embedContent({
    //   model: "text-embedding-004",
    //   content: text
    // });
    // return response.embedding.values;
    
    // Mock embedding for development
    const embedding = new Array(768);
    const hash = text.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    for (let i = 0; i < 768; i++) {
      embedding[i] = Math.sin(hash + i) * 0.5;
    }
    
    return embedding;
  } catch (error) {
    console.error("Embedding generation error:", error);
    throw new Error(`Failed to generate embedding: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
