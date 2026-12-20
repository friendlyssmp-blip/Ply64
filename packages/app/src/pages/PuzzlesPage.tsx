import { Puzzle } from "lucide-react";
import { Card, EmptyState } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import { en } from "../strings/en";

export default function PuzzlesPage() {
  return (
    <div>
      <PageHeader title={en.pages.puzzles.title} description={en.pages.puzzles.subtitle} />
      <Card>
        <EmptyState
          icon={Puzzle}
          title={en.puzzles.emptyTitle}
          description={en.puzzles.emptyDescription}
        />
      </Card>
    </div>
  );
}
