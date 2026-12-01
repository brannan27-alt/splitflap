/**
 * Split-Flap Panel — a CSS-3D recreation of Solari-style departure boards.
 * Built by Cody Shanley · https://codyshanley.com/playground/split-flap?utm_source=github&utm_medium=attribution&utm_campaign=split-flap
 * MIT licensed. Free to use, modify, and redistribute.
 */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  SPLITFLAP_ALPHABET,
  SplitFlapSlat,
  computeFlipCount,
} from "./split-flap-slat";

interface Props {
  words: string[];
  /**
   * If set, on mount the slats render already showing a random word from the pool
   * (excluding this anchor) and immediately begin flipping toward the anchor.
   * After the anchor lands, subsequent picks are random from the pool excluding
   * both the anchor and the currently-shown word (no consecutive repeats).
   */
  anchorWord?: string;
  slotCount?: number;
  holdMs?: number;
  stepMs?: number;
  slotStaggerMs?: number;
  startDelayMs?: number;
  initialOffset?: number;
  onFlip?: () => void;
  size?: "default" | "xl" | "compact" | "hero";
  /** When this number changes, advance immediately to a new word. */
  refreshSignal?: number;
  /** When false, the display flips once on mount (random → anchor) and stops. Default true. */
  autoRotate?: boolean;
}

const FLIP_BREATH_MS = 18;

function padToSlots(word: string, slotCount: number): string[] {
  const upper = word.toUpperCase();
  const chars: string[] = [];
  for (let i = 0; i < slotCount; i++) chars.push(upper[i] ?? " ");
  return chars;
}

function getInitialLetters(word: string, slotCount: number, offset: number): string[] {
  return padToSlots(word, slotCount).map((letter) => {
    const targetIndex = SPLITFLAP_ALPHABET.indexOf(letter);
    if (targetIndex < 0) return " ";
    const distance = offset % SPLITFLAP_ALPHABET.length;
    return SPLITFLAP_ALPHABET[
      (targetIndex - distance + SPLITFLAP_ALPHABET.length) % SPLITFLAP_ALPHABET.length
    ];
  });
}

function pickRandomExcluding(pool: string[], exclude: string[]): string {
  const filtered = pool.filter((w) => !exclude.includes(w));
  if (filtered.length === 0) return pool[0] ?? "";
  return filtered[Math.floor(Math.random() * filtered.length)];
}

/** Returns a fresh Fisher-Yates-shuffled copy of `pool`. If `avoidFirst` is
 *  supplied and it ends up at index 0, swap it with index 1 so we don't show
 *  the same word twice in a row at the cycle boundary. */
function shuffleCycle(pool: string[], avoidFirst: string | null): string[] {
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirst && arr.length > 1 && arr[0] === avoidFirst) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function SplitFlapDisplay({
  words,
  anchorWord,
  slotCount = 8,
  holdMs = 3000,
  stepMs = 110,
  slotStaggerMs = 40,
  startDelayMs = 0,
  initialOffset,
  onFlip,
  size = "default",
  refreshSignal,
  autoRotate = true,
}: Props) {
  const [currentWord, setCurrentWord] = useState<string>("");
  const prevRefreshSignalRef = useRef<number | undefined>(refreshSignal);
  const [initialLetters, setInitialLetters] = useState<string[]>(() => Array(slotCount).fill(" "));
  const previousLettersRef = useRef<string[]>(Array(slotCount).fill(" "));
  const initializedRef = useRef(false);
  const cycleQueueRef = useRef<string[]>([]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    if (anchorWord) {
      const randomFirst = pickRandomExcluding(words, [anchorWord]);
      const seeded = padToSlots(randomFirst, slotCount);
      setInitialLetters(seeded);
      previousLettersRef.current = seeded;
      setCurrentWord(anchorWord);
    } else {
      const targetWord = words[0] ?? "";
      if (initialOffset !== undefined) {
        const seeded = getInitialLetters(targetWord, slotCount, initialOffset);
        setInitialLetters(seeded);
        previousLettersRef.current = seeded;
      }
      setCurrentWord(targetWord);
    }
  }, [anchorWord, words, slotCount, initialOffset]);

  const targets = useMemo(
    () => (currentWord ? padToSlots(currentWord, slotCount) : Array(slotCount).fill(" ")),
    [currentWord, slotCount],
  );

  useEffect(() => {
    if (!currentWord) return;

    const previous = previousLettersRef.current;
    let longest = 0;
    for (let i = 0; i < slotCount; i++) {
      const dist = computeFlipCount(previous[i] ?? " ", targets[i]);
      const tEnd =
        dist === 0
          ? 0
          : i * slotStaggerMs + dist * stepMs + (dist - 1) * FLIP_BREATH_MS;
      if (tEnd > longest) longest = tEnd;
    }
    longest += 40;
    previousLettersRef.current = targets;

    if (!autoRotate) return;

    const id = setTimeout(() => {
      setCurrentWord(pickNextCycleWord(currentWord));
    }, longest + holdMs);

    return () => clearTimeout(id);
  }, [currentWord, targets, slotCount, slotStaggerMs, stepMs, holdMs, anchorWord, words, autoRotate]);

  useEffect(() => {
    if (refreshSignal === prevRefreshSignalRef.current) return;
    prevRefreshSignalRef.current = refreshSignal;
    if (!currentWord) return;
    setCurrentWord(pickNextCycleWord(currentWord));
  }, [refreshSignal, currentWord, anchorWord, words]);

  function pickNextCycleWord(current: string): string {
    if (!anchorWord) {
      const idx = words.indexOf(current);
      return words[(idx + 1) % words.length];
    }
    const pool = words.filter((w) => w !== anchorWord);
    if (pool.length === 0) return anchorWord;
    if (cycleQueueRef.current.length === 0) {
      cycleQueueRef.current = shuffleCycle(pool, current);
    }
    return cycleQueueRef.current.shift() ?? pool[0];
  }

  const spokenWord = currentWord.toLowerCase();

  return (
    <span
      className="splitflap-display"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <span
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
        }}
      >
        {spokenWord}
      </span>
      {targets.map((target, i) => (
        <SplitFlapSlat
          key={`${initialLetters[i]}-${i}`}
          target={target}
          initialCurrent={initialLetters[i]}
          stepMs={stepMs}
          startDelayMs={startDelayMs + i * slotStaggerMs}
          minFlips={1}
          onFlip={onFlip}
          size={size}
        />
      ))}
    </span>
  );
}
