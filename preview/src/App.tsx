import { useCallback, useEffect, useRef, useState } from "react";
import { SplitFlapDisplay } from "../../registry/split-flap/split-flap-display";
import { FlapAudio } from "./flap-audio";

const boardHeading = {
  primary: "DESTINATION: GROWTH",
  secondary: "AFRICAN TRAVEL / 2025",
};

const metrics = [
  {
    id: "revenue-2025",
    label: "REVENUE IN 2025",
    value: "$3.05M",
    supportingText: "Team of one, $140K budget",
  },
  {
    id: "search-quote-requests",
    label: "SEARCH QUOTE REQUESTS",
    value: "6.8X",
    supportingText: "96 to 657, cost per lead down 63%",
  },
  {
    id: "partnership-bookings",
    label: "PARTNERSHIP BOOKINGS",
    value: "$370K+",
    supportingText: "From a $30K co-op marketing investment",
  },
  {
    id: "social-followers",
    label: "SOCIAL FOLLOWERS",
    value: "+871%",
    supportingText: "12,612 to 122,425",
  },
];

const INITIAL_FLIP_OFFSET = 14;
const METRIC_START_STAGGER_MS = 150;
const REPLAY_MESSAGE_TYPE = "splitflap:replay";

function isReplayMessage(data: unknown): boolean {
  return (
    typeof data === "object" &&
    data !== null &&
    "type" in data &&
    data.type === REPLAY_MESSAGE_TYPE
  );
}

export default function App() {
  const [animationKey, setAnimationKey] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [audioMessage, setAudioMessage] = useState("");
  const boardRef = useRef<HTMLElement | null>(null);
  const hasStartedRef = useRef(false);
  const soundEnabledRef = useRef(false);
  const audioRequestRef = useRef(0);
  const audioRef = useRef<FlapAudio | null>(null);

  const startInitialAnimation = useCallback(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    setHasStarted(true);
    setAnimationKey((key) => key + 1);
  }, []);

  const replayAnimation = useCallback(() => {
    hasStartedRef.current = true;
    setHasStarted(true);
    setAnimationKey((key) => key + 1);
  }, []);

  const playFlipSound = useCallback(() => {
    audioRef.current?.playFlip();
  }, []);

  const toggleSound = useCallback(async () => {
    const audio = (audioRef.current ??= new FlapAudio());
    const nextEnabled = !soundEnabledRef.current;
    soundEnabledRef.current = nextEnabled;
    setSoundEnabled(nextEnabled);
    setAudioMessage("");

    const requestId = ++audioRequestRef.current;
    if (!nextEnabled) {
      audio.mute();
      return;
    }

    const enabled = await audio.enable();
    if (requestId !== audioRequestRef.current || enabled) return;

    soundEnabledRef.current = false;
    setSoundEnabled(false);
    setAudioMessage("Split-flap audio is unavailable in this browser.");
  }, []);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;

    if (!("IntersectionObserver" in window)) {
      startInitialAnimation();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (hasStartedRef.current) {
          observer.disconnect();
          return;
        }
        if (entry?.isIntersecting && entry.intersectionRatio >= 0.4) {
          startInitialAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );

    observer.observe(board);
    return () => observer.disconnect();
  }, [startInitialAnimation]);

  useEffect(() => {
    const handleParentMessage = (event: MessageEvent<unknown>) => {
      if (
        window.parent !== window &&
        event.source === window.parent &&
        isReplayMessage(event.data)
      ) {
        replayAnimation();
      }
    };

    window.addEventListener("message", handleParentMessage);
    return () => window.removeEventListener("message", handleParentMessage);
  }, [replayAnimation]);

  useEffect(
    () => () => {
      audioRef.current?.dispose();
    },
    [],
  );

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const initialOffset =
    hasStarted && !prefersReducedMotion ? INITIAL_FLIP_OFFSET : 0;

  return (
    <main className="page-shell">
      <section className="results-section" aria-label="Marketing results">
        <section
          className="results-board"
          ref={boardRef}
          aria-label="African travel marketing results"
        >
          <header className="board-heading">
            <p className="board-title">{boardHeading.primary}</p>
            <p className="board-destination">{boardHeading.secondary}</p>
          </header>

          <div className="metrics-grid">
            {metrics.map((metric, index) => (
              <section
                className="metric-panel"
                key={metric.id}
                aria-label={metric.label}
              >
                <p className="metric-label">{metric.label}</p>
                <span className="sr-only">{metric.value}</span>
                <div className="metric-value" aria-hidden="true">
                  <SplitFlapDisplay
                    key={`${metric.id}-${animationKey}`}
                    words={[metric.value]}
                    slotCount={metric.value.length}
                    size="default"
                    autoRotate={false}
                    initialOffset={initialOffset}
                    startDelayMs={index * METRIC_START_STAGGER_MS}
                    slotStaggerMs={18}
                    stepMs={110}
                    onFlip={playFlipSound}
                  />
                </div>
                <p className="metric-supporting-text">{metric.supportingText}</p>
              </section>
            ))}
          </div>

          <footer className="board-footer">
            <span>DIRECT-TO-CONSUMER RESULTS</span>
            <div className="board-controls">
              <button
                className="replay-button"
                type="button"
                aria-label="Replay all four metric animations"
                onClick={replayAnimation}
              >
                <span aria-hidden="true">↻</span>
                Replay
              </button>
              <button
                className="sound-button"
                type="button"
                aria-label={
                  soundEnabled
                    ? "Mute split-flap sounds"
                    : "Enable split-flap sounds"
                }
                aria-pressed={soundEnabled}
                onClick={() => void toggleSound()}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 10v4h3l4 3V7l-4 3H4Z" />
                  {soundEnabled ? (
                    <>
                      <path d="M15 9a5 5 0 0 1 0 6" />
                      <path d="M17.5 6.5a9 9 0 0 1 0 11" />
                    </>
                  ) : (
                    <>
                      <path d="m16 9 5 6" />
                      <path d="m21 9-5 6" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </footer>
          <span className="sr-only" aria-live="polite">
            {audioMessage}
          </span>
        </section>
      </section>
    </main>
  );
}
