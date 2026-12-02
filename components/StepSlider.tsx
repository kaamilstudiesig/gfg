"use client";

import { useState } from "react";

type Props = { label: string; min: number; max: number; value: number; prefix: string; width: number; height: number };

// An ipywidgets-style IntSlider. Each position shows the figure the program drew for that step.
export default function StepSlider({ label, min, max, value, prefix, width, height }: Props) {
  const [step, setStep] = useState(value);
  return (
    <div className="ipy-slider-wrap">
      <label className="ipy-slider">
        <span className="ipy-desc">{label}</span>
        <input
          type="range"
          min={min}
          max={max}
          value={step}
          onChange={(e) => setStep(Number(e.target.value))}
          aria-valuetext={`${label} ${step} of ${max}`}
        />
        <output className="ipy-readout">{step}</output>
      </label>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, figure drawn by the program */}
      <img src={`${prefix}${step}.png`} width={width} height={height} alt={`Search tree at ${label.toLowerCase()} ${step}`} />
    </div>
  );
}
