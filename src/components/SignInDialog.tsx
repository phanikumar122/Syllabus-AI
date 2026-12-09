import { Dialog } from "@base-ui/react/dialog";
import type { RefObject } from "react";

export default function SignInDialog({
  open,
  onClose,
  configured,
  busy,
  error,
  onSignIn,
  onContinueLocally,
  returnFocus,
}: {
  open: boolean;
  onClose: () => void;
  configured: boolean;
  busy: boolean;
  error: string;
  onSignIn: (provider: "google" | "github") => void;
  onContinueLocally?: () => void;
  returnFocus?: RefObject<HTMLElement | null>;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="modal-backdrop" />
        <Dialog.Popup
          className="modal-card"
          aria-busy={busy}
          finalFocus={returnFocus}
        >
          <div className="modal-heading">
            <div>
              <Dialog.Title>Sign in to Syllabus AI</Dialog.Title>
              <Dialog.Description>
                Choose an account to sync your private study workspace.
              </Dialog.Description>
            </div>
            <Dialog.Close
              className="utility-button"
              disabled={busy}
              aria-label="Close sign-in dialog"
            >
              Close
            </Dialog.Close>
          </div>
          <div className="modal-form">
            <button
              className="button button-primary"
              disabled={busy || !configured}
              onClick={() => onSignIn("google")}
            >
              Continue with Google
            </button>
            <button
              className="button button-secondary"
              disabled={busy || !configured}
              onClick={() => onSignIn("github")}
            >
              Continue with GitHub
            </button>
            {busy && <p role="status">Connecting to your account…</p>}
            {!configured && (
              <p>
                Cloud sign-in needs a Firebase connection. Local planning is
                available in this browser.
              </p>
            )}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
          </div>
          {onContinueLocally && (
            <div className="sign-in-local">
              <button
                className="text-button"
                disabled={busy}
                onClick={onContinueLocally}
              >
                Continue locally
              </button>
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
