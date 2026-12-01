/**
 * Split-Flap Panel — a CSS-3D recreation of Solari-style departure boards.
 * Built by Cody Shanley · https://codyshanley.com/playground/split-flap?utm_source=github&utm_medium=attribution&utm_campaign=split-flap
 * MIT licensed. Free to use, modify, and redistribute.
 */
"use client";

import { useEffect, useRef, useState } from "react";

export const SPLITFLAP_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.$+% ";

function getLetterClassName(letter: string): string {
  const colorClass = /^[0-9]$/.test(letter)
    ? "splitflap-letter--numeric"
    : "splitflap-letter--accent";
  const widthClass = /[%$+MW]/.test(letter) ? " splitflap-letter--wide" : "";
  return `splitflap-letter ${colorClass}${widthClass}`;
}

function nextChar(c: string): string {
  const i = SPLITFLAP_ALPHABET.indexOf(c);
  return SPLITFLAP_ALPHABET[(i + 1) % SPLITFLAP_ALPHABET.length];
}

/** Forward-only distance from `from` to `to` on the one-way alphabet chain.
 *  Matches real Solari mechanism: X -> D = 8 (via Y,Z,blank,A,B,C,D), not 6. */
export function computeFlipCount(from: string, to: string): number {
  const a = SPLITFLAP_ALPHABET.indexOf(from);
  const b = SPLITFLAP_ALPHABET.indexOf(to);
  if (a < 0 || b < 0) return 0;
  return (b - a + SPLITFLAP_ALPHABET.length) % SPLITFLAP_ALPHABET.length;
}

interface Props {
  target: string;
  stepMs?: number;
  startDelayMs?: number;
  minFlips?: number;
  onFlip?: () => void;
  size?: "default" | "xl" | "compact" | "hero";
  /** Freeze the slat in a mid-flip pose for visual inspection. Disables animation. */
  frozenMidFlip?: boolean;
  /** Debug: override the letters shown. Useful for static reference slats. */
  staticLetter?: string;
  /** Letter to display as the initial state without animation. Read once at mount. */
  initialCurrent?: string;
}

export function SplitFlapSlat({
  target,
  stepMs = 110,
  startDelayMs = 0,
  minFlips = 1,
  onFlip,
  size = "default",
  frozenMidFlip = false,
  staticLetter,
  initialCurrent,
}: Props) {
  const [current, setCurrent] = useState<string>(staticLetter ?? initialCurrent ?? " ");
  const [next, setNext] = useState<string | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const currentRef = useRef(current);

  useEffect(() => {
    currentRef.current = current;
  }, [current]);

  useEffect(() => {
    if (staticLetter !== undefined || frozenMidFlip) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setCurrent(target);
      return;
    }

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const flipsNeeded = () => {
      const from = SPLITFLAP_ALPHABET.indexOf(currentRef.current);
      const to = SPLITFLAP_ALPHABET.indexOf(target);
      if (from < 0 || to < 0) return 0;
      let dist = (to - from + SPLITFLAP_ALPHABET.length) % SPLITFLAP_ALPHABET.length;
      if (dist === 0) return 0;
      if (dist < minFlips) dist += SPLITFLAP_ALPHABET.length;
      return dist;
    };

    const runFlip = (remaining: number) => {
      if (cancelled) return;
      if (remaining <= 0) {
        setIsFlipping(false);
        setNext(null);
        return;
      }
      const cur = currentRef.current;
      const nxt = nextChar(cur);
      setNext(nxt);
      setIsFlipping(true);
      onFlip?.();

      const t = setTimeout(() => {
        if (cancelled) return;
        setCurrent(nxt);
        setIsFlipping(false);
        setNext(null);
        const g = setTimeout(() => runFlip(remaining - 1), 18);
        timers.push(g);
      }, stepMs);
      timers.push(t);
    };

    const starter = setTimeout(() => {
      const n = flipsNeeded();
      if (n === 0) return;
      runFlip(n);
    }, startDelayMs);
    timers.push(starter);

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [target, stepMs, startDelayMs, minFlips, onFlip, staticLetter, frozenMidFlip]);

  const displayCurrent = staticLetter ?? current;
  const displayNext = frozenMidFlip ? nextChar(displayCurrent) : next;
  const showFlippers = frozenMidFlip || (isFlipping && displayNext !== null);
  const topLetter =
    showFlippers && displayNext !== null ? displayNext : displayCurrent;

  return (
    <span
      className={`splitflap-slat${
        size === "xl"
          ? " splitflap-slat--xl"
          : size === "compact"
            ? " splitflap-slat--compact"
            : size === "hero"
              ? " splitflap-slat--hero"
              : ""
      }`}
      aria-hidden="true"
    >
      <span className="splitflap-inner">
        <span className="splitflap-half splitflap-half--top">
          <span className={getLetterClassName(topLetter)}>{topLetter}</span>
        </span>
        <span className="splitflap-half splitflap-half--bottom">
          <span className={getLetterClassName(displayCurrent)}>{displayCurrent}</span>
        </span>
        {showFlippers && displayNext !== null && (
          <>
            <span
              className={`splitflap-flipping-top${
                frozenMidFlip ? " splitflap-flipping-top--frozen" : ""
              }`}
              key={`ft-${displayCurrent}-${displayNext}`}
            >
              <span className={getLetterClassName(displayCurrent)}>{displayCurrent}</span>
            </span>
            <span
              className={`splitflap-flipping-bottom${
                frozenMidFlip ? " splitflap-flipping-bottom--frozen" : ""
              }`}
              key={`fb-${displayCurrent}-${displayNext}`}
            >
              <span className={getLetterClassName(displayNext)}>{displayNext}</span>
            </span>
          </>
        )}
      </span>
    </span>
  );
}
