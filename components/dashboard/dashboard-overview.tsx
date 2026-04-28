"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Eye,
  Film,
  Gauge,
  LoaderCircle,
  Play,
  Rocket,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  computeOverviewKpis,
  rankPlatformsByViews,
} from "@/lib/dashboard/services";
import type { DashboardMockBundle, PlatformKey } from "@/lib/dashboard/types";

const PROMPT_PRESETS = [
  {
    title: "Product drop",
    prompt:
      "Hyperreal product teaser with tactile close-ups, vertical framing, rhythmic motion, dramatic light rolloff, and a final conversion CTA.",
  },
  {
    title: "Founder story",
    prompt:
      "Intimate founder monologue with documentary realism, subtle handheld motion, subtitle-safe composition, and cinematic emotional pacing.",
  },
  {
    title: "UGC review",
    prompt:
      "Authentic customer reaction clip with social-native pacing, candid lighting, natural facial movement, and strong first-three-second hook.",
  },
];

const DURATIONS = ["8", "12", "18", "24"] as const;

const platformPalette: Record<PlatformKey, string> = {
  tiktok: "var(--chart-1)",
  youtube: "var(--chart-2)",
  instagram: "var(--chart-3)",
  facebook: "var(--chart-4)",
  snapchat: "var(--chart-5)",
  pinterest: "color-mix(in oklab, var(--chart-3) 60%, white)",
};

const trendConfig = {
  views: { label: "Views", color: "var(--chart-1)" },
  generatedVideos: { label: "Generated", color: "var(--chart-3)" },
  postedVideos: { label: "Posted", color: "var(--chart-2)" },
} satisfies ChartConfig;

const platformConfig = {
  views: { label: "Views", color: "var(--chart-2)" },
} satisfies ChartConfig;

const funnelConfig = {
  queued: { label: "Queued", color: "var(--chart-5)" },
  rendering: { label: "Rendering", color: "var(--chart-3)" },
  ready: { label: "Ready", color: "var(--chart-1)" },
  scheduled: { label: "Scheduled", color: "var(--chart-2)" },
  failed: { label: "Failed", color: "var(--destructive)" },
} satisfies ChartConfig;

function formatInt(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function statusTone(status: string) {
  switch (status) {
    case "ready":
    case "posted":
      return "secondary" as const;
    case "failed":
      return "destructive" as const;
    default:
      return "outline" as const;
  }
}

export function DashboardOverview({ data }: { data: DashboardMockBundle }) {
  const kpis = computeOverviewKpis(data.videos, data.posts);
  const rankedPlatforms = rankPlatformsByViews(data.platforms);

  const [prompt, setPrompt] = useState(PROMPT_PRESETS[0].prompt);
  const [duration, setDuration] = useState<string>("12");
  const [saveToBlob, setSaveToBlob] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "generating" | "done" | "error"
  >("idle");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const trendData = useMemo(
    () =>
      data.daily.map((item) => ({
        ...item,
        shortDate: item.date.slice(5),
      })),
    [data.daily],
  );

  const platformData = useMemo(
    () =>
      rankedPlatforms.map((platform) => ({
        platform: platform.platform,
        views: platform.views,
        fill: platformPalette[platform.platform],
      })),
    [rankedPlatforms],
  );

  const funnelData = useMemo(() => {
    const counts = data.videos.reduce<Record<string, number>>((acc, video) => {
      acc[video.status] = (acc[video.status] ?? 0) + 1;
      return acc;
    }, {});

    return ["queued", "rendering", "ready", "scheduled", "failed"].map(
      (key) => ({
        status: key,
        value: counts[key] ?? 0,
        fill: key === "failed" ? "var(--destructive)" : `var(--color-${key})`,
      }),
    );
  }, [data.videos]);

  const automationScore = Math.round(
    (data.posts.filter((post) => post.status !== "draft").length /
      Math.max(data.posts.length, 1)) *
      100,
  );

  const liveQueuePressure = Math.min(
    100,
    Math.round(
      ((data.videos.filter((video) =>
        ["queued", "rendering"].includes(video.status),
      ).length || 0) /
        Math.max(
          data.controlPanel.generationBatch.maxConcurrentRenders * 2,
          1,
        )) *
        100,
    ),
  );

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
          duration: Number(duration),
          saveToBlob,
        }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        const message = [payload.error, payload.detail]
          .filter(Boolean)
          .join(" — ");
        throw new Error(message || `HTTP ${res.status}`);
      }

      if (saveToBlob) {
        const payload = await res.json();
        setVideoUrl(payload.url);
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
    <div className="flex flex-col gap-6 px-4 py-4 md:px-6">
      <section className="grid gap-4 xl:grid-cols-[1.45fr_0.95fr]">
        <Card className="border-border/70 bg-gradient-to-br from-card via-card to-muted/40">
          <CardHeader className="gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">Control room</Badge>
              <Badge variant="outline">Comprehensive charts</Badge>
              <Badge variant="outline">Live generator</Badge>
            </div>
            <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
              <div>
                <CardTitle className="text-3xl leading-tight md:text-4xl">
                  Run generation, publishing, and performance from one dashboard
                  that actually feels operable.
                </CardTitle>
                <CardDescription className="mt-2 max-w-2xl text-base">
                  Queue clips, monitor platform lift, and trigger real renders
                  without leaving the overview surface.
                </CardDescription>
              </div>
              <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-1">
                <div className="rounded-xl border border-border/70 bg-background/70 p-4">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                    Queue pressure
                  </p>
                  <p className="mt-2 text-2xl font-semibold">
                    {liveQueuePressure}%
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Based on queued and rendering jobs versus current parallel
                    capacity.
                  </p>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-border/70 bg-gradient-to-br from-muted/60 via-card to-card">
          <CardHeader>
            <CardTitle className="text-base">Operator snapshot</CardTitle>
            <CardDescription>
              The metrics that tell you whether the machine is healthy right
              now.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Progress value={automationScore}>
              <ProgressLabel>Publishing automation coverage</ProgressLabel>
              <ProgressValue>{automationScore}%</ProgressValue>
            </Progress>
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricStat
                icon={Film}
                label="Videos generated"
                value={formatInt(kpis.totalVideosGenerated)}
              />
              <MetricStat
                icon={Play}
                label="Videos posted"
                value={formatInt(kpis.totalVideosPosted)}
              />
              <MetricStat
                icon={Eye}
                label="Total views"
                value={formatInt(kpis.totalViews)}
              />
              <MetricStat
                icon={Gauge}
                label="Estimated spend"
                value={formatCurrency(kpis.totalEstimatedCostUsd)}
              />
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Weighted engagement"
          value={`${(kpis.weightedEngagementRate * 100).toFixed(2)}%`}
          note="Across all generated videos"
        />
        <KpiCard
          label="Median views per video"
          value={formatInt(Math.round(kpis.medianViewPerVideo))}
          note="Healthy floor for repeatable content"
        />
        <KpiCard
          label="Scheduled posts"
          value={formatInt(
            data.posts.filter((post) => post.status === "scheduled").length,
          )}
          note="Already waiting in the publishing queue"
        />
        <KpiCard
          label="Failed jobs"
          value={formatInt(
            data.videos.filter((video) => video.status === "failed").length,
          )}
          note="Needs prompt or pipeline remediation"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>7-day output trend</CardTitle>
            <CardDescription>
              Generation volume, publishing count, and demand curve in one read.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer className="h-[320px] w-full" config={trendConfig}>
              <AreaChart data={trendData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="shortDate" tickLine={false} axisLine={false} />
                <YAxis yAxisId="views" orientation="right" hide />
                <YAxis yAxisId="ops" hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Area
                  yAxisId="views"
                  type="monotone"
                  dataKey="views"
                  stroke="var(--color-views)"
                  fill="var(--color-views)"
                  fillOpacity={0.18}
                />
                <Area
                  yAxisId="ops"
                  type="monotone"
                  dataKey="generatedVideos"
                  stroke="var(--color-generatedVideos)"
                  fill="var(--color-generatedVideos)"
                  fillOpacity={0.12}
                />
                <Area
                  yAxisId="ops"
                  type="monotone"
                  dataKey="postedVideos"
                  stroke="var(--color-postedVideos)"
                  fill="var(--color-postedVideos)"
                  fillOpacity={0.1}
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Job status mix</CardTitle>
            <CardDescription>
              How the current batch is distributed across the pipeline.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              className="mx-auto h-[320px] max-w-[360px]"
              config={funnelConfig}
            >
              <PieChart>
                <ChartTooltip
                  content={
                    <ChartTooltipContent nameKey="status" labelKey="value" />
                  }
                />
                <Pie
                  data={funnelData}
                  dataKey="value"
                  nameKey="status"
                  innerRadius={70}
                  outerRadius={112}
                  paddingAngle={3}
                >
                  {funnelData.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartLegend
                  content={<ChartLegendContent nameKey="status" />}
                />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Platform performance</CardTitle>
            <CardDescription>
              Which channels are pulling the most view volume from the current
              operating mix.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              className="h-[340px] w-full"
              config={platformConfig}
            >
              <BarChart
                data={platformData}
                layout="vertical"
                margin={{ left: 8, right: 8 }}
              >
                <CartesianGrid horizontal={false} />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="platform"
                  tickLine={false}
                  axisLine={false}
                  width={86}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="views" radius={10}>
                  {platformData.map((entry) => (
                    <Cell key={entry.platform} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Channel quality readout</CardTitle>
            <CardDescription>
              Completion, watch time, and follower lift by platform.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {rankedPlatforms.slice(0, 5).map((platform) => (
              <div
                key={platform.platform}
                className="rounded-xl border border-border/70 bg-muted/30 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium capitalize">
                      {platform.platform}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatInt(platform.views)} views •{" "}
                      {platform.avgWatchTimeSeconds.toFixed(1)}s avg watch
                    </p>
                  </div>
                  <Badge variant="outline">
                    +{formatInt(platform.followersDelta)}
                  </Badge>
                </div>
                <div className="mt-3">
                  <Progress value={platform.avgCompletionRate * 100}>
                    <ProgressLabel>Completion rate</ProgressLabel>
                    <ProgressValue>
                      {(platform.avgCompletionRate * 100).toFixed(1)}%
                    </ProgressValue>
                  </Progress>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-border/70">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Live generator</CardTitle>
                <CardDescription>
                  This panel is wired to the real generation route, not a
                  dashboard mock.
                </CardDescription>
              </div>
              <Badge variant="secondary">/api/generate-video</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              {PROMPT_PRESETS.map((preset) => (
                <Button
                  key={preset.title}
                  variant="outline"
                  size="sm"
                  onClick={() => setPrompt(preset.prompt)}
                >
                  <WandSparkles data-icon="inline-start" />
                  {preset.title}
                </Button>
              ))}
            </div>

            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="dashboard-prompt">Prompt</FieldLabel>
                <FieldContent>
                  <Textarea
                    id="dashboard-prompt"
                    rows={8}
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    placeholder="Describe the clip you want to generate."
                  />
                  <FieldDescription>
                    Keep it direct. This surface is for fast operator runs, not
                    a giant form tree.
                  </FieldDescription>
                </FieldContent>
              </Field>

              <div className="grid gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel>Duration</FieldLabel>
                  <FieldContent>
                    <Select value={duration} onValueChange={setDuration}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {DURATIONS.map((value) => (
                            <SelectItem key={value} value={value}>
                              {value} seconds
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldDescription>
                      Vertical 9:16 output is enforced server-side.
                    </FieldDescription>
                  </FieldContent>
                </Field>

                <Field
                  orientation="horizontal"
                  className="items-start justify-between rounded-xl border border-border/70 p-4"
                >
                  <FieldContent>
                    <FieldLabel htmlFor="blob-toggle">Save to Blob</FieldLabel>
                    <FieldDescription>
                      Return a persistent public URL instead of a browser-only
                      preview object.
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    id="blob-toggle"
                    checked={saveToBlob}
                    onCheckedChange={setSaveToBlob}
                  />
                </Field>
              </div>
            </FieldGroup>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-muted-foreground">
                {saveToBlob ? "Blob export enabled" : "Inline preview enabled"}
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
                    Rendering clip
                  </>
                ) : (
                  <>
                    <Rocket data-icon="inline-start" />
                    Generate video
                  </>
                )}
              </Button>
            </div>

            {status === "error" && error && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertTitle>Generation failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {status === "done" && videoUrl && (
              <div className="grid gap-4">
                <Alert>
                  <CheckCircle2 />
                  <AlertTitle>Render complete</AlertTitle>
                  <AlertDescription>
                    The dashboard received a playable result from the live
                    generation route.
                  </AlertDescription>
                </Alert>
                <video
                  src={videoUrl}
                  controls
                  autoPlay
                  loop
                  className="w-full rounded-xl border border-border/70 bg-black"
                />
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={
                      <a
                        href={videoUrl}
                        download="dashboard-generated-video.mp4"
                      />
                    }
                  >
                    Download MP4
                    <ArrowUpRight data-icon="inline-end" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Recent video jobs</CardTitle>
            <CardDescription>
              Titles, status, estimated cost, and view load from the current
              bundle.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Job</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.videos.map((video) => (
                  <TableRow key={video.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{video.title}</span>
                        <span className="text-xs text-muted-foreground">
                          {video.modelId}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusTone(video.status)}>
                        {video.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{video.durationSec}s</TableCell>
                    <TableCell className="text-right">
                      {formatInt(video.views)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Publishing queue</CardTitle>
            <CardDescription>
              What is scheduled, already posted, or blocked right now.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Post</TableHead>
                  <TableHead>Platform</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.posts.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{post.id}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-[260px]">
                          {post.caption}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">
                      {post.platform}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusTone(post.status)}>
                        {post.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatInt(post.clicks)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-gradient-to-br from-card to-muted/30">
          <CardHeader>
            <CardTitle>Operating notes</CardTitle>
            <CardDescription>
              The next fixes worth making in the actual product, based on what
              this dashboard exposes.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <OperationalNote
              icon={Clock3}
              title="Retry failed jobs"
              body="The overview shows failed jobs but there is still no orchestrated retry path with backoff or root-cause tagging."
            />
            <Separator />
            <OperationalNote
              icon={Sparkles}
              title="Real cost preview"
              body="The generator works live, but the operator still lacks preflight cost estimation before queueing long renders."
            />
            <Separator />
            <OperationalNote
              icon={Gauge}
              title="Realtime metrics"
              body="Charts are now coherent, but analytics still come from the mock bundle rather than a persisted snapshot pipeline."
            />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function MetricStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-background/70 p-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon />
        <span className="text-sm">{label}</span>
      </div>
      <p className="mt-3 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function KpiCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <Card className="border-border/70">
      <CardContent className="pt-4">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-3 text-3xl font-semibold">{value}</p>
        <p className="mt-2 text-sm text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  );
}

function OperationalNote({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background/80">
        <Icon />
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}
