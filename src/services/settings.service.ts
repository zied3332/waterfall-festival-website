import { api } from "./api.service";

import type {
  UpdateWebsiteSettingsDto,
  WebsiteSettings,
} from "../types/settings";

export function getAdminSettings(): Promise<WebsiteSettings> {
  return api.get<WebsiteSettings>("/admin/settings");
}

export function updateAdminSettings(
  settings: UpdateWebsiteSettingsDto,
): Promise<WebsiteSettings> {
  return api.patch<WebsiteSettings>(
    "/admin/settings",
    settings,
  );
}

export { getPublicSettings } from "./public.service";
