import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "hr", "de", "it", "nl"],
  defaultLocale: "en",
});
