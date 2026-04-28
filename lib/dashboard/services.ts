import { dashboardMockBundle } from "@/lib/dashboard/mock-data";
import type {
  DashboardMockBundle,
  OverviewKpis,
  PlatformAnalytics,
  SocialPost,
  VideoJob,
} from "@/lib/dashboard/types";

export function getDashboardMockBundle(): DashboardMockBundle {
  return dashboardMockBundle;
}

export function computeOverviewKpis(
  videos: VideoJob[],
  posts: SocialPost[],
): OverviewKpis {
  const totalVideosGenerated = videos.length;
  const totalVideosPosted = posts.filter(
    (post) => post.status === "posted",
  ).length;
  const totalViews = videos.reduce((acc, video) => acc + video.views, 0);
  const totalEstimatedCostUsd = videos.reduce(
    (acc, video) => acc + video.estimatedCostUsd,
    0,
  );

  const sortedViews = videos.map((video) => video.views).sort((a, b) => a - b);
  const middle = Math.floor(sortedViews.length / 2);
  const medianViewPerVideo =
    sortedViews.length % 2 === 0
      ? (sortedViews[middle - 1] + sortedViews[middle]) / 2
      : (sortedViews[middle] ?? 0);

  const interactions = videos.reduce(
    (acc, video) => acc + video.likes + video.comments + video.shares,
    0,
  );
  const weightedEngagementRate = totalViews > 0 ? interactions / totalViews : 0;

  return {
    totalVideosGenerated,
    totalVideosPosted,
    totalViews,
    totalEstimatedCostUsd,
    medianViewPerVideo,
    weightedEngagementRate,
  };
}

export function rankPlatformsByViews(
  platforms: PlatformAnalytics[],
): PlatformAnalytics[] {
  return [...platforms].sort((a, b) => b.views - a.views);
}

export class VideoGenerationOrchestrator {
  // TODO: Implement enqueueGenerationBatch(config) to fan out N jobs, persist job records, and return job IDs.
  // TODO: Implement reconcileFailedJobs() to retry failures with exponential backoff and failure reason tagging.
  // TODO: Implement estimateBatchCostUsd(config) using model pricing tables and clip duration multipliers.
}

export class SocialPublisher {
  // TODO: Implement validatePublishPayload(post) to enforce platform-specific caption length and hashtag caps.
  // TODO: Implement publishScheduledPosts(windowStartUtc, windowEndUtc) to send due posts and update status.
  // TODO: Implement syncPostMetrics(postId) to pull fresh views/watch-time from platform APIs.
}

export class AnalyticsSnapshotService {
  // TODO: Implement buildDailySnapshot(dateIso) to aggregate generated, posted, views, and engagement metrics.
  // TODO: Implement computePlatformAttribution(videoId) to map one video's results across each target platform.
  // TODO: Implement persistSnapshot(snapshot) to append immutable daily analytics history.
}
