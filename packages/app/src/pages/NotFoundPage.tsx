import { useNavigate } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button, Card, EmptyState } from "@ply64/ui";
import { en } from "../strings/en";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Card>
      <EmptyState
        icon={Compass}
        title={en.pages.notFound.title}
        description={en.pages.notFound.description}
        action={
          <Button onClick={() => navigate("/")}>{en.pages.notFound.action}</Button>
        }
      />
    </Card>
  );
}
