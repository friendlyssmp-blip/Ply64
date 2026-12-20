import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button, Logo } from "@ply64/ui";
import { en } from "../strings/en";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Ply64 render error", error, info.componentStack);
  }

  override render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg-0 p-6 text-text-1">
        <div className="flex max-w-md flex-col items-center gap-4 rounded-[var(--radius)] border border-border bg-bg-1 p-8 text-center shadow-[var(--shadow-1)]">
          <Logo size={44} />
          <h1 className="text-xl font-bold">{en.errors.boundaryTitle}</h1>
          <p className="text-sm text-text-2">{en.errors.boundaryDescription}</p>
          <Button onClick={() => window.location.reload()}>{en.errors.reload}</Button>
        </div>
      </div>
    );
  }
}
