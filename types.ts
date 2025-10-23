export interface AnalysisResult {
  matchScore: number;
  summary: string;
  pros: string[];
  cons: string[];
  keywords: { keyword: string; confidence: number; reason: string }[];
}
