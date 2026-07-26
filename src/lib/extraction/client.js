import { GoogleGenAI } from "@google/genai";
import { EXTRACTION_SCHEMA } from "./schema";
import { validateExtraction } from "./validate";

const MODEL = "gemini-3.6-flash";

const PROMPT = `You are reading a scanned or photographed Indian purchase bill (tax invoice,
credit note, debit note, RCM invoice, or similar) so a small business can record it.

Extract the fields defined by the JSON schema exactly as printed on the document.
Rules:
- Never invent a value. If a field is missing, illegible, or you are not confident,
  still fill in your best guess (or an empty string / 0 for numbers) but add that
  field's name to lowConfidenceFields.
- gstin is the SUPPLIER's GSTIN (the vendor issuing the bill), not the buyer's.
- date must be the invoice/bill date in YYYY-MM-DD format.
- value is the final total including all taxes. taxable is the total before GST.
- List every line item you can read; if there are no distinguishable line items,
  return one item summarizing the whole bill.
- Use notes for anything unusual (e.g. "recipient GSTIN does not match Hyzo",
  "document appears to be a proforma", "image is blurry near the total").`;

export async function extractInvoiceFromDocument({ buffer, mimeType }) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("NOT_CONFIGURED");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType, data: buffer.toString("base64") } },
          { text: PROMPT },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: EXTRACTION_SCHEMA,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("The reading service returned no data.");
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The reading service returned data in an unexpected format.");
  }

  return validateExtraction(parsed);
}
