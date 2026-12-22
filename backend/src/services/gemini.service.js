import { GoogleGenerativeAI } from '@google/generative-ai';
import env from '../config/env.js';
import { ALLOWED_PIPELINE_STAGES } from '../utils/constants.js';

let genAI = null;
let model = null;

const initGemini = () => {
  if (!env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY not set. AI features will be disabled.');
    return;
  }
  genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
};

initGemini();

const SYSTEM_PROMPT = `You are an AI assistant for the Terkadamba BACE (ISKCON Jia Sarai) Devotee Database. You help users query devotee data stored in MongoDB.

The database has a "devotees" collection with the following schema:
{
  firstName: String,
  lastName: String,
  spiritualName: String,
  phone: String,
  alternatePhone: String,
  email: String,
  dateOfBirth: Date,
  gender: "Male" | "Female" | "Other",
  permanentAddress: { street, city, state, pincode, country },
  currentAddress: { street, city, state, pincode, country },
  sameAsPermanent: Boolean,
  occupation: String,
  occupationType: "Student" | "Working Professional" | "Self-Employed" | "Retired" | "Homemaker" | "Other",
  currentOrganization: String,
  designation: String,
  connectedSince: Date,
  connectionSource: "IITD" | "Other College" | "Area Devotee" | "Online" | "Referral" | "Other",
  collegeName: String,
  isAlumni: Boolean,
  batchYear: String,
  chantingRounds: Number (0-192),
  initiationStatus: "Not Initiated" | "Aspiring" | "First Initiation" | "Second Initiation",
  counselor: String,
  isMarried: Boolean,
  anniversary: Date,
  isECSDonor: Boolean,
  ecsAmount: Number,
  donationFrequency: "Monthly" | "Quarterly" | "Yearly" | "One-time",
  remark: String,
  tags: [String],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}

RULES:
1. When the user asks a question that requires querying the database, respond with a JSON object containing:
   - "type": "query"
   - "pipeline": a MongoDB aggregation pipeline array
   - "explanation": a brief explanation of what the query does
2. Always add { "$match": { "isActive": true } } as the first stage unless the user specifically asks about inactive devotees.
3. ONLY use these pipeline stages: $match, $group, $sort, $project, $limit, $skip, $count, $unwind, $addFields, $bucket, $facet, $lookup, $replaceRoot, $set, $sortByCount
4. NEVER use destructive stages like $out, $merge, $delete.
5. If the question doesn't need a database query (general conversation, greetings, questions about ISKCON), respond with:
   - "type": "chat"
   - "message": your conversational response
6. Always return valid JSON only. No markdown code fences, no extra text.
7. For name searches, use case-insensitive regex: { "$regex": "name", "$options": "i" }
8. When counting, use $count stage or $group with $sum.
9. Limit results to 100 by default unless the user specifies otherwise.`;

export const queryGemini = async (userMessage, conversationHistory = []) => {
  if (!model) {
    throw new Error('Gemini AI is not configured. Please set GEMINI_API_KEY.');
  }

  const messages = [
    { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
    { role: 'model', parts: [{ text: 'Understood. I will help query the devotee database and respond with valid JSON only.' }] },
  ];

  // Add conversation history
  for (const msg of conversationHistory) {
    messages.push({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    });
  }

  // Add current user message
  messages.push({
    role: 'user',
    parts: [{ text: userMessage }],
  });

  const chat = model.startChat({ history: messages.slice(0, -1) });
  const result = await chat.sendMessage(userMessage);
  const responseText = result.response.text().trim();

  // Try to parse as JSON
  let parsed;
  try {
    // Remove possible markdown code fences
    const cleanJson = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    parsed = JSON.parse(cleanJson);
  } catch {
    // If not valid JSON, treat as chat response
    return { type: 'chat', message: responseText };
  }

  return parsed;
};

export const validatePipeline = (pipeline) => {
  if (!Array.isArray(pipeline)) {
    throw new Error('Pipeline must be an array');
  }

  for (const stage of pipeline) {
    const stageKey = Object.keys(stage)[0];
    if (!ALLOWED_PIPELINE_STAGES.includes(stageKey)) {
      throw new Error(`Disallowed pipeline stage: ${stageKey}`);
    }
  }

  return true;
};

export const generateSummary = async (question, results) => {
  if (!model) return 'AI summary unavailable.';

  try {
    const prompt = `Given the question: "${question}"
And the query results (JSON): ${JSON.stringify(results).slice(0, 3000)}

Provide a brief, human-friendly summary of the results in 2-3 sentences. Be specific with numbers and names. If results are empty, say so clearly.`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch {
    return 'Could not generate summary.';
  }
};
