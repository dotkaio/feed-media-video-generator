export type PlatformKey =
  | "tiktok"
  | "youtube"
  | "instagram"
  | "facebook"
  | "snapchat"
  | "pinterest";

export type VideoJobStatus =
  | "queued"
  | "rendering"
  | "ready"
  | "failed"
  | "scheduled";

export type PostStatus = "draft" | "scheduled" | "posted" | "failed";

export interface VideoJob {
  id: string;
  title: string;
  prompt: string;
  status: VideoJobStatus;
  platformTargets: PlatformKey[];
  modelId: string;
  durationSec: number;
  aspectRatio: string;
  resolution: string;
  qualityPreset: "draft" | "standard" | "high" | "studio";
  createdAtIso: string;
  scheduledAtIso?: string;
  publishedAtIso?: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  estimatedCostUsd: number;
}

export interface SocialPost {
  id: string;
  videoJobId: string;
  platform: PlatformKey;
  status: PostStatus;
  caption: string;
  hashtags: string[];
  callToAction: string;
  linkInBioTarget?: string;
  scheduledAtIso?: string;
  postedAtIso?: string;
  views: number;
  watchTimeSeconds: number;
  saves: number;
  clicks: number;
}

export interface GenerationControlPanelConfig {
  generationBatch: {
    plannedVideos: number;
    videosPerConcept: number;
    maxConcurrentRenders: number;
    retryFailedJobs: boolean;
    autoQueueOnPromptSave: boolean;
  };
  qualityAndOutput: {
    modelId: string;
    qualityPreset: "draft" | "standard" | "high" | "studio";
    resolution: "720x1280" | "1080x1920" | "1440x2560";
    aspectRatio: "9:16" | "1:1" | "16:9";
    fps: 24 | 30 | 60;
    durationSeconds: number;
    bitrateMbps: number;
    audioProfile: "voiceover" | "music" | "mixed" | "none";
  };
  prompt: {
    brandVoice: string;
    targetAudience: string;
    objective: "reach" | "engagement" | "clicks" | "conversion";
    visualStyle: string;
    cameraLanguage: string;
    sceneDescription: string;
    hookLine: string;
    scriptOutline: string;
    negativePrompt: string;
    includeSubtitles: boolean;
    subtitleStyle: "burned-in" | "srt" | "dynamic";
  };
  filtersAndLook: {
    lutProfile:
      | "none"
      | "cinematic-teal-orange"
      | "clean-contrast"
      | "vintage-film";
    exposure: number;
    contrast: number;
    saturation: number;
    sharpness: number;
    grain: number;
    vignette: number;
    motionBlur: number;
    denoise: number;
  };
  distribution: {
    autoPublish: boolean;
    publishingWindowStartUtc: string;
    publishingWindowEndUtc: string;
    dailyPostLimitPerPlatform: number;
    platforms: Record<PlatformKey, { enabled: boolean; accountHandle: string }>;
  };
}

export interface AnalyticsDailyPoint {
  date: string;
  generatedVideos: number;
  postedVideos: number;
  views: number;
  watchTimeHours: number;
  engagementRate: number;
}

export interface PlatformAnalytics {
  platform: PlatformKey;
  generatedVideos: number;
  postedVideos: number;
  views: number;
  avgCompletionRate: number;
  avgWatchTimeSeconds: number;
  followersDelta: number;
}

export interface DashboardMockBundle {
  generatedAtIso: string;
  controlPanel: GenerationControlPanelConfig;
  videos: VideoJob[];
  posts: SocialPost[];
  daily: AnalyticsDailyPoint[];
  platforms: PlatformAnalytics[];
}

export interface OverviewKpis {
  totalVideosGenerated: number;
  totalVideosPosted: number;
  totalViews: number;
  totalEstimatedCostUsd: number;
  medianViewPerVideo: number;
  weightedEngagementRate: number;
}
