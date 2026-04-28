import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  PencilLine,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { getDashboardMockBundle } from "@/lib/dashboard/services";

function statusVariant(status: string) {
  if (status === "posted") return "secondary" as const;
  if (status === "failed") return "destructive" as const;
  return "outline" as const;
}

function formatInt(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export default function DashboardPostsPage() {
  const data = getDashboardMockBundle();
  const featuredPost = data.posts[1] ?? data.posts[0];

  return (
    <div className="grid gap-6 px-4 py-4 md:px-6">
      <section className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="border-border/70">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Composer snapshot</CardTitle>
                <CardDescription>
                  A tighter editorial surface for the next social post draft.
                </CardDescription>
              </div>
              <Badge variant="secondary">Draft prep</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <div className="grid gap-4 md:grid-cols-2">
                <ReadonlyField
                  label="Video job ID"
                  value={featuredPost.videoJobId}
                />
                <ReadonlyField
                  label="Primary platform"
                  value={featuredPost.platform}
                />
              </div>
              <ReadonlyTextarea
                label="Caption"
                value={featuredPost.caption}
                description="Refine opening line, hook density, and CTA before scheduling."
              />
              <ReadonlyTextarea
                label="Hashtags"
                value={featuredPost.hashtags.join(" ")}
                description="Keep the hashtag block short and intent-specific."
              />
              <div className="grid gap-4 md:grid-cols-2">
                <ReadonlyField
                  label="Call to action"
                  value={featuredPost.callToAction}
                />
                <ReadonlyField
                  label="Link in bio"
                  value={featuredPost.linkInBioTarget ?? "-"}
                />
                <ReadonlyField
                  label="Scheduled time (UTC)"
                  value={featuredPost.scheduledAtIso ?? "-"}
                />
                <ReadonlyField
                  label="Post status"
                  value={featuredPost.status}
                />
              </div>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-gradient-to-br from-card to-muted/30">
          <CardHeader>
            <CardTitle>Publishing posture</CardTitle>
            <CardDescription>
              Immediate issues and control points in the social queue.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <OperationalItem
              icon={CalendarClock}
              title="Scheduling window"
              body={`Current window runs ${data.controlPanel.distribution.publishingWindowStartUtc} to ${data.controlPanel.distribution.publishingWindowEndUtc} UTC with a daily limit of ${data.controlPanel.distribution.dailyPostLimitPerPlatform} posts per platform.`}
            />
            <Separator />
            <OperationalItem
              icon={CheckCircle2}
              title="Cross-post coverage"
              body={`${Object.entries(data.controlPanel.distribution.platforms).filter(([, value]) => value.enabled).length} platforms are currently enabled for distribution.`}
            />
            <Separator />
            <OperationalItem
              icon={PencilLine}
              title="Caption policy"
              body="The queue is readable now, but there is still no content policy gate before a scheduled post becomes publishable."
            />
            <Separator />
            <OperationalItem
              icon={AlertCircle}
              title="Failure handling"
              body="Failed posts are surfaced in the queue, but retry rules and audit logs are still missing from the actual backend flow."
            />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Publishing queue</CardTitle>
            <CardDescription>
              Scheduled, posted, and failed items with click and view readouts.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Post</TableHead>
                  <TableHead>Video job</TableHead>
                  <TableHead>Platform</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Scheduled</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.posts.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell className="font-medium">{post.id}</TableCell>
                    <TableCell>{post.videoJobId}</TableCell>
                    <TableCell className="capitalize">
                      {post.platform}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(post.status)}>
                        {post.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{post.scheduledAtIso ?? "-"}</TableCell>
                    <TableCell className="text-right">
                      {formatInt(post.views)}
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

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle>Queue contracts</CardTitle>
            <CardDescription>
              The next backend work this product still needs to become
              operationally complete.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
            <p>
              Build a platform connector registry to map auth, publish, and
              metrics adapters per platform.
            </p>
            <p>
              Implement a caption policy engine before scheduling so
              platform-specific restrictions are checked early.
            </p>
            <p>
              Add a post backfill worker for stale analytics and failed metric
              sync windows.
            </p>
            <p>
              Record publishing audit events for traceability and incident
              review.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <FieldContent>
        <Input readOnly value={value} />
      </FieldContent>
    </Field>
  );
}

function ReadonlyTextarea({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <FieldContent>
        <Textarea readOnly rows={5} value={value} />
        <FieldDescription>{description}</FieldDescription>
      </FieldContent>
    </Field>
  );
}

function OperationalItem({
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
        <p className="font-medium text-foreground">{title}</p>
        <p className="mt-1">{body}</p>
      </div>
    </div>
  );
}
