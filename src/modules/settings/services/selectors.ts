import { AppState } from "../../../services/appState";
import { prefix } from "../../../utils/constants";

export const selectAccessToken = (state: AppState) => state[`${prefix}_settings`].userSettings.accessToken;
export const selectClientSlug = (state: AppState) => state[`${prefix}_settings`].userSettings.clientSlug;
export const selectTenantId = (state: AppState) => state[`${prefix}_settings`].userSettings.tenantId;
export const selectSideNavigation = (state: AppState) => state[`${prefix}_settings`].userSettings.navigation;
export const selectSettingsLoaders = (state: AppState) => state[`${prefix}_settings`].userSettings.loader;
export const selectReportMode = (state: AppState) => state[`${prefix}_settings`].userSettings.reportMode;
export const selectReportErrors = (state: AppState) => state[`${prefix}_settings`].userSettings.reportErrors;
export const selectUserInfo = (state: AppState) => state[`${prefix}_settings`].userSettings.userInfo;
export const selectUserPermissions = (state: AppState) => state[`${prefix}_settings`].userSettings.userPermissions;
