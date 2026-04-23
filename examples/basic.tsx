/**
 * Basic — a single slat flipping to a target letter.
 *
 * Don't forget to import the CSS once in your app:
 *   import "@/styles/split-flap.css";
 */
"use client";

import { useEffect, useState } from "react";
import { SplitFlapSlat, SPLITFLAP_ALPHABET } from "../registry/split-flap/split-flap-slat";

export default function BasicExample() {
  const [target, setTarget] = useState("A");

  useEffect(() => {
    const id = setInterval(() => {
      setTarget((t) => {
        const i = SPLITFLAP_ALPHABET.indexOf(t);
        return SPLITFLAP_ALPHABET[(i + 1) % SPLITFLAP_ALPHABET.length];
      });
    }, 900);
    return () => clearInterval(id);
  }, []);

  return <SplitFlapSlat target={target} size="xl" />;
}
