import { lazy, Suspense, useEffect, useRef, useState } from "react";
import AppShell from "./components/AppShell";
import SignInDialog from "./components/SignInDialog";
import { validDate } from "./domain/workspace";
import { useDemoState } from "./hooks/useDemoState";
import {
  disableBrowserPush,
  clearForeignBrowserPush,
} from "./services/accountService";
import {
  isFirebaseConfigured,
  observeAuth,
  signInWithGoogle,
  signInWithGithub,
  signOutUser,
  type User,
} from "./lib/firebase";
import type { PageId } from "./types";
const LandingPage = lazy(() => import("./components/LandingPage"));
const Onboarding = lazy(() => import("./components/Onboarding"));
const view = () => import("./components/ProductViews");
const DashboardPage = lazy(() =>
    view().then((m) => ({ default: m.DashboardPage })),
  ),
  SubjectsPage = lazy(() => view().then((m) => ({ default: m.SubjectsPage }))),
  SubjectDetailPage = lazy(() =>
    view().then((m) => ({ default: m.SubjectDetailPage })),
  ),
  PlannerPage = lazy(() => view().then((m) => ({ default: m.PlannerPage }))),
  CalendarPage = lazy(() => view().then((m) => ({ default: m.CalendarPage }))),
  AnalyticsPage = lazy(() =>
    view().then((m) => ({ default: m.AnalyticsPage })),
  ),
  CoachPage = lazy(() => view().then((m) => ({ default: m.CoachPage }))),
  SettingsPage = lazy(() => view().then((m) => ({ default: m.SettingsPage })));
const validPages = [
  "overview",
  "subjects",
  "subject",
  "planner",
  "calendar",
  "analytics",
  "coach",
  "settings",
];
const readRoute = () => {
  const [page, id] = location.hash.slice(1).split("/");
  let detail: string | null = null;
  try {
    detail = id ? decodeURIComponent(id) : null;
  } catch {
    /* Invalid routes fall back to the subject list. */
  }
  return {
    page: validPages.includes(page) ? (page as PageId) : ("overview" as PageId),
    id: detail,
  };
};
export default function App() {
  const [user, setUser] = useState<User | null>(null),
    [authReady, setAuthReady] = useState(!isFirebaseConfigured),
    [authBusy, setAuthBusy] = useState(false),
    [authError, setAuthError] = useState(""),
    [signInOpen, setSignInOpen] = useState(false);
  const signInTrigger = useRef<HTMLElement | null>(null);
  const actions = useDemoState({
    userId: user?.uid,
    cloudEnabled: isFirebaseConfigured && Boolean(user),
  });
  const [experience, setExperience] = useState<
      "landing" | "onboarding" | "app"
    >("landing"),
    [route, setRoute] = useState(readRoute),
    [searchQuery, setSearchQuery] = useState(""),
    [, tick] = useState(0);
  useEffect(
    () =>
      observeAuth((u) => {
        setUser(u);
        setAuthReady(true);
        if (u) void clearForeignBrowserPush(u.uid).catch(() => {});
      }),
    [],
  );
  useEffect(() => {
    if (user && actions.ready)
      setExperience(actions.state.onboardingComplete ? "app" : "onboarding");
  }, [user, actions.ready, actions.state.onboardingComplete]);
  useEffect(() => {
    if (experience !== "landing")
      window.scrollTo({ top: 0, behavior: "instant" });
  }, [experience]);
  useEffect(() => {
    const change = () => {
      setRoute(readRoute());
      setSearchQuery("");
    };
    window.addEventListener("hashchange", change);
    const timer = setInterval(() => tick((n) => n + 1), 60000);
    return () => {
      window.removeEventListener("hashchange", change);
      clearInterval(timer);
    };
  }, []);
  const navigate = (page: PageId, detail: string | null = null) => {
    location.hash = detail ? `${page}/${encodeURIComponent(detail)}` : page;
    setRoute({ page, id: detail });
    setSearchQuery("");
  };
  const select = (id: string) => {
    navigate("subject", id);
  };
  const enter = () => {
    setExperience("app");
    navigate("overview");
  };
  const openSignIn = () => {
    signInTrigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setAuthError("");
    setSignInOpen(true);
  };
  const openWorkspace = () => {
    setAuthError("");
    if (actions.state.onboardingComplete) enter();
    else setExperience("onboarding");
  };
  const goHome = () => {
    setExperience("landing");
    location.hash = "top";
    setSearchQuery("");
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const signIn = async (provider: "google" | "github") => {
    if (authBusy) return;
    setAuthError("");
    setAuthBusy(true);
    try {
      await (provider === "github" ? signInWithGithub() : signInWithGoogle());
      setSignInOpen(false);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (
        code !== "auth/popup-closed-by-user" &&
        code !== "auth/cancelled-popup-request"
      )
        setAuthError(
          code === "auth/account-exists-with-different-credential"
            ? "An account already uses this email. Sign in with the provider you used before to access your existing workspace."
            : code === "auth/popup-blocked"
              ? "Your browser blocked the sign-in window. Allow pop-ups for this site and try again."
              : (e as Error).message,
        );
    } finally {
      setAuthBusy(false);
    }
  };
  const logout = async () => {
    setAuthError("");
    if (actions.dirty && !(await actions.flushSave())) {
      setAuthError(
        "Could not save your changes. Export or retry before signing out.",
      );
      return;
    }
    try {
      if (user) await disableBrowserPush();
      if (user) await signOutUser();
      goHome();
    } catch (e) {
      setAuthError((e as Error).message);
    }
  };
  const loading = (
    <div className="app-loading" role="status">
      <img
        className="workspace-brandmark"
        src="/favicon.svg"
        alt=""
        width="35"
        height="35"
      />
      <strong>Preparing your workspace…</strong>
    </div>
  );
  if (!authReady) return loading;
  if (!actions.ready)
    return actions.error ? (
      <div className="recovery-page">
        <h1>Workspace needs attention</h1>
        <p role="alert">{actions.error}</p>
        <p>
          Loading failed; editing and saving are blocked to protect your data.
        </p>
        <button className="button button-primary" onClick={actions.retryLoad}>
          Retry loading
        </button>
        <button
          className="button button-secondary"
          onClick={() => {
            try {
              actions.exportData();
            } catch (e) {
              setAuthError((e as Error).message);
            }
          }}
        >
          Export local backup
        </button>
        <button
          className="button button-secondary"
          onClick={() => {
            if (
              confirm(
                "Export your backup first. Discard local recovery data and reload the workspace?",
              )
            )
              actions.reloadCloud();
          }}
        >
          Discard local recovery and reload
        </button>
        {authError && <p role="alert">{authError}</p>}
      </div>
    ) : (
      loading
    );
  const displayName = user?.displayName || "Local learner",
    props = {
      onSignIn: isFirebaseConfigured ? openSignIn : undefined,
      state: actions.state,
      actions,
      searchQuery,
      onNavigate: navigate,
      onSelectSubject: select,
      displayName,
    };
  const page =
    route.page === "overview" ? (
      <DashboardPage {...props} />
    ) : route.page === "subjects" ? (
      <SubjectsPage {...props} />
    ) : route.page === "subject" ? (
      <SubjectDetailPage key={route.id} {...props} subjectId={route.id} />
    ) : route.page === "planner" ? (
      <PlannerPage
        key={route.id}
        {...props}
        initialDay={validDate(route.id) ? route.id : undefined}
      />
    ) : route.page === "calendar" ? (
      <CalendarPage {...props} onOpenDay={(day) => navigate("planner", day)} />
    ) : route.page === "analytics" ? (
      <AnalyticsPage {...props} />
    ) : route.page === "coach" ? (
      <CoachPage key={actions.scope} {...props} />
    ) : (
      <SettingsPage key={actions.scope} {...props} />
    );
  return (
    <Suspense fallback={loading}>
      {experience === "landing" ? (
        <LandingPage
          onStart={openWorkspace}
          onSignIn={openSignIn}
          onExplore={enter}
          startBusy={authBusy}
        />
      ) : experience === "onboarding" ? (
        <Onboarding
          key={actions.scope}
          actions={actions}
          onComplete={enter}
          onExit={goHome}
        />
      ) : (
        <AppShell
          activePage={route.page}
          pageDetail={route.id}
          onNavigate={navigate}
          onSelectSubject={select}
          onLogout={() => void logout()}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          actions={actions}
          user={user}
        >
          {page}
        </AppShell>
      )}
      <SignInDialog
        open={signInOpen}
        returnFocus={signInTrigger}
        onClose={() => {
          setSignInOpen(false);
          setAuthError("");
        }}
        configured={isFirebaseConfigured}
        busy={authBusy}
        error={authError}
        onSignIn={(provider) => void signIn(provider)}
        onContinueLocally={
          experience === "landing"
            ? () => {
                setSignInOpen(false);
                openWorkspace();
              }
            : undefined
        }
      />
      {authError && !signInOpen && (
        <div className="auth-feedback is-visible" role="alert">
          {authError}
        </div>
      )}
    </Suspense>
  );
}
