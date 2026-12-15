import { defineModule } from "@aihot/contracts/modules";

export const agriModule = defineModule({
  name: "sections",
  en: true,
  pages: [
    { path: "sugarcane", file: "web/sugarcane.tsx", id: "agri-sugarcane", en: true },
    { path: "journals", file: "web/journals.tsx", id: "agri-journals", en: true },
    { path: "resources", file: "web/resources.tsx", id: "agri-resources", en: true },
  ],
  apiPaths: [/^\/api\/site\/(?:en\/)?agri(?:\/.*)?$/],
});
