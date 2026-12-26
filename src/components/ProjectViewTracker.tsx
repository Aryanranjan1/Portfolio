"use client";

import { useEffect, useRef } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics/events";
import { createProjectViewPayload } from "@/lib/analytics/project-view";

export default function ProjectViewTracker({
  slug,
  category,
}: {
  slug: string;
  category: string;
}) {
  const lastTrackedKey = useRef<string | null>(null);

  useEffect(() => {
    const payload = createProjectViewPayload(slug, category);
    const key = `${payload.project_name}:${payload.project_category}`;
    if (lastTrackedKey.current === key) return;
    lastTrackedKey.current = key;
    trackAnalyticsEvent(payload, { key });
  }, [category, slug]);

  return null;
}
