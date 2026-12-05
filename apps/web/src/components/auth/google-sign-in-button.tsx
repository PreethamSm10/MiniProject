import { useEffect, useRef, useState } from "react";

type GoogleCredentialResponse = { credential?: string };
type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (
        element: HTMLElement,
        options: {
          theme: "filled_black";
          size: "large";
          text: "continue_with";
          shape: "rectangular";
          width: number;
        },
      ) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
let googleScriptPromise: Promise<void> | null = null;

function loadGoogleIdentityServices() {
  if (window.google) return Promise.resolve();
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      googleScriptPromise = null;
      reject(new Error("Google sign-in could not load. Check your connection and try again."));
    };
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export function GoogleSignInButton({
  onCredential,
}: {
  onCredential: (credential: string) => void;
}) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const onCredentialRef = useRef(onCredential);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!clientId) return;
    let active = true;

    void loadGoogleIdentityServices()
      .then(() => {
        const element = buttonRef.current;
        if (!active || !element || !window.google) return;

        element.replaceChildren();
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (!response.credential) {
              setLoadError("Google did not return a sign-in credential. Please try again.");
              return;
            }
            onCredentialRef.current(response.credential);
          },
        });
        window.google.accounts.id.renderButton(element, {
          theme: "filled_black",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: Math.floor(element.getBoundingClientRect().width) || 320,
        });
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Google sign-in could not load.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (!clientId) {
    return (
      <p className="rounded-sm border border-border bg-muted p-3 text-sm text-muted-foreground" role="status">
        Google sign-in needs a web client ID. Configure VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID to enable it.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div ref={buttonRef} className="flex min-h-11 w-full justify-center" />
      {loadError ? <p className="text-sm text-danger" role="alert">{loadError}</p> : null}
    </div>
  );
}
