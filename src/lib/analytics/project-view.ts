import type { AnalyticsEventPayload, ProjectCategory } from "./events";

export type ProjectViewPayload = Extract<AnalyticsEventPayload, { event: "project_view" }>;

const categoryAliases: Record<string, ProjectCategory> = {
  web: "web", website: "web", "web development": "web", "web app": "web",
  mobile: "mobile", "mobile app": "mobile", ios: "mobile", android: "mobile",
  ai: "ai_ml", "ai/ml": "ai_ml", "machine learning": "ai_ml", "artificial intelligence": "ai_ml",
  data: "data", "data science": "data", analytics: "data",
  design: "design", ui: "design", ux: "design", "ui/ux": "design",
  software: "software", "developer tool": "software", "developer tools": "software",
};

function normalizeProjectName(slug: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : "unknown_project";
}

function normalizeProjectCategory(value: string): ProjectCategory {
  return categoryAliases[value.trim().toLowerCase()] ?? "other";
}

export function createProjectViewPayload(slug: string, category: string): ProjectViewPayload {
  return {
    event: "project_view",
    project_name: normalizeProjectName(slug),
    project_category: normalizeProjectCategory(category),
    source_location: "project_detail_page",
  };
}
