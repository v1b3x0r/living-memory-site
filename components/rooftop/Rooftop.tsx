"use client";

import { useEffect, useRef, useState } from "react";
import { BASE_PATH } from "../../lib/base-path";
import { skyAt } from "../../lib/sky";
import { mountDigipet } from "./digipet.mjs";
import "./rooftop.css";

const scenery = ["star star-a", "star star-b", "star star-c", "star star-d",
  "star star-e", "star star-f", "star star-g", "star star-h",
  "meteor", "cloud", "satellite", "plant", "ac", "chair", "antenna", "box", "door"];

// Same dusk fallback and local time boundaries as lm-launcher 6be1e3d.
// Recheck after sleep and while reading across a change of light.
export function Rooftop() {
  const track = useRef<HTMLDivElement>(null);
  const [sky, setSky] = useState<ReturnType<typeof skyAt>>("dusk");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const refresh = () => setSky(skyAt(new Date().getHours()));
    refresh();
    const timer = window.setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  // Match the browser chrome to the CSS sky, including after a clock change.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    const previous = meta.content;
    const color = getComputedStyle(document.documentElement).getPropertyValue("--sky-top").trim();
    if (color) meta.content = color;
    return () => { meta.content = previous; };
  }, [sky]);

  useEffect(() => {
    if (!track.current || paused) return;
    const pet = mountDigipet(track.current, {
      imageUrl: BASE_PATH + "/brand/blocky/digipet.png",
    });
    return () => pet.destroy();
  }, [paused]);

  return (
    <div className="rooftop" data-sky={sky} data-paused={paused}>
      <div aria-hidden="true">
        <span className="orb" />
        <span className="skyline" />
        <span className="parapet" />
        {scenery.map(name => <span className={"px " + name} key={name} />)}
        <div ref={track} className="digipet-track">
          {paused && <span className="resting digipet-sprite" style={{backgroundImage: `url(${BASE_PATH}/brand/blocky/digipet.png)`}} />}
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Resume rooftop animation" : "Pause rooftop animation"}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={paused ? "M3 1v14l11-7z" : "M3 2h4v12H3zM9 2h4v12H9z"} />
        </svg>
      </button>
    </div>
  );
}
