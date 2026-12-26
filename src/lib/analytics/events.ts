export type AnalyticsSourceLocation =
  | "navbar_desktop"
  | "navbar_mobile"
  | "footer_cta"
  | "footer_social"
  | "footer_resource"
  | "footer_explore"
  | "contact_page"
  | "project_listing"
  | "project_detail_page"
  | "project_resource"
  | "blog_share"
  | "blog_content"
  | "privacy_policy"
  | "terms_page";

export type SocialPlatform = "x" | "youtube" | "threads" | "instagram" | "other";
export type ProjectCategory = "web" | "mobile" | "ai_ml" | "data" | "design" | "software" | "other";

export type AnalyticsEventPayload =
  | { event: "resume_download"; file_type: "pdf"; source_location: AnalyticsSourceLocation }
  | { event: "github_click"; link_url: string; source_location: AnalyticsSourceLocation }
  | { event: "linkedin_click"; source_location: AnalyticsSourceLocation }
  | { event: "project_view"; project_name: string; project_category: ProjectCategory; source_location: AnalyticsSourceLocation }
  | { event: "contact_click"; contact_method: "email" | "contact_page"; source_location: AnalyticsSourceLocation }
  | { event: "contact_submit"; form_type: "contact_page"; submission_status: "success" }
  | { event: "social_link_click"; platform: SocialPlatform; source_location: AnalyticsSourceLocation };

declare global {
  interface Window {
    dataLayer?: AnalyticsEventPayload[];
  }
}

const dispatchedTokens = new WeakSet<object>();
const sourceLocations = new Set<AnalyticsSourceLocation>([
  "navbar_desktop", "navbar_mobile", "footer_cta", "footer_social", "footer_resource",
  "footer_explore",
  "contact_page", "project_listing", "project_detail_page", "project_resource", "blog_share",
  "privacy_policy", "terms_page", "blog_content",
]);

/** Push a typed, privacy-limited event into GTM without delaying the user action. */
export function trackAnalyticsEvent(payload: AnalyticsEventPayload, dedupeToken?: object): void {
  if (typeof window === "undefined") return;
  if (dedupeToken && dispatchedTokens.has(dedupeToken)) return;
  if (dedupeToken) dispatchedTokens.add(dedupeToken);

  try {
    if (!Array.isArray(window.dataLayer)) window.dataLayer = [];
    window.dataLayer.push(payload);
  } catch {
    // Analytics must never interfere with navigation, downloads, or form feedback.
  }
}

export type AnalyticsLinkAttributes = {
  "data-analytics-event": AnalyticsEventPayload["event"];
  "data-analytics-source": AnalyticsSourceLocation;
  "data-analytics-platform"?: SocialPlatform;
  "data-analytics-contact-method"?: "email" | "contact_page";
  "data-analytics-file-type"?: "pdf";
  "data-analytics-link-url"?: string;
};

export function analyticsEventFromAttributes(data: {
  analyticsEvent?: string;
  analyticsSource?: string;
  analyticsPlatform?: string;
  analyticsContactMethod?: string;
  analyticsFileType?: string;
  analyticsLinkUrl?: string;
}): AnalyticsEventPayload | undefined {
  const source = data.analyticsSource;
  if (!source || !sourceLocations.has(source as AnalyticsSourceLocation)) return undefined;
  const sourceLocation = source as AnalyticsSourceLocation;

  switch (data.analyticsEvent) {
    case "resume_download":
      return data.analyticsFileType === "pdf"
        ? { event: "resume_download", file_type: "pdf", source_location: sourceLocation }
        : undefined;
    case "github_click":
      return data.analyticsLinkUrl
        ? { event: "github_click", link_url: data.analyticsLinkUrl, source_location: sourceLocation }
        : undefined;
    case "linkedin_click":
      return { event: "linkedin_click", source_location: sourceLocation };
    case "contact_click":
      return data.analyticsContactMethod === "email" || data.analyticsContactMethod === "contact_page"
        ? { event: "contact_click", contact_method: data.analyticsContactMethod, source_location: sourceLocation }
        : undefined;
    case "social_link_click":
      return data.analyticsPlatform === "x" || data.analyticsPlatform === "youtube" || data.analyticsPlatform === "threads" || data.analyticsPlatform === "instagram" || data.analyticsPlatform === "other"
        ? { event: "social_link_click", platform: data.analyticsPlatform, source_location: sourceLocation }
        : undefined;
    default:
      return undefined;
  }
}

export function resumeDownloadAttributes(source: AnalyticsSourceLocation): AnalyticsLinkAttributes {
  return {
    "data-analytics-event": "resume_download",
    "data-analytics-source": source,
    "data-analytics-file-type": "pdf",
  };
}

export function otherSocialLinkAttributes(source: AnalyticsSourceLocation): AnalyticsLinkAttributes {
  return {
    "data-analytics-event": "social_link_click",
    "data-analytics-source": source,
    "data-analytics-platform": "other",
  };
}

/** Classify known public links while keeping email addresses out of event data. */
export function analyticsLinkAttributes(
  href: string,
  source: AnalyticsSourceLocation,
): AnalyticsLinkAttributes | undefined {
  if (/^mailto:/i.test(href)) {
    return {
      "data-analytics-event": "contact_click",
      "data-analytics-source": source,
      "data-analytics-contact-method": "email",
    };
  }

  let url: URL;
  try {
    url = new URL(href, "https://portfolio.invalid");
  } catch {
    return undefined;
  }

  if (url.origin === "https://portfolio.invalid" && url.pathname === "/contact") {
    return {
      "data-analytics-event": "contact_click",
      "data-analytics-source": source,
      "data-analytics-contact-method": "contact_page",
    };
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host === "github.com") {
    return {
      "data-analytics-event": "github_click",
      "data-analytics-source": source,
      "data-analytics-link-url": `${url.origin}${url.pathname}`,
    };
  }
  if (host === "linkedin.com") {
    return { "data-analytics-event": "linkedin_click", "data-analytics-source": source };
  }

  const platform: SocialPlatform | undefined =
    host === "x.com" || host === "twitter.com" ? "x"
      : host === "youtube.com" || host === "youtu.be" ? "youtube"
        : host === "threads.net" || host === "threads.com" ? "threads"
          : host === "instagram.com" ? "instagram"
            : undefined;
  return platform
    ? { "data-analytics-event": "social_link_click", "data-analytics-source": source, "data-analytics-platform": platform }
    : undefined;
}
