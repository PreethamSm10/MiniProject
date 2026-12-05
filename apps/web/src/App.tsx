import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "@/auth";
import { AppShell } from "@/components/layout/app-shell";
import { BankPage } from "@/pages/bank";
import { DashboardPage } from "@/pages/dashboard";
import { LoginPage } from "@/pages/login";
import { ProjectCreationPage } from "@/pages/project-creation";
import { ProjectDetailPage } from "@/pages/project-detail";
import { SignupPage } from "@/pages/signup";
import { Button } from "@/components/ui/button";

function LoadingPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-4" aria-live="polite">
      <div className="text-center">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">PayPact</p>
        <p className="mt-3 text-sm text-muted-foreground">Loading your workspace…</p>
      </div>
    </main>
  );
}

function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-start gap-4 border border-border bg-card p-8 py-12">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">404 / Not found</p>
      <h1 className="font-serif text-5xl leading-tight">That page isn’t here.</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">The link may be old, or the project may not be available to your account.</p>
      <Link to="/" className="inline-flex min-h-11 items-center rounded-sm bg-accent px-4 text-sm text-accent-foreground transition-opacity hover:opacity-90">
        Go to projects
      </Link>
    </section>
  );
}

export function App() {
  const { me, loading, error, refresh } = useAuth();
  const location = useLocation();
  const authRoute = location.pathname === "/login" || location.pathname === "/signup";

  if (loading) return <LoadingPage />;
  if (authRoute) {
    return (
      <Routes>
        <Route path="/login" element={me ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/signup" element={me ? <Navigate to="/" replace /> : <SignupPage />} />
      </Routes>
    );
  }
  if (error) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-3 px-6" role="alert">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-danger">Session error</p>
        <h1 className="font-serif text-4xl">We couldn’t verify your session.</h1>
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button onClick={() => void refresh()}>Try again</Button>
      </main>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/login" element={me ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/signup" element={me ? <Navigate to="/" replace /> : <SignupPage />} />
        <Route path="/" element={me ? <DashboardPage /> : <Navigate to="/login" replace />} />
        <Route
          path="/projects/new"
          element={
            me?.user.role === "CLIENT" ? (
              <ProjectCreationPage />
            ) : me ? (
              <Navigate to="/" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/projects/:projectId"
          element={me ? <ProjectDetailPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/bank"
          element={
            me?.user.role === "FREELANCER" ? (
              <BankPage />
            ) : me ? (
              <Navigate to="/" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppShell>
  );
}
