import { defineModule } from "@aihot/contracts/modules";

export const sectionsModule = defineModule({
  name: "sections",
  en: true,
  pages: [
    { path: "sections", file: "web/sections-index.tsx", id: "sections-index", en: true },
    { path: "sections/:slug", file: "web/section-detail.tsx", id: "section-detail", en: true },
  ],
  apiPaths: [/^\/api\/site\/sections(?:\/.*)?$/],
});
