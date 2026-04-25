"use client";

import { useState } from "react";

const EXAMPLE_PROMPT = `Hyperrealistic cinematic video of a silver Porsche 911 driving through a mountain road at sunrise.

Environment: alpine road, cold morning mist, pine forest, wet asphalt.
Camera: low-angle tracking shot from front-left quarter, 50mm lens, shallow depth of field.
Lighting: golden sunrise, realistic shadows, volumetric haze.
Motion: smooth stabilized chase-camera, natural tire rotation, subtle suspension movement.
Texture: realistic paint reflections, glass refraction, tire rubber detail, road grit.
Color grade: premium commercial automotive look, high dynamic range, natural contrast.
Avoid: CGI look, cartoon style, warped car geometry, duplicated wheels, unreadable license plate text.`;

type Status = "idle" | "generating" | "done" | "error";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState(8);
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [resolution, setResolution] = useState("1920x1080");
  const [saveToBlob, setSaveToBlob] = useState(false);

  const [status, setStatus] = useState<Status>("idle");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    if (!prompt.trim()) return;
    setStatus("generating");
    setVideoUrl(null);
    setError(null);

    try {
      const res = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          duration,
          aspectRatio,
          resolution,
          saveToBlob,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }

      if (saveToBlob) {
        const data = await res.json();
        setVideoUrl(data.url);
      } else {
        const blob = await res.blob();
        setVideoUrl(URL.createObjectURL(blob));
      }

      setStatus("done");
    } catch (err) {
      setError(String(err));
      setStatus("error");
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center py-16 px-4">
      <div className="w-full max-w-2xl flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">lawrence-bitch</h1>
          <p className="text-zinc-400 mt-1 text-sm">
            Hyperrealistic AI video generator · Veo 3.1
          </p>
        </div>

        {/* Prompt */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-300">Prompt</label>
          <textarea
            rows={8}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your shot..."
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 resize-none focus:outline-none focus:ring-2 focus:ring-zinc-600"
          />
          <button
            onClick={() => setPrompt(EXAMPLE_PROMPT)}
            className="self-start text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Load example prompt →
          </button>
        </div>

        {/* Options */}
        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-400">
              Duration (s)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-600"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-400">
              Aspect Ratio
            </label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-600"
            >
              <option>16:9</option>
              <option>9:16</option>
              <option>1:1</option>
              <option>4:3</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-400">
              Resolution
            </label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-600"
            >
              <option>1920x1080</option>
              <option>1280x720</option>
              <option>3840x2160</option>
            </select>
          </div>
        </div>

        {/* Save to Blob toggle */}
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <div
            onClick={() => setSaveToBlob((v) => !v)}
            className={`w-10 h-5 rounded-full transition-colors ${saveToBlob ? "bg-white" : "bg-zinc-700"} relative`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-zinc-950 transition-transform ${saveToBlob ? "translate-x-5" : "translate-x-0"}`}
            />
          </div>
          <span className="text-sm text-zinc-300">
            Save to Vercel Blob (return public URL)
          </span>
        </label>

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={status === "generating" || !prompt.trim()}
          className="bg-white text-zinc-950 font-semibold rounded-lg px-6 py-3 text-sm hover:bg-zinc-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {status === "generating"
            ? "Generating… (this may take a few minutes)"
            : "Generate Video"}
        </button>

        {/* Status / result */}
        {status === "error" && (
          <div className="bg-red-950 border border-red-800 rounded-lg px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {status === "done" && videoUrl && (
          <div className="flex flex-col gap-3">
            <video
              src={videoUrl}
              controls
              autoPlay
              loop
              className="w-full rounded-xl border border-zinc-800"
            />
            <a
              href={videoUrl}
              download="generated-video.mp4"
              className="self-start text-sm text-zinc-400 hover:text-zinc-200 transition-colors underline underline-offset-2"
            >
              Download MP4
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
