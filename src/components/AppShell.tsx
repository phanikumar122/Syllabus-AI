import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { motion } from "framer-motion";
import {
  Bell,
  BookOpen,
  CalendarDays,
  CalendarRange,
  ChartColumn,
  LayoutDashboard,
  Menu,
  MessagesSquare,
  Search,
  Settings2,
} from "lucide-react";
import type { DemoActions } from "../hooks/useDemoState";
import { useMotionPreference } from "../hooks/useMotionPreference";
import type { PageId } from "../types";
import type { User } from "../lib/firebase";
import { todayKey } from "../domain/workspace";
const pages = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "subjects", label: "My Subjects", icon: BookOpen },
  { id: "planner", label: "Study Planner", icon: CalendarRange },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "analytics", label: "Analytics", icon: ChartColumn },
  { id: "coach", label: "AI Coach", icon: MessagesSquare },
  { id: "settings", label: "Settings", icon: Settings2 },
] as const;
export default function AppShell({
  children,
  activePage,
  pageDetail,
  onNavigate,
  onSelectSubject,
  onLogout,
  searchQuery,
  setSearchQuery,
  actions,
  user,
}: {
  children: ReactNode;
  activePage: PageId;
  pageDetail: string | null;
  onNavigate: (p: PageId) => void;
  onSelectSubject: (id: string) => void;
  onLogout: () => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  actions: DemoActions;
  user: User | null;
}) {
  const [mobile, setMobile] = useState(false),
    [reminders, setReminders] = useState(false);
  const reduced = useMotionPreference();
  const search = useRef<HTMLInputElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    content.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [activePage, pageDetail]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
      }
      if (e.key === "Escape") {
        setSearchQuery("");
        setMobile(false);
        setReminders(false);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [setSearchQuery]);
  const go = (p: PageId) => {
    onNavigate(p);
    setMobile(false);
  };
  const name = user?.displayName || "Local learner";
  const today = todayKey();
  const nextExam = actions.state.subjects
    .filter((subject) => subject.examDate >= today)
    .sort((a, b) => a.examDate.localeCompare(b.examDate))[0];
  const nav = (
    <>
      <button className="brand-lockup" onClick={() => go("overview")}>
        <img
          className="workspace-brandmark"
          src="/favicon.svg"
          alt=""
          width="35"
          height="35"
        />
        <span>
          <strong>Syllabus AI</strong>
          <small>Study workspace</small>
        </span>
      </button>
      <span className="sidebar-section-label">Workspace</span>
      <nav aria-label="Main navigation">
        {pages.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`sidebar-link ${activePage === id || (id === "subjects" && activePage === "subject") ? "is-active" : ""}`}
            aria-current={
              activePage === id ||
              (id === "subjects" && activePage === "subject")
                ? "page"
                : undefined
            }
            onClick={() => go(id)}
          >
            <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-spacer" />
      {nextExam && (
        <button
          className="sidebar-exam"
          onClick={() => {
            onSelectSubject(nextExam.id);
            setMobile(false);
          }}
        >
          <span>Next exam</span>
          <time dateTime={nextExam.examDate}>
            {new Date(`${nextExam.examDate}T12:00:00`).toLocaleDateString(
              undefined,
              { month: "short", day: "numeric" },
            )}
          </time>
          <strong>{nextExam.name}</strong>
        </button>
      )}
      <div className="sidebar-footer">
        <div className="sidebar-profile">
          <span className="avatar" aria-hidden="true">
            {name.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <strong>{name}</strong>
            <small>
              {actions.isCloud
                ? actions.syncStatus === "saving"
                  ? "Saving changes…"
                  : actions.dirty
                    ? "Unsent changes"
                    : "Cloud workspace"
                : "Saved in this browser"}
            </small>
          </div>
        </div>
        <button
          className="utility-button"
          aria-label={user ? "Sign out" : "Exit demo"}
          onClick={onLogout}
        >
          {user ? "Sign out" : "Exit"}
        </button>
      </div>
    </>
  );
  const upcoming = actions.state.preferences.notifications
    ? actions.state.sessions
        .filter(
          (s) =>
            s.status === "planned" &&
            `${s.date}T${s.start}` >=
              `${todayKey()}T${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`,
        )
        .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
        .slice(0, 5)
    : [];
  const results = searchQuery.trim()
    ? actions.state.subjects
        .filter((s) =>
          `${s.name} ${s.topics.map((t) => t.title).join(" ")}`
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
        )
        .slice(0, 8)
    : [];
  return (
    <div className="app-frame">
      <a
        className="skip-link"
        href="#workspace-content"
        onClick={(event) => {
          event.preventDefault();
          content.current?.focus();
        }}
      >
        Skip to content
      </a>
      <aside className="app-sidebar">{nav}</aside>
      <Dialog.Root open={mobile} onOpenChange={setMobile}>
        <Dialog.Portal>
          <Dialog.Backdrop className="modal-backdrop" />
          <Dialog.Popup className="mobile-navigation">
            <Dialog.Title className="sr-only">
              Workspace navigation
            </Dialog.Title>
            <Dialog.Close
              className="utility-button"
              aria-label="Close navigation"
            >
              Close
            </Dialog.Close>
            {nav}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      <main className="app-main">
        <header className="app-topbar">
          <div className="topbar-leading">
            <button
              className="utility-button mobile-menu-button"
              onClick={() => setMobile(true)}
              aria-label="Open navigation"
              aria-expanded={mobile}
            >
              <Menu size={17} aria-hidden="true" />
              Menu
            </button>
            <span className="breadcrumb">
              Workspace /{" "}
              <strong>
                {pages.find((p) => p.id === activePage)?.label || "Subject"}
              </strong>
            </span>
          </div>
          <div className="topbar-actions">
            <div className="search-container">
              <label className="topbar-search">
                <Search size={17} strokeWidth={1.75} aria-hidden="true" />
                <input
                  ref={search}
                  aria-label="Search subjects and topics"
                  placeholder="Search topics"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <kbd>Ctrl K</kbd>
              </label>
              {searchQuery && (
                <div className="search-results">
                  <strong>Matching subjects</strong>
                  {results.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        onSelectSubject(s.id);
                        setSearchQuery("");
                      }}
                    >
                      {s.name}
                      <small>
                        {
                          s.topics.filter((t) =>
                            t.title
                              .toLowerCase()
                              .includes(searchQuery.toLowerCase()),
                          ).length
                        }{" "}
                        matching topics
                      </small>
                    </button>
                  ))}
                  {!results.length && <p>No matches found.</p>}
                  <button
                    className="text-button"
                    onClick={() => setSearchQuery("")}
                  >
                    Clear search
                  </button>
                </div>
              )}
            </div>
            <button
              className="utility-button topbar-reminders"
              aria-label="Open reminders"
              aria-expanded={reminders}
              onClick={() => setReminders(true)}
            >
              <Bell size={17} strokeWidth={1.75} aria-hidden="true" />
              Reminders
            </button>
            <span className="workspace-mode">
              {actions.isCloud ? "Cloud" : "Local"}
            </span>
          </div>
        </header>
        {actions.error && (
          <div className="sync-banner" role="alert">
            <p>{actions.error}</p>
            <button
              className="button button-secondary"
              onClick={actions.retrySave}
            >
              Retry save
            </button>
            <button
              className="button button-secondary"
              onClick={() => actions.exportData()}
            >
              Export local edits
            </button>
            <button className="text-button" onClick={() => go("settings")}>
              Manage recovery
            </button>
          </div>
        )}
        <div
          id="workspace-content"
          ref={content}
          className="app-content"
          tabIndex={-1}
        >
          <motion.div
            key={`${activePage}/${pageDetail ?? ""}`}
            className="workspace-page-transition"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduced ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {children}
          </motion.div>
        </div>
      </main>
      <Dialog.Root open={reminders} onOpenChange={setReminders}>
        <Dialog.Portal>
          <Dialog.Backdrop className="modal-backdrop" />
          <Dialog.Popup className="modal-card">
            <div className="modal-heading">
              <div>
                <Dialog.Title>Upcoming study sessions</Dialog.Title>
                <Dialog.Description>
                  Reminders appear while the app is open.
                </Dialog.Description>
              </div>
              <Dialog.Close
                className="utility-button"
                aria-label="Close reminders"
              >
                Close
              </Dialog.Close>
            </div>
            {upcoming.length ? (
              upcoming.map((s) => (
                <button
                  className="reminder-row"
                  key={s.id}
                  onClick={() => {
                    go("planner");
                    setReminders(false);
                  }}
                >
                  <strong>
                    {actions.state.subjects
                      .flatMap((v) => v.topics)
                      .find((t) => t.id === s.topicId)?.title ||
                      "Study session"}
                  </strong>
                  <small>
                    {s.date} · {s.start} · {s.duration} min
                  </small>
                </button>
              ))
            ) : (
              <p>
                {actions.state.preferences.notifications
                  ? "No upcoming planned sessions."
                  : "Enable the reminder panel in Settings to show your next sessions."}
              </p>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
