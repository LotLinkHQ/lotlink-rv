import { Badge } from "@/components/ui/badge";
import { DEAL_SCORE_CONFIG } from "@/lib/marketplace/deal-score";

interface DealScoreBadgeProps {
  score: string | null;
  className?: string;
}

export function DealScoreBadge({ score, className }: DealScoreBadgeProps) {
  if (!score || !(score in DEAL_SCORE_CONFIG)) {
    return null;
  }

  const config = DEAL_SCORE_CONFIG[score as keyof typeof DEAL_SCORE_CONFIG];

  return (
    <Badge className={`${config.color} ${className || ""}`}>
      {config.label}
    </Badge>
  );
}
