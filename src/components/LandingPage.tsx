import { useEffect, useRef, useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { motion, type Variants } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CircleCheck,
  Menu,
  Plus,
} from "lucide-react";
import studyNotebook from "../assets/study-notebook.webp";
import { useMotionPreference } from "../hooks/useMotionPreference";
import WorkspacePreview from "./WorkspacePreview";
import "../styles/marketing.css";

const steps = [
  {
    id: "syllabus",
    icon: BookOpen,
    title: "Add your syllabus",
    heading: "Turn a syllabus into topics",
    copy: "Add topics by hand or import a syllabus. Set an estimate for each topic before building your week.",
    example: {
      title: "Operating Systems",
      rows: [
        ["CPU scheduling", "45 min"],
        ["Memory management", "50 min"],
        ["Process synchronisation", "40 min"],
      ],
    },
  },
  {
    id: "schedule",
    icon: CalendarDays,
    title: "Set your study hours",
    heading: "Give each session a time",
    copy: "Choose your exam dates and available hours. Move study sessions around as your week changes.",
    example: {
      title: "Study sessions",
      rows: [
        ["Monday · 18:30", "45 min"],
        ["Wednesday · 19:00", "50 min"],
        ["Friday · 18:30", "40 min"],
      ],
    },
  },
  {
    id: "progress",
    icon: CircleCheck,
    title: "Track your progress",
    heading: "See what still needs work",
    copy: "Log your sessions and mark topics complete to see what still needs attention before an exam.",
    example: {
      title: "Topic progress",
      rows: [
        ["CPU scheduling", "Complete"],
        ["Memory management", "In progress"],
        ["Process synchronisation", "Not started"],
      ],
    },
  },
];

const heroCopy: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.075 } },
};

const entrance: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const questions = [
  [
    "Can I plan without an account?",
    "Yes. You can plan and save your work in this browser. When cloud services are available, sign in with Google or GitHub to use a private cloud workspace.",
  ],
  [
    "Can I change a generated plan?",
    "Yes. Edit subjects, topics, priorities, and study sessions. The planner also shows the work that won’t fit before an exam.",
  ],
  [
    "How do AI and reminders work?",
    "AI extraction and coaching use Gemini when the service is available. To receive email or push reminders, connect a cloud account and opt in under Settings. Delivery also depends on the configured provider.",
  ],
  [
    "Are subscriptions required?",
    "Manual planning is available for free. When billing is enabled, you can see subscription pricing and paid features in Settings.",
  ],
];

function Wordmark() {
  return (
    <a className="saas-wordmark" href="#top">
      <img src="/favicon.svg" width="32" height="32" alt="" />
      Syllabus AI
    </a>
  );
}

export default function LandingPage({
  onStart,
  onSignIn,
  onExplore,
  startBusy = false,
}: {
  onStart: () => void;
  onSignIn: () => void;
  onExplore: () => void;
  startBusy?: boolean;
}) {
  const [menu, setMenu] = useState(false);
  const reduced = useMotionPreference();
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menu) return;
    const dismiss = (event: Event) => {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setMenu(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        trigger.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 741px)");
    const onResize = () => setMenu(false);
    desktop.addEventListener("change", onResize);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      desktop.removeEventListener("change", onResize);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [menu]);

  return (
    <div className="saas-site" id="top">
      <a className="skip-link" href="#landing-content">
        Skip to content
      </a>
      <header className="saas-header" ref={header}>
        <Wordmark />
        <button
          className="saas-menu button button-quiet"
          ref={trigger}
          aria-expanded={menu}
          aria-controls="website-navigation"
          onClick={() => setMenu(!menu)}
        >
          <Menu size={17} aria-hidden="true" />
          Menu
        </button>
        <nav
          id="website-navigation"
          aria-label="Website navigation"
          className={
            menu
              ? "saas-nav is-open motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
              : "saas-nav"
          }
        >
          <a href="#product" onClick={() => setMenu(false)}>
            Sample week
          </a>
          <a href="#workflow" onClick={() => setMenu(false)}>
            How it works
          </a>
          <a href="#faq" onClick={() => setMenu(false)}>
            Questions
          </a>
        </nav>
        <button
          className="button button-secondary saas-sign-in"
          disabled={startBusy}
          onClick={() => {
            setMenu(false);
            onSignIn();
          }}
        >
          {startBusy ? "Connecting…" : "Sign in"}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </header>
      <main id="landing-content" tabIndex={-1}>
        <section className="saas-hero" aria-labelledby="intro-title">
          <motion.div
            className="saas-hero-copy"
            variants={heroCopy}
            initial={reduced ? false : "hidden"}
            animate="visible"
          >
            <motion.h1 id="intro-title" variants={entrance}>
              Your syllabus.
              <br />
              <em>On schedule.</em>
            </motion.h1>
            <motion.p className="saas-intro-copy" variants={entrance}>
              Build a study week around your exam dates and the hours you actually have.
              Open your plan and see what to work on next.
            </motion.p>
            <motion.div className="saas-hero-actions" variants={entrance}>
              <button
                className="button button-primary button-large"
                onClick={onStart}
                disabled={startBusy}
              >
                {startBusy ? "Connecting…" : "Start planning free"}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <a className="saas-explore saas-try-sample" href="#product">
                Try the sample <ArrowDown size={16} aria-hidden="true" />
              </a>
            </motion.div>
            <motion.p className="saas-hero-note" variants={entrance}>
              Free to plan in your browser.
            </motion.p>
          </motion.div>
          <motion.div
            id="product"
            className="saas-hero-visual"
            tabIndex={-1}
            variants={entrance}
            initial={reduced ? false : "hidden"}
            animate="visible"
          >
            <div className="saas-hero-art" aria-hidden="true">
              <img
                className="saas-hero-image"
                src={studyNotebook}
                alt=""
                width="1160"
                height="1120"
                fetchPriority="high"
              />
            </div>
            <WorkspacePreview onExplore={onExplore} />
          </motion.div>
        </section>

        <section
          id="workflow"
          className="saas-workflow"
          tabIndex={-1}
          aria-labelledby="workflow-title"
        >
          <div className="saas-section-heading">
            <h2 id="workflow-title">From syllabus to study plan</h2>
          </div>
          <Tabs.Root
            className="saas-walkthrough"
            defaultValue="syllabus"
            orientation="vertical"
          >
            <Tabs.List className="saas-step-list" aria-label="Study planning steps">
              {steps.map(({ id, icon: Icon, title }) => (
                <Tabs.Tab key={id} value={id} className="saas-step-tab">
                  <span className="workflow-icon">
                    <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  {title}
                  <ArrowRight
                    className="workflow-arrow"
                    size={16}
                    aria-hidden="true"
                  />
                </Tabs.Tab>
              ))}
            </Tabs.List>
            {steps.map(({ id, heading, copy, example }) => (
              <Tabs.Panel
                key={id}
                value={id}
                className="saas-step-panel"
                data-step={id}
              >
                <div className="saas-step-copy">
                  <h3>{heading}</h3>
                  <p>{copy}</p>
                </div>
                <div className="saas-step-example">
                  <strong>{example.title}</strong>
                  <ul aria-label={"Example " + example.title}>
                    {example.rows.map(([label, detail]) => (
                      <li key={label}>
                        <span>{label}</span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Tabs.Panel>
            ))}
          </Tabs.Root>
        </section>

        <section
          id="faq"
          className="saas-faq"
          tabIndex={-1}
          aria-labelledby="faq-title"
        >
          <h2 id="faq-title">Common questions</h2>
          <div className="saas-faq-list">
            {questions.map(([question, answer]) => (
              <details key={question} name="landing-faq">
                <summary>
                  {question}
                  <Plus size={18} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="saas-start" aria-labelledby="start-title">
          <div>
            <h2 id="start-title">Plan your first week</h2>
            <p>
              Start with a subject, an exam date, and the hours you can set
              aside.
            </p>
          </div>
          <button
            className="button button-primary button-large"
            onClick={onStart}
            disabled={startBusy}
          >
            Create your workspace
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </section>
      </main>
      <footer className="saas-footer">
        <Wordmark />
        <div className="saas-legal">
          <details id="privacy">
            <summary>Privacy and storage</summary>
            <p>
              Local study data and conversations stay in this browser. Signed-in
              workspaces are stored in Firebase. AI features send the documents,
              messages, and study context you choose to Gemini. Optional billing
              uses Stripe. Email and push use your chosen delivery settings.
              Store exported backups somewhere private.
            </p>
          </details>
          <details id="terms">
            <summary>Using your study plan</summary>
            <p>
              Review AI estimates and advice, keep backups, and check your
              deadlines and reminder settings. Delivery depends on your browser
              and providers. A study plan cannot guarantee exam results.
            </p>
          </details>
          <span>© 2026 Syllabus AI</span>
        </div>
      </footer>
    </div>
  );
}
