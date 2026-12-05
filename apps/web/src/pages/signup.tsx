import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/auth";
import { AuthFrame } from "@/components/layout/auth-frame";
import { cn } from "@/lib/utils";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export function SignupPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [role, setRole] = useState<"CLIENT" | "FREELANCER">("CLIENT");
  const [error, setError] = useState<string | null>(null);

  async function onGoogleCredential(credential: string) {
    setError(null);
    try {
      const result = await api<{ user: { role: "CLIENT" | "FREELANCER" } }>("/api/auth/google", {
        method: "POST",
        body: JSON.stringify({ credential, role }),
      });
      await refresh();
      toast.success("Account ready");
      navigate(result.user.role === "FREELANCER" ? "/bank" : "/");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create your account with Google");
    }
  }

  return (
    <AuthFrame
      kicker="New account"
      title={
        <>
          <span className="pp-auth-title-sans">Create your side of</span>
          <br />
          <em>the pact</em>
        </>
      }
    >
        <div className="flex flex-col gap-5">
          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm">I am a</legend>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Role">
              {(["CLIENT", "FREELANCER"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={role === item}
                  className={cn(
                    "min-h-11 rounded-sm border px-3 text-sm transition-colors",
                    role === item ? "border-accent bg-accent text-accent-foreground" : "border-border bg-background text-muted-foreground hover:border-accent hover:text-foreground",
                  )}
                  onClick={() => setRole(item)}
                >
                  {item === "CLIENT" ? "Client" : "Freelancer"}
                </button>
              ))}
            </div>
          </fieldset>
          <p className="text-sm text-muted-foreground">Choose your role, then continue with Google. Your name and email come from your Google account.</p>
          <GoogleSignInButton onCredential={(credential) => void onGoogleCredential(credential)} />
          {error ? <p className="text-sm text-danger" role="alert">{error}</p> : null}
          <p className="text-sm text-muted-foreground">
            Already have an account? <Link className="text-accent" to="/login">Continue with Google</Link>
          </p>
        </div>
    </AuthFrame>
  );
}
