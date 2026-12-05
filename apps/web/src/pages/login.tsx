import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/auth";
import { AuthFrame } from "@/components/layout/auth-frame";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export function LoginPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [error, setError] = useState<string | null>(null);

  async function onGoogleCredential(credential: string) {
    setError(null);
    try {
      const result = await api<{ user: { role: "CLIENT" | "FREELANCER" } }>("/api/auth/google", {
        method: "POST",
        body: JSON.stringify({ credential }),
      });
      await refresh();
      toast.success("Signed in with Google");
      navigate(result.user.role === "FREELANCER" ? "/bank" : "/");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not sign in with Google");
    }
  }

  return (
    <AuthFrame
      kicker="Workspace"
      title={
        <>
          <span className="pp-auth-title-sans">Log</span> <em>in</em>
        </>
      }
    >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">Continue securely with your Google account.</p>
          <GoogleSignInButton onCredential={(credential) => void onGoogleCredential(credential)} />
          {error ? <p className="text-sm text-danger" role="alert">{error}</p> : null}
          <p className="text-sm text-muted-foreground">
            New to PayPact? <Link className="text-accent" to="/signup">Create an account</Link> and choose your role.
          </p>
        </div>
    </AuthFrame>
  );
}
