import { UserRound } from "lucide-react";
import { Card, EmptyState } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import { en } from "../strings/en";

export default function ProfilePage() {
  return (
    <div>
      <PageHeader title={en.pages.profile.title} description={en.pages.profile.subtitle} />
      <Card>
        <EmptyState
          icon={UserRound}
          title={en.profile.guestTitle}
          description={en.profile.guestDescription}
        />
      </Card>
    </div>
  );
}
