import { Link } from "react-router-dom";
import { UserRound } from "lucide-react";
import { Avatar, Button, Card, EmptyState } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import { formatDate } from "../lib/formatDate";
import { useAuthStore } from "../stores/authStore";
import { en } from "../strings/en";

const LINK_PRIMARY =
  "inline-flex h-11 items-center justify-center rounded-[var(--radius)] bg-accent px-5 font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const LINK_SECONDARY =
  "inline-flex h-11 items-center justify-center rounded-[var(--radius)] bg-bg-3 px-5 font-semibold text-text-1 transition-colors hover:bg-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function ProfilePage() {
  const status = useAuthStore((state) => state.status);
  const profile = useAuthStore((state) => state.profile);
  const email = useAuthStore((state) => state.email);
  const signOut = useAuthStore((state) => state.signOut);

  return (
    <div>
      <PageHeader title={en.pages.profile.title} description={en.pages.profile.subtitle} />

      {status === "signed_in" && profile ? (
        <Card className="flex max-w-xl flex-col gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={profile.display_name || profile.username} size="xl" />
            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold">{profile.display_name || profile.username}</h2>
              <p className="text-sm text-text-2">@{profile.username}</p>
              {email ? <p className="truncate text-sm text-text-2">{email}</p> : null}
            </div>
          </div>
          <p className="text-sm text-text-2">{en.profile.memberSince(formatDate(profile.created_at))}</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/settings?tab=account" className={LINK_PRIMARY}>
              {en.profile.accountSettings}
            </Link>
            <Link to="/settings?tab=security" className={LINK_SECONDARY}>
              {en.profile.securitySettings}
            </Link>
            <Button variant="ghost" onClick={() => void signOut("local")}>
              {en.profile.signOut}
            </Button>
          </div>
        </Card>
      ) : null}

      {status !== "signed_in" ? (
        <Card>
          <EmptyState
            icon={UserRound}
            title={en.profile.guestTitle}
            description={en.profile.guestDescription}
            action={
              status !== "unconfigured" ? (
                <div className="flex flex-wrap justify-center gap-2">
                  <Link to="/auth/sign-in" className={LINK_PRIMARY}>
                    {en.profile.guestSignIn}
                  </Link>
                  <Link to="/auth/sign-up" className={LINK_SECONDARY}>
                    {en.profile.guestSignUp}
                  </Link>
                </div>
              ) : null
            }
          />
        </Card>
      ) : null}
    </div>
  );
}
