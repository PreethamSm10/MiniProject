import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Product UI rendering failed", error, info.componentStack);
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-3 px-6">
          <h1 className="text-2xl">We couldn’t load this page.</h1>
          <p className="text-muted-foreground">Refresh to try again. Your project data has not been changed.</p>
          <button
            className="min-h-11 w-fit rounded-md bg-accent px-4 text-accent-foreground"
            onClick={() => window.location.reload()}
          >
            Refresh page
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
