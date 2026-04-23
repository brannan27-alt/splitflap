/**
 * Controlled — advance the display on demand using `refreshSignal`.
 * Set `autoRotate={false}` to stop the internal timer and drive transitions
 * entirely from the parent. Incrementing refreshSignal moves to the next word.
 */
"use client";

import { useState } from "react";
import { SplitFlapDisplay } from "../registry/split-flap/split-flap-display";

export default function ControlledExample() {
  const [tick, setTick] = useState(0);

  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <SplitFlapDisplay
        words={["FLIP", "BUZZ", "ZOOM", "NEON", "JAZZ"]}
        slotCount={4}
        size="default"
        autoRotate={false}
        refreshSignal={tick}
      />
      <button type="button" onClick={() => setTick((t) => t + 1)}>
        Next
      </button>
    </div>
  );
}
