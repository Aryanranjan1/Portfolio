"use client";

import { useEffect } from "react";
import { analyticsEventFromAttributes, trackAnalyticsEvent } from "@/lib/analytics/events";

export default function AnalyticsInteractionListener() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLElement>("[data-analytics-event]");
      if (!link) return;
      const payload = analyticsEventFromAttributes(link.dataset);
      if (payload) trackAnalyticsEvent(payload, event);
    }

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
