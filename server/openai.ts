import OpenAI from "openai";
import type { SheetCategory } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface AnalysisResult {
  category: string;
  itemDescription: string;
  quantity: string;
  unit: string;
  itemType: "Linear" | "Area" | "Volume" | "Count";
}

export async function analyzePlanSheet(
  imageBase64: string,
  category: SheetCategory,
  scopeItems: string[]
): Promise<AnalysisResult[]> {
  const prompt = `You are a construction estimating expert analyzing a roadway plan sheet. 

This sheet is categorized as: ${category}

Extract quantity takeoffs for the following items: ${scopeItems.join(", ")}

Analyze the plan sheet and identify measurable quantities. For each item you find, provide:
1. Item description (what it is)
2. Quantity (numerical value only, no units)
3. Unit of measurement (LF for linear feet, SF for square feet, SY for square yards, CY for cubic yards, EA for each/count, TON for tons)
4. Item type (Linear, Area, Volume, or Count)

Focus on construction elements related to ${category}. Be precise with measurements.

Respond with a JSON array of objects with this structure:
[
  {
    "category": "${category}",
    "itemDescription": "description",
    "quantity": "number",
    "unit": "LF|SF|SY|CY|EA|TON",
    "itemType": "Linear|Area|Volume|Count"
  }
]

If you cannot find clear quantities for specific items, exclude them rather than guessing.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content:
            "You are a professional construction quantity surveyor specializing in roadway projects. Analyze plan sheets and extract precise quantity takeoffs. Always respond with valid JSON.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt,
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    const parsed = JSON.parse(content);
    
    if (Array.isArray(parsed)) {
      return parsed;
    } else if (parsed.results && Array.isArray(parsed.results)) {
      return parsed.results;
    } else if (parsed.takeoffs && Array.isArray(parsed.takeoffs)) {
      return parsed.takeoffs;
    }

    return [];
  } catch (error) {
    console.error("OpenAI analysis error:", error);
    throw new Error("Failed to analyze plan sheet: " + (error as Error).message);
  }
}

export async function generateSummary(takeoffs: any[]): Promise<string> {
  const summaryPrompt = `Summarize these quantity takeoffs in a concise professional format:

${JSON.stringify(takeoffs, null, 2)}

Provide a brief summary highlighting the major quantities and categories.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a construction estimating professional. Provide concise summaries of quantity takeoffs.",
        },
        {
          role: "user",
          content: summaryPrompt,
        },
      ],
      max_completion_tokens: 500,
    });

    return response.choices[0].message.content || "Summary unavailable";
  } catch (error) {
    console.error("Summary generation error:", error);
    return "Summary could not be generated";
  }
}
