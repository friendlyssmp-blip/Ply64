import { GraduationCap } from "lucide-react";
import { Card, EmptyState } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import { en } from "../strings/en";

export default function LearnPage() {
  return (
    <div>
      <PageHeader title={en.pages.learn.title} description={en.pages.learn.subtitle} />
      <Card>
        <EmptyState
          icon={GraduationCap}
          title={en.learn.emptyTitle}
          description={en.learn.emptyDescription}
        />
      </Card>
    </div>
  );
}
