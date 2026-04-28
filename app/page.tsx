"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clapperboard,
  Cloud,
  LoaderCircle,
  PlayCircle,
  Sparkles,
  Workflow,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

interface PromptFields {
  subject: string;
  environment: string;
  camera: string;
  lighting: string;
  motion: string;
  texture: string;
  colorGrade: string;
  avoid: string;
}

const EMPTY_FIELDS: PromptFields = {
  subject: "",
  environment: "",
  camera: "",
  lighting: "",
  motion: "",
  texture: "",
  colorGrade: "",
  avoid: "",
};

const EXAMPLE_FIELDS: PromptFields = {
  subject:
    "Hyperrealistic cinematic video of a silver Porsche 911 driving through a mountain road at sunrise.",
  environment: "Alpine road, cold morning mist, pine forest, wet asphalt.",
  camera:
    "Low-angle tracking shot from front-left quarter, 50mm lens, shallow depth of field.",
  lighting: "Golden sunrise, realistic shadows, volumetric haze.",
  motion:
    "Smooth stabilized chase-camera, natural tire rotation, subtle suspension movement.",
  texture:
    "Realistic paint reflections, glass refraction, tire rubber detail, road grit.",
  colorGrade:
    "Premium commercial automotive look, high dynamic range, natural contrast.",
  avoid:
    "CGI look, cartoon style, warped car geometry, duplicated wheels, unreadable license plate text.",
};

const FIELD_META: {
  key: keyof PromptFields;
  label: string;
  placeholder: string;
  description: string;
  rows: number;
}[] = [
  {
    key: "subject",
    label: "Subject",
    placeholder: "What is the main subject of the shot?",
    description:
      "Name the hero subject with enough specificity to anchor the clip.",
    rows: 3,
  },
  {
    key: "environment",
    label: "Environment",
    placeholder: "Setting, weather, surfaces...",
    description:
      "Describe location, weather, and the physical scene around the action.",
    rows: 2,
  },
  {
    key: "camera",
    label: "Camera",
    placeholder: "Angle, lens, depth of field...",
    description: "Lock in framing, lens feel, and perspective.",
    rows: 2,
  },
  {
    key: "lighting",
    label: "Lighting",
    placeholder: "Light source, shadows, atmosphere...",
    description: "Call out the light source and the mood it creates.",
    rows: 2,
  },
  {
    key: "motion",
    label: "Motion",
    placeholder: "Camera movement, object motion...",
    description:
      "Explain how the camera and the subject move through the frame.",
    rows: 2,
  },
  {
    key: "texture",
    label: "Texture",
    placeholder: "Surface details, materials...",
    description:
      "Surface realism matters. Name the materials and fine details.",
    rows: 2,
  },
  {
    key: "colorGrade",
    label: "Color Grade",
    placeholder: "Color palette, look, contrast...",
    description: "Shape the final palette and contrast profile.",
    rows: 2,
  },
  {
    key: "avoid",
    label: "Avoid",
    placeholder: "Artifacts or styles to avoid...",
    description: "List model failures or aesthetics that should be suppressed.",
    rows: 2,
  },
];

const STUDIO_NOTES = [
  "9:16 vertical capture tuned for reels, shorts, and mobile-first delivery.",
  "Builder mode assembles a structured prompt while freeform keeps full author control.",
  "Blob export returns a durable public URL for downstream publishing workflows.",
];

function buildPrompt(fields: PromptFields): string {
  const lines: string[] = [];
  if (fields.subject.trim()) lines.push(fields.subject.trim());
  if (fields.environment.trim()) {
    lines.push(`Environment: ${fields.environment.trim()}`);
  }
  if (fields.camera.trim()) lines.push(`Camera: ${fields.camera.trim()}`);
  if (fields.lighting.trim()) lines.push(`Lighting: ${fields.lighting.trim()}`);
  if (fields.motion.trim()) lines.push(`Motion: ${fields.motion.trim()}`);
  if (fields.texture.trim()) lines.push(`Texture: ${fields.texture.trim()}`);
  if (fields.colorGrade.trim()) {
    lines.push(`Color grade: ${fields.colorGrade.trim()}`);
  }
  if (fields.avoid.trim()) lines.push(`Avoid: ${fields.avoid.trim()}`);
  return lines.join("\n");
}

type Status = "idle" | "generating" | "done" | "error";
type Mode = "builder" | "freeform";

export default function Home() {
  const [fields, setFields] = useState<PromptFields>({ ...EMPTY_FIELDS });
  const [mode, setMode] = useState<Mode>("builder");
  const [freeformPrompt, setFreeformPrompt] = useState("");
  const [duration, setDuration] = useState(8);
  const [saveToBlob, setSaveToBlob] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const composedPrompt = useMemo(() => buildPrompt(fields), [fields]);
  const prompt = mode === "builder" ? composedPrompt : freeformPrompt;

  function updateField(key: keyof PromptFields, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function handleModeChange(value: string) {
    const nextMode = value as Mode;
    if (nextMode === "freeform" && composedPrompt.trim()) {
      setFreeformPrompt(composedPrompt);
    }
    setMode(nextMode);
  }

  function loadExample() {
    if (mode === "builder") {
      setFields({ ...EXAMPLE_FIELDS });
      return;
    }
    setFreeformPrompt(buildPrompt(EXAMPLE_FIELDS));
  }

  function clearAll() {
    if (mode === "builder") {
      setFields({ ...EMPTY_FIELDS });
    } else {
      setFreeformPrompt("");
    }
  }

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
          saveToBlob,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const message = [data.error, data.detail].filter(Boolean).join(" — ");
        throw new Error(message || `HTTP ${res.status}`);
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
    <main className="dark min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.1),transparent_28%),radial-gradient(circle_at_80%_20%,rgba(120,119,198,0.12),transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent_28%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),transparent_38%)]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-8 md:px-8 md:py-10 xl:px-10">
        <section className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
          <Card className="border-white/10 bg-white/6 backdrop-blur-xl">
            <CardHeader className="gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">Veo 3.1</Badge>
                <Badge variant="outline">Shadcn rebuild</Badge>
                <Badge variant="outline">Vertical studio</Badge>
              </div>
              <CardTitle className="max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">
                Lawrence cuts vertical AI video like a control room, not a form.
              </CardTitle>
              <CardDescription className="max-w-2xl text-base text-muted-foreground">
                Build structured prompts, switch to raw direction when needed,
                and render Veo-ready clips from a single workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-background/60 p-4">
                <Sparkles className="mb-3" />
                <p className="text-sm font-medium">
                  Structured prompt assembly
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Split subject, environment, lensing, motion, and failure cases
                  into controllable pieces.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-background/60 p-4">
                <Workflow className="mb-3" />
                <p className="text-sm font-medium">Publishing workflow ready</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Export to Blob when you need a reusable public asset for feed
                  and scheduling systems.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-background/60 p-4">
                <Clapperboard className="mb-3" />
                <p className="text-sm font-medium">Mobile-first framing</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Locked to a vertical delivery path for reels, shorts, and
                  story surfaces.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/6 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Studio routing
              </CardTitle>
              <CardDescription>
                One-screen overview of what this surface is optimized for.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {STUDIO_NOTES.map((note) => (
                <div
                  key={note}
                  className="rounded-xl border border-white/10 bg-background/60 p-4 text-sm text-muted-foreground"
                >
                  {note}
                </div>
              ))}
            </CardContent>
            <CardFooter className="justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Operations
                </p>
                <p className="text-sm">
                  Review analytics and posts in the dashboard.
                </p>
              </div>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/dashboard" />}
              >
                Dashboard
                <ArrowRight data-icon="inline-end" />
              </Button>
            </CardFooter>
          </Card>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <Card className="border-white/10 bg-white/6 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <PlayCircle className="text-primary" />
                Prompt Console
              </CardTitle>
              <CardDescription>
                Use structured builder mode for repeatable prompts, or switch to
                a raw director&apos;s brief when the shot needs looser language.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <Tabs value={mode} onValueChange={handleModeChange}>
                <TabsList variant="line">
                  <TabsTrigger value="builder">Prompt Builder</TabsTrigger>
                  <TabsTrigger value="freeform">Freeform</TabsTrigger>
                </TabsList>

                <TabsContent value="builder" className="pt-4">
                  <FieldGroup>
                    {FIELD_META.map(
                      ({ key, label, placeholder, description, rows }) => (
                        <Field key={key}>
                          <FieldLabel htmlFor={key}>{label}</FieldLabel>
                          <FieldContent>
                            <Textarea
                              id={key}
                              rows={rows}
                              value={fields[key]}
                              onChange={(e) => updateField(key, e.target.value)}
                              placeholder={placeholder}
                              className="bg-background/70"
                            />
                            <FieldDescription>{description}</FieldDescription>
                          </FieldContent>
                        </Field>
                      ),
                    )}
                  </FieldGroup>
                </TabsContent>

                <TabsContent value="freeform" className="pt-4">
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="freeform-prompt">Prompt</FieldLabel>
                      <FieldContent>
                        <Textarea
                          id="freeform-prompt"
                          rows={14}
                          value={freeformPrompt}
                          onChange={(e) => setFreeformPrompt(e.target.value)}
                          placeholder="Describe the shot exactly as a creative director would brief it."
                          className="bg-background/70"
                        />
                        <FieldDescription>
                          Freeform mode gives you one continuous prompt without
                          section labels.
                        </FieldDescription>
                      </FieldContent>
                    </Field>
                  </FieldGroup>
                </TabsContent>
              </Tabs>

              <div className="flex flex-wrap items-center gap-3">
                <Button variant="secondary" onClick={loadExample}>
                  <Sparkles data-icon="inline-start" />
                  Load Example Prompt
                </Button>
                <Button variant="ghost" onClick={clearAll}>
                  Clear All
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-6">
            <Card className="border-white/10 bg-white/6 backdrop-blur-xl">
              <CardHeader>
                <CardTitle>Render Settings</CardTitle>
                <CardDescription>
                  Fixed vertical framing with a small set of operator controls.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="duration">
                      Duration (seconds)
                    </FieldLabel>
                    <FieldContent>
                      <Input
                        id="duration"
                        type="number"
                        min={1}
                        max={30}
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="bg-background/70"
                      />
                      <FieldDescription>
                        Veo generation time scales with longer clip duration.
                      </FieldDescription>
                    </FieldContent>
                  </Field>

                  <Field>
                    <FieldLabel>Output Format</FieldLabel>
                    <FieldContent>
                      <div className="rounded-lg border border-border bg-background/70 px-3 py-3 text-sm">
                        9:16 vertical, optimized for 1080x1920 delivery.
                      </div>
                      <FieldDescription>
                        Aspect ratio is enforced server-side for consistent
                        mobile output.
                      </FieldDescription>
                    </FieldContent>
                  </Field>

                  <Field
                    orientation="horizontal"
                    className="items-center justify-between"
                  >
                    <FieldContent>
                      <FieldLabel htmlFor="blob-export">
                        Save to Vercel Blob
                      </FieldLabel>
                      <FieldDescription>
                        Return a public URL instead of only a local in-browser
                        video object.
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id="blob-export"
                      checked={saveToBlob}
                      onCheckedChange={setSaveToBlob}
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
              <CardFooter className="justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Cloud />
                  {saveToBlob
                    ? "Blob delivery enabled"
                    : "Local preview delivery"}
                </div>
                <Button
                  onClick={handleGenerate}
                  disabled={status === "generating" || !prompt.trim()}
                  size="lg"
                >
                  {status === "generating" ? (
                    <>
                      <LoaderCircle
                        className="animate-spin"
                        data-icon="inline-start"
                      />
                      Generating video
                    </>
                  ) : (
                    <>
                      <Clapperboard data-icon="inline-start" />
                      Generate Video
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>

            <Card className="border-white/10 bg-white/6 backdrop-blur-xl">
              <CardHeader>
                <CardTitle>Prompt Preview</CardTitle>
                <CardDescription>
                  Review the exact payload that will be sent to the generation
                  route.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">
                    {mode === "builder" ? "Builder" : "Freeform"}
                  </Badge>
                  <Badge variant="secondary">{duration}s</Badge>
                  <Badge variant="outline">
                    {saveToBlob ? "Blob URL" : "Direct MP4"}
                  </Badge>
                </div>
                <Separator />
                <pre className="min-h-64 rounded-xl border border-white/10 bg-background/75 p-4 text-sm whitespace-pre-wrap text-muted-foreground">
                  {prompt.trim() ||
                    "Start describing the shot to generate a preview-ready prompt."}
                </pre>
              </CardContent>
            </Card>

            {status === "error" && error && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertTitle>Render failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {status === "done" && videoUrl && (
              <Card className="border-white/10 bg-white/6 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="text-primary" />
                    Render Output
                  </CardTitle>
                  <CardDescription>
                    Preview the generated clip or download the returned asset.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <video
                    src={videoUrl}
                    controls
                    autoPlay
                    loop
                    className="w-full rounded-xl border border-white/10 bg-black/40"
                  />
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={
                      <a href={videoUrl} download="generated-video.mp4" />
                    }
                  >
                    Download MP4
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
