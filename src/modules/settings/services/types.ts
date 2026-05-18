import { createActionName } from "../../../utils";

//#region [User Login]
export const LOGIN_REQUESTED = createActionName("LOGIN_REQUESTED");
//#endregion

//#region [User Logout]
export const LOGOUT_REQUESTED = createActionName("LOGOUT_REQUESTED");
//#endregion

//#region [Side Navigation]
export const SETTINGS_CHANGE_SIDENAV = createActionName("SETTINGS_CHANGE_SIDENAV");
export const SETTINGS_OPENED_MENU = createActionName("SETTINGS_OPENED_MENU");
export const SETTINGS_OPENED_MORE_MENU = createActionName("SETTINGS_OPENED_MORE_MENU");
export const SETTINGS_ACTIVE_MENU_ITEM = createActionName("SETTINGS_ACTIVE_MENUITEM");
export const SETTINGS_ACTIVE_MORE_MENU_ITEM = createActionName("SETTINGS_ACTIVE_MORE_MENUITEM");
export const SET_SIDE_NAV_OPEN = createActionName("SET_SIDE_NAV_OPEN"); // check this action constant
//#endregion

//#region [Report Mode]
export const REPORT_MODE_REQUEST = createActionName("REPORT_MODE_REQUEST");
export const REPORT_LOADING_STATE = createActionName("REPORT_LOADING_STATE");
export const REPORT_ERROR_STATE = createActionName("REPORT_ERROR_STATE");

export const RESET_REPORT_MODE_REQUEST = createActionName("RESET_REPORT_MODE_REQUEST");
export const RESET_REPORT_LOADING_STATE = createActionName("RESET_REPORT_LOADING_STATE");
export const RESET_REPORT_ERROR_STATE = createActionName("RESET_REPORT_ERROR_STATE");
//#endregion

//#region [Set Access Token form HOST Application]
export const SETTINGS_ACCESS_TOKEN_FROM_HOST = createActionName("SETTINGS_ACCESS_TOKEN_FROM_HOST");
export const SETTINGS_USERINFO_FROM_HOST = createActionName("SETTINGS_USERINFO_FROM_HOST");
export const SETTINGS_CLIENT_SLUG_FROM_HOST = createActionName("SETTINGS_CLIENT_SLUG_FROM_HOST");
export const SETTINGS_RESET_CLIENT_SLUG = createActionName("SETTINGS_RESET_CLIENT_SLUG");
export const SETTINGS_TENANT_ID_FROM_HOST = createActionName("SETTINGS_TENANT_ID_FROM_HOST");
export const SETTINGS_RESET_TENANT_ID = createActionName("SETTINGS_RESET_TENANT_ID");
//#endregion

//#region [User Permissions]
export const USER_PERMISSIONS_REQUEST = createActionName("USER_PERMISSIONS_REQUEST");
export const USER_PERMISSIONS_SUCCESS = createActionName("USER_PERMISSIONS_SUCCESS");
export const USER_PERMISSIONS_FAILURE = createActionName("USER_PERMISSIONS_FAILURE");
//#endregion
