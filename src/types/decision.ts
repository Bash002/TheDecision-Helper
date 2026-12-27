export type FrameworkTab = 'pros_cons' | 'comparison' | 'swot';
export type TimeHorizon = 'short' | 'medium' | 'long';
export type ImpactLevel = 'high' | 'medium' | 'low';

export interface ProConItem {
  id: string;
  text: string;
  detail: string;
  impact: ImpactLevel;
  timeframe: string;
  starred?: boolean;
  dismissed?: boolean;
  userAdded?: boolean;
}

export interface SwotSet {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface DecisionOption {
  id: string;
  name: string;
  tagline: string;
  pros: ProConItem[];
  cons: ProConItem[];
  swot: SwotSet;
}

export interface ComparisonCriterionCell {
  optionId: string;
  summary: string;
  score: number; // 1 to 10
}

export interface ComparisonCriterion {
  id: string;
  name: string;
  description: string;
  weight: number; // 1 to 5
  assessments: ComparisonCriterionCell[];
}

export interface DecisionAnalysis {
  id: string;
  title: string;
  prompt: string;
  context: string;
  horizon: TimeHorizon;
  summary: string;
  options: DecisionOption[];
  criteria: ComparisonCriterion[];
  blindSpots: string[];
  clarifyingQuestions: string[];
  balancedRecommendation: string;
  preferredFramework: FrameworkTab;
  userNotes: string;
  chosenOptionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyzeDecisionRequest {
  prompt: string;
  options?: string[];
  context?: string;
  horizon?: TimeHorizon;
  preferredFramework?: FrameworkTab;
}

export interface RefineDecisionRequest {
  currentAnalysis: DecisionAnalysis;
  refinementInstruction: string;
}
