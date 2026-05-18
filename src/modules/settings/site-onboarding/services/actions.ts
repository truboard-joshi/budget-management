import { OnboardSiteDataResponse, ResyncSiteDataResponse, SiteListResponse } from "./dataTypes";
import * as settingTypes from "./types";

//#region [Fetch Site List]
export type FetchSiteListRequestAction = {
  type: typeof settingTypes.FETCH_SITE_LIST_REQUEST;
  tenant_id: string;
  client_slug?: string;
};
export const fetchSiteListRequest = (tenant_id: string, client_slug?: string): FetchSiteListRequestAction => ({
  type: settingTypes.FETCH_SITE_LIST_REQUEST,
  tenant_id,
  client_slug,
});

export type FetchSiteListSuccessAction = {
  type: typeof settingTypes.FETCH_SITE_LIST_SUCCEEDED;
  payload: SiteListResponse;
};
export const fetchSiteListSuccess = (payload: SiteListResponse): FetchSiteListSuccessAction => ({
  type: settingTypes.FETCH_SITE_LIST_SUCCEEDED,
  payload,
});

export type FetchSiteListFailureAction = {
  type: typeof settingTypes.FETCH_SITE_LIST_FAILED;
  error?: string;
};
export const fetchSiteListFailure = (error?: string): FetchSiteListFailureAction => ({
  type: settingTypes.FETCH_SITE_LIST_FAILED,
  error,
});
//#endregion

//#region [Onboard Site Data]
export type OnboardSiteDataRequestAction = {
  type: typeof settingTypes.ONBOARD_SITE_DATA_REQUEST;
  tenant_id: string;
  site_id: string;
  client_id?: string;
  callback?: (success: boolean, message?: string) => void;
};
export const onboardSiteDataRequest = (
  tenant_id: string,
  site_id: string,
  client_id?: string,
  callback?: (success: boolean, message?: string) => void,
): OnboardSiteDataRequestAction => ({
  type: settingTypes.ONBOARD_SITE_DATA_REQUEST,
  tenant_id,
  site_id,
  client_id,
  callback,
});

export type OnboardSiteDataSuccessAction = {
  type: typeof settingTypes.ONBOARD_SITE_DATA_SUCCEEDED;
  payload: OnboardSiteDataResponse;
};
export const onboardSiteDataSuccess = (payload: OnboardSiteDataResponse): OnboardSiteDataSuccessAction => ({
  type: settingTypes.ONBOARD_SITE_DATA_SUCCEEDED,
  payload,
});

export type OnboardSiteDataFailureAction = {
  type: typeof settingTypes.ONBOARD_SITE_DATA_FAILED;
  error: string;
};
export const onboardSiteDataFailure = (error: string): OnboardSiteDataFailureAction => ({
  type: settingTypes.ONBOARD_SITE_DATA_FAILED,
  error,
});
//#endregion

//#region [Resync Site Data]
export type ResyncSiteDataRequestAction = {
  type: typeof settingTypes.RESYNC_SITE_DATA_REQUEST;
  tenant_id: string;
  site_id: string;
  client_id?: string;
  callback?: (success: boolean, message?: string) => void;
};
export const resyncSiteDataRequest = (
  tenant_id: string,
  site_id: string,
  client_id?: string,
  callback?: (success: boolean, message?: string) => void,
): ResyncSiteDataRequestAction => ({
  type: settingTypes.RESYNC_SITE_DATA_REQUEST,
  tenant_id,
  site_id,
  client_id,
  callback,
});

export type ResyncSiteDataSuccessAction = {
  type: typeof settingTypes.RESYNC_SITE_DATA_SUCCEEDED;
  payload: ResyncSiteDataResponse;
};
export const resyncSiteDataSuccess = (payload: ResyncSiteDataResponse): ResyncSiteDataSuccessAction => ({
  type: settingTypes.RESYNC_SITE_DATA_SUCCEEDED,
  payload,
});

export type ResyncSiteDataFailureAction = {
  type: typeof settingTypes.RESYNC_SITE_DATA_FAILED;
  error: string;
};
export const resyncSiteDataFailure = (error: string): ResyncSiteDataFailureAction => ({
  type: settingTypes.RESYNC_SITE_DATA_FAILED,
  error,
});
//#endregion

export type SiteOnboardingActions =
  //  Fetch Site List
  | FetchSiteListRequestAction
  | FetchSiteListSuccessAction
  | FetchSiteListFailureAction

  //  Onboard Site Data
  | OnboardSiteDataRequestAction
  | OnboardSiteDataSuccessAction
  | OnboardSiteDataFailureAction

  // Resync Site Data
  | ResyncSiteDataRequestAction
  | ResyncSiteDataSuccessAction
  | ResyncSiteDataFailureAction;
