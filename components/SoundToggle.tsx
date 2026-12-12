"use client";

import { useEffect, useSyncExternalStore } from "react";
import { audio } from "@/lib/sound";

/** Nav button that turns the generative soundtrack on and off. */
export default function SoundToggle() {
  const on = useSyncExternalStore(audio.subscribe, audio.getSnapshot, () => false);

  useEffect(() => audio.init(), []);

  return (
    <button
      type="button"
      data-sound-toggle
      className={`btn small snd${on ? " on" : ""}`}
      aria-pressed={on}
      aria-label="Ambient soundtrack"
      onClick={() => audio.toggle()}
    >
      <span className="eq" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="snd-l">Sound {on ? "on" : "off"}</span>
    </button>
  );
}
