import assert from "node:assert/strict";
import test from "node:test";
import {
  analyticsEventFromAttributes,
  analyticsLinkAttributes,
  otherSocialLinkAttributes,
  resumeDownloadAttributes,
  trackAnalyticsEvent,
} from "./events";
import { createProjectViewPayload } from "./project-view";

test("link analytics attributes classify supported public interactions without email data", () => {
  assert.deepEqual(analyticsLinkAttributes("mailto:person@example.com", "contact_page"), {
    "data-analytics-event": "contact_click",
    "data-analytics-source": "contact_page",
    "data-analytics-contact-method": "email",
  });
  assert.deepEqual(analyticsLinkAttributes("https://github.com/example/repo?tab=readme#top", "project_resource"), {
    "data-analytics-event": "github_click",
    "data-analytics-source": "project_resource",
    "data-analytics-link-url": "https://github.com/example/repo",
  });
  assert.deepEqual(analyticsLinkAttributes("https://www.linkedin.com/in/example", "footer_social"), {
    "data-analytics-event": "linkedin_click",
    "data-analytics-source": "footer_social",
  });
  assert.deepEqual(analyticsLinkAttributes("https://x.com/intent/post", "blog_share"), {
    "data-analytics-event": "social_link_click",
    "data-analytics-source": "blog_share",
    "data-analytics-platform": "x",
  });
  assert.deepEqual(analyticsLinkAttributes("/contact", "navbar_mobile"), {
    "data-analytics-event": "contact_click",
    "data-analytics-source": "navbar_mobile",
    "data-analytics-contact-method": "contact_page",
  });
  assert.deepEqual(resumeDownloadAttributes("navbar_desktop"), {
    "data-analytics-event": "resume_download",
    "data-analytics-source": "navbar_desktop",
    "data-analytics-file-type": "pdf",
  });
  assert.deepEqual(otherSocialLinkAttributes("contact_page"), {
    "data-analytics-event": "social_link_click",
    "data-analytics-source": "contact_page",
    "data-analytics-platform": "other",
  });
});

test("only intended annotated link interactions become click events", () => {
  assert.deepEqual(analyticsEventFromAttributes({
    analyticsEvent: "resume_download", analyticsFileType: "pdf", analyticsSource: "navbar_mobile",
  }), { event: "resume_download", file_type: "pdf", source_location: "navbar_mobile" });
  assert.deepEqual(analyticsEventFromAttributes({
    analyticsEvent: "github_click", analyticsLinkUrl: "https://github.com/example/repo", analyticsSource: "project_resource",
  }), { event: "github_click", link_url: "https://github.com/example/repo", source_location: "project_resource" });
  assert.deepEqual(analyticsEventFromAttributes({
    analyticsEvent: "linkedin_click", analyticsSource: "footer_social",
  }), { event: "linkedin_click", source_location: "footer_social" });
  assert.deepEqual(analyticsEventFromAttributes({
    analyticsEvent: "contact_click", analyticsContactMethod: "email", analyticsSource: "contact_page",
  }), { event: "contact_click", contact_method: "email", source_location: "contact_page" });
  assert.deepEqual(analyticsEventFromAttributes({
    analyticsEvent: "social_link_click", analyticsPlatform: "x", analyticsSource: "blog_share",
  }), { event: "social_link_click", platform: "x", source_location: "blog_share" });
  assert.equal(analyticsEventFromAttributes({
    analyticsEvent: "resume_download", analyticsFileType: "pdf", analyticsSource: "unknown",
  }), undefined);
  assert.equal(analyticsEventFromAttributes({
    analyticsEvent: "contact_submit", analyticsSource: "contact_page",
  }), undefined);
});

test("project views use safe identifiers and predefined category buckets", () => {
  assert.deepEqual(createProjectViewPayload("portfolio-redesign", "Web Development"), {
    event: "project_view",
    project_name: "portfolio-redesign",
    project_category: "web",
    source_location: "project_detail_page",
  });
  assert.deepEqual(createProjectViewPayload("Private Project / Person Name", "Internal Initiative"), {
    event: "project_view",
    project_name: "unknown_project",
    project_category: "other",
    source_location: "project_detail_page",
  });
});

test("analytics events create the dataLayer and deduplicate the same interaction token", () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const testWindow = { dataLayer: undefined as unknown };
  Object.defineProperty(globalThis, "window", { configurable: true, value: testWindow });

  try {
    const token = {};
    const payload = { event: "contact_submit", form_type: "contact_page", submission_status: "success" } as const;
    trackAnalyticsEvent(payload, token);
    trackAnalyticsEvent(payload, token);

    assert.deepEqual(testWindow.dataLayer, [payload]);
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
    else Reflect.deleteProperty(globalThis, "window");
  }
});
