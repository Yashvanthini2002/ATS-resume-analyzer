import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        matchScore: {
            type: Type.NUMBER,
            description: "A score from 0 to 100 representing resume-job description compatibility.",
        },
        summary: {
            type: Type.STRING,
            description: "A brief, one-sentence summary of the candidate's suitability.",
        },
        pros: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Key strengths from the resume that align with the job description.",
        },
        cons: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Key weaknesses or gaps where the resume falls short.",
        },
        keywords: {
            type: Type.ARRAY,
            items: { 
                type: Type.OBJECT,
                properties: {
                    keyword: {
                        type: Type.STRING,
                        description: "A critical keyword missing from the resume.",
                    },
                    confidence: {
                        type: Type.NUMBER,
                        description: "A confidence score from 0 to 100 on how critical this keyword is for improving the match.",
                    },
                    reason: {
                        type: Type.STRING,
                        description: "A brief explanation of why this keyword is important for the role, especially in the specified industry context.",
                    },
                },
                required: ["keyword", "confidence", "reason"],
            },
            description: "An array of critical keywords from the job description missing in the resume.",
        },
    },
    required: ["matchScore", "summary", "pros", "cons", "keywords"],
};

export const analyzeResume = async (resume: string, jobDescription: string, industry?: string): Promise<AnalysisResult> => {
  let industrySpecificInstruction = '';
  if (industry && industry.trim() !== '') {
    industrySpecificInstruction = `
      You are also an expert recruiter specializing in the '${industry}' industry. 
      Tailor your entire analysis—especially the match score, pros, cons, and keyword suggestions—to the specific skills, qualifications, and terminology expected in this field.
    `;
  }
  
  const prompt = `
    You are an advanced Applicant Tracking System (ATS) and an expert technical recruiter. ${industrySpecificInstruction} Your task is to analyze a candidate's resume against a provided job description.

    Perform the following actions:
    1.  Calculate a "Match Score" from 0 to 100, representing the percentage of compatibility between the resume and the job description. Base this score on skills, experience, qualifications, and keywords.
    2.  Write a brief, one-sentence summary of the candidate's suitability.
    3.  List the key strengths (Pros) from the resume that align with the job description.
    4.  List the key weaknesses or gaps (Cons) where the resume falls short of the job description's requirements.
    5.  Identify and suggest a list of the most critical and high-impact keywords missing from the resume. For each keyword, provide:
        a. The 'keyword' itself (a phrase from the job description that is missing or underrepresented in the resume).
        b. A 'confidence' score (0-100) indicating its importance. ${industry ? `Since the industry is specified as '${industry}', you MUST assign higher confidence scores (90-100) to keywords that are **crucial** and industry-standard (e.g., specific tools, certifications, methodologies). Assign lower scores to terms that are important but not critical ('nice-to-have').` : `A score of 90-100 means it is **crucial**; 60-80 is **important**; lower scores are for 'nice-to-have' terms.`}
        c. A brief 'reason' explaining its importance for this specific role. ${industry ? `The reasoning MUST clearly articulate why this keyword is vital within the '${industry}' industry.` : ''}

        - Avoid suggesting very common or generic terms (e.g., "teamwork", "communication") unless they are uniquely emphasized in the job description.

    Provide your analysis in a structured JSON format. Do not include any introductory text or markdown formatting, just the raw JSON object.

    Resume Content:
    ---
    ${resume}
    ---

    Job Description:
    ---
    ${jobDescription}
    ---
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);
    
    // Validate the result structure
    if (
      typeof result.matchScore !== 'number' ||
      typeof result.summary !== 'string' ||
      !Array.isArray(result.pros) ||
      !Array.isArray(result.cons) ||
      !Array.isArray(result.keywords) ||
      (result.keywords.length > 0 && (
        typeof result.keywords[0] !== 'object' || 
        typeof result.keywords[0].keyword !== 'string' || 
        typeof result.keywords[0].confidence !== 'number' ||
        typeof result.keywords[0].reason !== 'string'
      ))
    ) {
        throw new Error("Invalid response structure from API");
    }

    return result as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing resume:", error);
    let errorMessage = "An unknown error occurred during analysis.";

    if (error instanceof Error) {
        if (error.message.includes('SAFETY')) {
            errorMessage = 'The analysis was blocked due to the content provided. Please review and remove any potentially sensitive or inappropriate text.';
        } else if (error.message.includes('API key not valid')) {
            errorMessage = 'The provided API Key is not valid. Please ensure it is configured correctly.';
        } else if (error.message.includes('timed out')) {
            errorMessage = 'The request to the AI service timed out. Please try again in a few moments.';
        } else if (error.message.toLowerCase().includes('rate limit')) {
            errorMessage = 'You have exceeded the request limit. Please wait a moment and try again.';
        } else if (error.message.includes('Invalid response structure')) {
             errorMessage = 'The AI returned an unexpected response format. This may be a temporary issue. Please try again.';
        }
        else {
            errorMessage = `An error occurred while communicating with the AI service. Please try again.`;
        }
    }
    
    throw new Error(errorMessage);
  }
};