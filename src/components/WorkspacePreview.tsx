import { useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Check, RotateCcw } from "lucide-react";
import { useMotionPreference } from "../hooks/useMotionPreference";

const week = [
  { day: "Mon", fullDay: "Monday", date: 16 },
  { day: "Tue", fullDay: "Tuesday", date: 17 },
  { day: "Wed", fullDay: "Wednesday", date: 18 },
  { day: "Thu", fullDay: "Thursday", date: 19 },
  { day: "Fri", fullDay: "Friday", date: 20 },
  { day: "Sat", fullDay: "Saturday", date: 21 },
  { day: "Sun", fullDay: "Sunday", date: 22 },
];

const courses = [
  {
    name: "Operating Systems",
    label: "Systems",
    color: "#3b7465",
    exam: "24 Nov",
    sessions: [
      { title: "CPU scheduling", day: 0, time: "18:30", minutes: 45, progress: 100 },
      { title: "Memory management", day: 2, time: "19:00", minutes: 50, progress: 60 },
      { title: "Process synchronisation", day: 4, time: "18:30", minutes: 40, progress: 0 },
    ],
  },
  {
    name: "Mathematics",
    label: "Math",
    color: "#a45842",
    exam: "28 Nov",
    sessions: [
      { title: "Differentiation", day: 1, time: "17:30", minutes: 40, progress: 100 },
      { title: "Integration", day: 3, time: "18:00", minutes: 55, progress: 40 },
      { title: "Differential equations", day: 5, time: "10:00", minutes: 45, progress: 0 },
    ],
  },
  {
    name: "Databases",
    label: "Databases",
    color: "#527786",
    exam: "30 Nov",
    sessions: [
      { title: "Normalisation", day: 0, time: "16:00", minutes: 35, progress: 100 },
      { title: "SQL queries", day: 3, time: "19:00", minutes: 45, progress: 75 },
      { title: "Transactions", day: 6, time: "11:00", minutes: 50, progress: 0 },
    ],
  },
];

const views = ["Weekly plan", "Topic progress"] as const;

export default function WorkspacePreview({ onExplore }: { onExplore: () => void }) {
  const [subject, setSubject] = useState(0);
  const [view, setView] = useState<(typeof views)[number]>("Weekly plan");
  const [day, setDay] = useState<number | null>(null);
  const [changes, setChanges] = useState<Set<string>>(() => new Set());
  const reduced = useMotionPreference();
  const course = courses[subject];
  const isPlan = view === "Weekly plan";
  const sessions = course.sessions.map((session) => {
    const key = subject + ":" + session.title;
    const progress = changes.has(key) ? (session.progress === 100 ? 0 : 100) : session.progress;
    return { ...session, key, progress };
  });
  const selectedDate = day === null ? null : week[day];
  const visibleSessions =
    day === null ? sessions : sessions.filter((session) => session.day === day);
  const completed = sessions.filter((session) => session.progress === 100).length;

  const toggle = (key: string) => {
    setChanges((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  };

  const reset = () => {
    setSubject(0);
    setView("Weekly plan");
    setDay(null);
    setChanges(new Set());
  };

  return (
    <section
      className="saas-preview"
      aria-label="Interactive sample workspace"
      style={{ "--course-color": course.color } as CSSProperties}
    >
      <header className="preview-header">
        <div>
          <p className="preview-eyebrow">
            <CalendarDays size={15} strokeWidth={1.7} aria-hidden="true" />
            Sample week
          </p>
          <h2>16–22 November</h2>
        </div>
        <button
          type="button"
          className="preview-reset"
          aria-label="Reset sample planner"
          onClick={reset}
        >
          <RotateCcw size={14} aria-hidden="true" /> Reset
        </button>
      </header>

      <div className="preview-library" role="group" aria-label="Sample subjects">
        {courses.map((item, index) => (
          <button
            type="button"
            key={item.name}
            className="preview-course"
            aria-label={"Preview " + item.name}
            aria-pressed={subject === index}
            onClick={() => {
              setSubject(index);
              setDay(null);
            }}
            style={{ "--course-color": item.color } as CSSProperties}
          >
            <span aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>

      <div className="preview-workspace">
        <div className="preview-heading">
          <h3>{course.name}</h3>
          <span>Exam {course.exam}</span>
        </div>
        <div className="preview-view-row">
          <div className="preview-switch" role="group" aria-label="Preview view">
            {views.map((label) => (
              <button
                type="button"
                key={label}
                aria-pressed={view === label}
                onClick={() => setView(label)}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="preview-all-days"
            aria-pressed={day === null}
            onClick={() => setDay(null)}
          >
            All days
          </button>
        </div>
        <div className="preview-days" role="group" aria-label="Filter sample sessions by day">
          {week.map((date, index) => {
            const hasSession = sessions.some((session) => session.day === index);
            return (
              <button
                type="button"
                key={date.day}
                aria-label={
                  date.fullDay + ", " + date.date + " November, " +
                  (hasSession ? "1 session" : "no sessions")
                }
                aria-pressed={day === index}
                data-session={hasSession ? "" : undefined}
                onClick={() => setDay(day === index ? null : index)}
              >
                <span>{date.day}</span>
                <strong>{date.date}</strong>
                <i aria-hidden="true" />
              </button>
            );
          })}
        </div>
        <motion.div
          key={subject + "-" + view + "-" + day}
          className="preview-detail"
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.23, ease: [0.22, 1, 0.36, 1] }}
        >
          {visibleSessions.length ? (
            <ul className={isPlan ? "preview-plan-list" : "preview-topic-list"}>
              {visibleSessions.map((session) => {
                const isComplete = session.progress === 100;
                return (
                  <li key={session.key}>
                    {isPlan && <span className="preview-date">{week[session.day].day}</span>}
                    <div className="preview-session">
                      <strong>{session.title}</strong>
                      <small>
                        {isPlan
                          ? session.time + " · " + session.minutes + " min"
                          : isComplete ? "Complete" : session.progress ? "In progress" : "Not started"}
                      </small>
                    </div>
                    {!isPlan && (
                      <>
                        <span className="preview-progress-track" aria-hidden="true">
                          <motion.i
                            initial={false}
                            animate={{ scaleX: session.progress / 100 }}
                            transition={{ duration: reduced ? 0 : 0.3 }}
                          />
                        </span>
                        <span className="preview-percentage">{session.progress}%</span>
                      </>
                    )}
                    <button
                      type="button"
                      className="preview-check"
                      aria-label={"Mark " + session.title + " complete"}
                      aria-pressed={isComplete}
                      title={isComplete ? "Undo completion" : "Mark complete"}
                      onClick={() => toggle(session.key)}
                    >
                      <Check size={15} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="preview-empty">
              No sessions scheduled {selectedDate ? "on " + selectedDate.fullDay : "this week"}.
            </p>
          )}
        </motion.div>
      </div>
      <footer className="preview-summary">
        <div className="preview-summary-progress">
          <p aria-live="polite">
            <strong>{completed} of {sessions.length}</strong> topics complete
          </p>
          <span className="preview-progress-track" aria-hidden="true">
            <motion.i
              initial={false}
              animate={{ scaleX: completed / sessions.length }}
              transition={{ duration: reduced ? 0 : 0.35 }}
            />
          </span>
        </div>
        <button type="button" className="saas-explore" onClick={onExplore}>
          Explore the dashboard
          <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </footer>
    </section>
  );
}
