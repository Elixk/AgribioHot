// What the site's modules add to the web pages (site/modules/index.ts).
import type { WebModule } from "@aihot/web/modules";
import { agriToolsWebModule, sectionsWebModule } from "@aihot/module-sections/web";

export const WEB_MODULES: readonly WebModule[] = [sectionsWebModule, agriToolsWebModule];
