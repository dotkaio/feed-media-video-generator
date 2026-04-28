"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  computeOverviewKpis,
  getDashboardMockBundle,
  rankPlatformsByViews,
} from "@/lib/dashboard/services";
import type { PlatformKey } from "@/lib/dashboard/types";

const trendConfig = {
  views: { label: "Views", color: "var(--chart-1)" },
  watchTimeHours: { label: "Watch time", color: "var(--chart-2)" },
  engagementRate: { label: "Engagement", color: "var(--chart-3)" },
} satisfies ChartConfig;

const platformConfig = {
  views: { label: "Views", color: "var(--chart-4)" },
} satisfies ChartConfig;

const platformPalette: Record<PlatformKey, string> = {
  tiktok: "var(--chart-1)",
  youtube: "var(--chart-2)",
  instagram: "var(--chart-3)",
  facebook: "var(--chart-4)",
  snapchat: "var(--chart-5)",
  pinterest: "color-mix(in oklab, var(--chart-2) 65%, white)",
};

function formatInt(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export default function DashboardAnalyticsPage() {
  const data = getDashboardMockBundle();
  const kpis = computeOverviewKpis(data.videos, data.posts);
  const rankedPlatforms = rankPlatformsByViews(data.platforms);

  const trendData = data.daily.map((row) => ({
    ...row,
    shortDate: row.date.slice(5),
    engagementPercent: Number((row.engagementRate * 100).toFixed(2)),
  }));

  const platformData = rankedPlatforms.map((platform) => ({
    platform: platform.platform,
    views: platform.views,
    fill: platformPalette[platform.platform],
  }));

  return (
    <div className="grid gap-6 px-4 py-4 md:px-6">
      <section className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total views"
          value={formatInt(kpis.totalViews)}
          note="Across recent campaigns"
        />
        <StatCard
          label="Engagement rate"
          value={`${(kpis.weightedEngagementRate * 100).toFixed(2)}%`}
          note="Weighted by actual volume"
        />
        <StatCard
          label="Median views / video"
          value={formatInt(Math.round(kpis.medianViewPerVideo))}
          note="Healthy performance floor"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Demand curve</CardTitle>
            <CardDescription>
              The last 7 days of views, watch time, and output movement.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer className="h-[340px] w-full" config={trendConfig}>
              <AreaChart data={trendData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="shortDate" tickLine={false} axisLine={false} />
                <YAxis hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke="var(--color-views)"
                  fill="var(--color-views)"
                  fillOpacity={0.18}
                />
                <Area
                  type="monotone"
                  dataKey="watchTimeHours"
                  stroke="var(--color-watchTimeHours)"
                  fill="var(--color-watchTimeHours)"
                  fillOpacity={0.12}
                />
                <Area
                  type="monotone"
                  dataKey="engagementPercent"
                  stroke="var(--color-engagementRate)"
                  fill="var(--color-engagementRate)"
                  fillOpacity={0.08}
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Platform volume</CardTitle>
            <CardDescription>
              Ranked by accumulated views across the current snapshot.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              className="h-[340px] w-full"
              config={platformConfig}
            >
              <BarChart data={platformData} layout="vertical">
                <CartesianGrid horizontal={false} />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="platform"
                  width={84}
                  tickLine={false}
                  axisLine={false}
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
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Daily rollup</CardTitle>
            <CardDescription>
              Generated, posted, views, watch time, and engagement by day.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Generated</TableHead>
                  <TableHead>Posted</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Watch time</TableHead>
                  <TableHead className="text-right">Engagement</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.daily.map((row) => (
                  <TableRow key={row.date}>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>{formatInt(row.generatedVideos)}</TableCell>
                    <TableCell>{formatInt(row.postedVideos)}</TableCell>
                    <TableCell>{formatInt(row.views)}</TableCell>
                    <TableCell>{formatInt(row.watchTimeHours)}h</TableCell>
                    <TableCell className="text-right">
                      {(row.engagementRate * 100).toFixed(2)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Platform quality</CardTitle>
            <CardDescription>
              Completion and follower lift across the top channels.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {rankedPlatforms.map((platform) => (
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
                      {formatInt(platform.generatedVideos)} generated •{" "}
                      {formatInt(platform.postedVideos)} posted
                    </p>
                  </div>
                  <p className="text-sm font-medium">
                    +{formatInt(platform.followersDelta)}
                  </p>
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
    </div>
  );
}

function StatCard({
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
