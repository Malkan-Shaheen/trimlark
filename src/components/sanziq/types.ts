export interface AnalysisActionOptions {
  analyzerId?: string;
  inputId?: string;
  onStartAnalysis?: () => void;
}

export interface LandingSectionsProps extends AnalysisActionOptions {
  onOpenLogin?: () => void;
  showFooter?: boolean;
}
