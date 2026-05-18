import { UserInfo, UserPermissionsResponse } from "../../../services/dataTypes";
import * as settingTypes from "./types";

//#region [Logout Request]
export type LogoutRequestAction = {
  type: typeof settingTypes.LOGOUT_REQUESTED;
};

export const logout = () => ({ type: settingTypes.LOGOUT_REQUESTED });
//#endregion

// Side Navigation
//#region [Setting Side Nav Change]
export type SettingSideNavChangeAction = {
  type: typeof settingTypes.SETTINGS_CHANGE_SIDENAV;
  value: boolean;
};

export const changeSettingSideNav = (value: boolean): SettingSideNavChangeAction => ({
  type: settingTypes.SETTINGS_CHANGE_SIDENAV,
  value,
});
export const changeSettingMoreSideNav = (value: boolean): SettingSideNavChangeAction => ({
  type: settingTypes.SETTINGS_CHANGE_SIDENAV,
  value,
});
//#endregion

//#region [Opened Sub-Menu]
export type SettingOpenedMenuAction = {
  type: typeof settingTypes.SETTINGS_OPENED_MENU;
  opened: boolean;
  key: string;
};
export const changeOpenedMenu = (opened: boolean, key: string): SettingOpenedMenuAction => ({
  type: settingTypes.SETTINGS_OPENED_MENU,
  opened,
  key,
});
//#endregion

//#region [Opened More Sub-Menu]
export type SettingOpenedMoreMenuAction = {
  type: typeof settingTypes.SETTINGS_OPENED_MORE_MENU;
  opened: boolean;
  key: string;
};
export const changeOpenedMoreMenu = (opened: boolean, key: string): SettingOpenedMoreMenuAction => ({
  type: settingTypes.SETTINGS_OPENED_MORE_MENU,
  opened,
  key,
});
//#endregion

//#region [Active Menu]
export type SettingActiveMenuAction = {
  type: typeof settingTypes.SETTINGS_ACTIVE_MENU_ITEM;
  value: string | boolean;
};
export const changeActiveMenuItem = (value: string | boolean): SettingActiveMenuAction => ({
  type: settingTypes.SETTINGS_ACTIVE_MENU_ITEM,
  value,
});
//#endregion

//#region [Active More Menu]
export type SettingActiveMoreMenuAction = {
  type: typeof settingTypes.SETTINGS_ACTIVE_MORE_MENU_ITEM;
  value: string | boolean;
};
export const changeActiveMoreMenuItem = (value: string | boolean): SettingActiveMoreMenuAction => ({
  type: settingTypes.SETTINGS_ACTIVE_MORE_MENU_ITEM,
  value,
});
//#endregion

//#region [Set Access Token form Host Application]
export type SetAccessTokenFromHostAction = {
  type: typeof settingTypes.SETTINGS_ACCESS_TOKEN_FROM_HOST;
  accessToken: string | undefined;
};

export const setAccessTokenFromHost = (accessToken: string | undefined): SetAccessTokenFromHostAction => ({
  type: settingTypes.SETTINGS_ACCESS_TOKEN_FROM_HOST,
  accessToken,
});
//#endregion

//#region [Hide/Show Report Mode]
export type ReportModeAction = {
  type: typeof settingTypes.REPORT_MODE_REQUEST;
  value?: boolean;
};
export const changeReportModeMenuItem = (value?: boolean): ReportModeAction => ({
  type: settingTypes.REPORT_MODE_REQUEST,
  value,
});
//#endregion

//#region [Report Error State]
export type ReportErrorStateAction = {
  type: typeof settingTypes.REPORT_ERROR_STATE;
  payload: { id: string; hasError: boolean };
};
export const setReportErrorState = (payload: { id: string; hasError: boolean }): ReportErrorStateAction => ({
  type: settingTypes.REPORT_ERROR_STATE,
  payload,
});
//#endregion

//#region [Reset Error State]
export type ResetErrorStateAction = {
  type: typeof settingTypes.RESET_REPORT_ERROR_STATE;
};
export const resetReportErrorState = (): ResetErrorStateAction => ({
  type: settingTypes.RESET_REPORT_ERROR_STATE,
});
//#endregion

//#region [Report Loading State]
export type ReportLoadingStateAction = {
  type: typeof settingTypes.REPORT_LOADING_STATE;
  value: boolean;
};
export const setReportLoadingState = (value: boolean): ReportLoadingStateAction => ({
  type: settingTypes.REPORT_LOADING_STATE,
  value,
});
//#endregion

//#region [Set UserInfo form Host Application]
export type SetUserInfoFromHostAction = {
  type: typeof settingTypes.SETTINGS_USERINFO_FROM_HOST;
  userInfo: UserInfo | undefined;
};

export const setUserInfoFromHost = (userInfo: UserInfo | undefined): SetUserInfoFromHostAction => ({
  type: settingTypes.SETTINGS_USERINFO_FROM_HOST,
  userInfo,
});
//#endregion

//#region [Set Client Slug form Host Application]
export type SetClientSlugFromHostAction = {
  type: typeof settingTypes.SETTINGS_CLIENT_SLUG_FROM_HOST;
  clientSlug: string | undefined;
  callback?: (() => void) | undefined;
};

export const setClientSlugFromHost = (clientSlug: string | undefined, callback?: (() => void) | undefined): SetClientSlugFromHostAction => ({
  type: settingTypes.SETTINGS_CLIENT_SLUG_FROM_HOST,
  clientSlug,
  callback,
});
//#endregion

//#region [Reset Client Slug]
export type ResetClientSlugAction = {
  type: typeof settingTypes.SETTINGS_RESET_CLIENT_SLUG;
};

export const resetClientSlug = (): ResetClientSlugAction => ({
  type: settingTypes.SETTINGS_RESET_CLIENT_SLUG,
});
//#endregion

//#region [Set Tenant ID form Host Application]
export type SetTenantIdFromHostAction = {
  type: typeof settingTypes.SETTINGS_TENANT_ID_FROM_HOST;
  tenantId: string | undefined;
};

export const setTenantIdFromHost = (tenantId: string | undefined): SetTenantIdFromHostAction => ({
  type: settingTypes.SETTINGS_TENANT_ID_FROM_HOST,
  tenantId,
});
//#endregion

//#region [Reset Tenant ID]
export type ResetTenantIdAction = {
  type: typeof settingTypes.SETTINGS_RESET_TENANT_ID;
};

export const resetTenantId = (): ResetTenantIdAction => ({
  type: settingTypes.SETTINGS_RESET_TENANT_ID,
});
//#endregion

//#region [User Permissions]
export type UserPermissionsRequestAction = {
  type: typeof settingTypes.USER_PERMISSIONS_REQUEST;
};

export type UserPermissionsSuccessAction = {
  type: typeof settingTypes.USER_PERMISSIONS_SUCCESS;
  payload: UserPermissionsResponse;
};

export type UserPermissionsFailureAction = {
  type: typeof settingTypes.USER_PERMISSIONS_FAILURE;
  error: string;
};

export const fetchUserPermissions = (): UserPermissionsRequestAction => ({
  type: settingTypes.USER_PERMISSIONS_REQUEST,
});

export const fetchUserPermissionsSuccess = (payload: UserPermissionsResponse): UserPermissionsSuccessAction => ({
  type: settingTypes.USER_PERMISSIONS_SUCCESS,
  payload,
});

export const fetchUserPermissionsFailure = (error: string): UserPermissionsFailureAction => ({
  type: settingTypes.USER_PERMISSIONS_FAILURE,
  error,
});
//#endregion

export const NON_SERIALIZABLE = [settingTypes.LOGIN_REQUESTED];

export type SettingsActions =
  // Logout
  | LogoutRequestAction

  // Side Navigation
  | SettingSideNavChangeAction
  | SettingOpenedMenuAction
  | SettingActiveMenuAction
  | SettingOpenedMoreMenuAction
  | SettingActiveMoreMenuAction

  //Set Acces Token from Host
  | SetAccessTokenFromHostAction

  //Set UserInfo from Host
  | SetUserInfoFromHostAction

  //Set Client Slug from Host
  | SetClientSlugFromHostAction

  // Reset Client Slug
  | ResetClientSlugAction

  //Set Tenant ID from Host
  | SetTenantIdFromHostAction

  // Reset Tenant ID
  | ResetTenantIdAction

  // Report Mode
  | ReportModeAction
  | ReportErrorStateAction
  | ReportLoadingStateAction

  // User Permissions
  | UserPermissionsRequestAction
  | UserPermissionsSuccessAction
  | UserPermissionsFailureAction;
