// The structure for a single question in our master list
export interface Question {
  id: string;
  text: string;
  tags: string[]; // e.g., ["acne_probe", "hydration_probe"]
  answers: {
    id: string;
    text: string;
  }[];
}

// The structure for our fake product data
export interface Product {
  id: number;
  name: string;
  brand: string;
  tags: string[]; // e.g., ["acne", "hydration", "sensitive_skin"]
  description: string;
  
}

// The flattened, processed scores from the AI API response
export interface ProcessedAiScores {
  acne_score: number;
  hydration_score: number;
  pigmentation_score: number;
  // ... add any other primary scores you extract
}