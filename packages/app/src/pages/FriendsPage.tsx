import { Users } from "lucide-react";
import { Card, EmptyState } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import { en } from "../strings/en";

export default function FriendsPage() {
  return (
    <div>
      <PageHeader title={en.pages.friends.title} description={en.pages.friends.subtitle} />
      <Card>
        <EmptyState
          icon={Users}
          title={en.friends.emptyTitle}
          description={en.friends.emptyDescription}
        />
      </Card>
    </div>
  );
}
