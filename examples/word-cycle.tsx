/**
 * Word cycle — the display auto-rotates through a word list.
 * Each new word is picked from a shuffled-deck cycle so you don't see repeats.
 */
"use client";

import { SplitFlapDisplay } from "../registry/split-flap/split-flap-display";

export default function WordCycleExample() {
  return (
    <SplitFlapDisplay
      words={["DEPARTURES", "ARRIVALS", "BOARDING", "DELAYED", "ON TIME"]}
      anchorWord="DEPARTURES"
      slotCount={10}
      holdMs={2600}
      size="default"
    />
  );
}
