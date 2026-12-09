import { useState } from "react";
import { createRoot } from "react-dom/client";
import SignInDialog from "../../src/components/SignInDialog";
import "../../src/index.css";

function Harness() {
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState<"google" | "github" | null>(null);
  return (
    <>
      <button onClick={() => setOpen(true)}>Sign in</button>
      <output aria-label="Chosen provider">{provider}</output>
      <SignInDialog
        open={open}
        onClose={() => setOpen(false)}
        configured={!location.search.includes("unconfigured")}
        busy={provider !== null}
        error=""
        onSignIn={setProvider}
      />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Harness />);
