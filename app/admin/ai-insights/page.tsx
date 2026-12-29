import { AiInsightsWorkspace } from "@/components/admin/ai-insights-workspace";
import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { sampleIngredients } from "@/lib/admin/fixtures/ingredients";
import { sampleConsumption, sampleDemandForecast, sampleDishTrends, sampleRecommendations, sampleWaste } from "@/lib/admin/fixtures/insights";

export const metadata = { title: "AI Insights" };

export default function AdminAiInsightsPage() {
  return (
    <>
      <PageHeader
        title="AI insights"
        description="Demand and stock forecasts built from order history and recipe mapping. Forecasts are estimates, not guarantees."
      />
      <SampleDataNotice>
        Forecasts, stock and waste figures are hand-written samples. Nothing here was produced by a live model.
      </SampleDataNotice>
      <AiInsightsWorkspace
        demand={sampleDemandForecast}
        recommendations={sampleRecommendations}
        ingredients={sampleIngredients}
        consumption={sampleConsumption}
        waste={sampleWaste}
        trends={sampleDishTrends}
      />
    </>
  );
}
