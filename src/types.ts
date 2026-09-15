export type Platform = 'instagram' | 'tiktok' | 'snapchat' | 'youtube';

export interface ProductConcept {
  id: string;
  title: string;
  format: string;
  description: string;
  recommendedPrice: number;
  projectedSalesMonthly: number;
  effortToCreator: 'Zero (Done For You)' | 'Minimal (1-2 Hours)' | 'Review Only';
  deliveryTimeDays: number;
  highlightTag?: string;
}

export interface AnalysisResult {
  username: string;
  platform: Platform;
  niche: string;
  followerEstimate: string;
  engagementScore: string;
  potentialMonthlyRevenueMin: number;
  potentialMonthlyRevenueMax: number;
  audienceBuyerIntent: 'High' | 'Very High' | 'Exceptional';
  primaryProduct: ProductConcept;
  secondaryProducts: ProductConcept[];
  keyStrengths: string[];
  suggestedLaunchTimelineWeeks: number;
}
