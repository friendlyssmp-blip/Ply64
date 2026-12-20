import { BarChart3 } from "lucide-react";
import { Card, EmptyState } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import { en } from "../strings/en";

export default function AnalysisPage() {
  return (
    <div>
      <PageHeader title={en.pages.analysis.title} description={en.pages.analysis.subtitle} />
      <Card>
        <EmptyState
          icon={BarChart3}
          title={en.analysis.emptyTitle}
          description={en.analysis.emptyDescription}
        />
      </Card>
    </div>
  );
}
