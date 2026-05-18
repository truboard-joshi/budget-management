import { createActionName } from "../../../../utils";

//#region [Fetch Site List]
export const FETCH_SITE_LIST_REQUEST = createActionName("FETCH_SITE_LIST_REQUEST");
export const FETCH_SITE_LIST_SUCCEEDED = createActionName("FETCH_SITE_LIST_SUCCEEDED");
export const FETCH_SITE_LIST_FAILED = createActionName("FETCH_SITE_LIST_FAILED");
//#endregion

//#region [Onboard Site Data]
export const ONBOARD_SITE_DATA_REQUEST = createActionName("ONBOARD_SITE_DATA_REQUEST");
export const ONBOARD_SITE_DATA_SUCCEEDED = createActionName("ONBOARD_SITE_DATA_SUCCEEDED");
export const ONBOARD_SITE_DATA_FAILED = createActionName("ONBOARD_SITE_DATA_FAILED");
//#endregion

//#region [Resync Site Data]
export const RESYNC_SITE_DATA_REQUEST = createActionName("RESYNC_SITE_DATA_REQUEST");
export const RESYNC_SITE_DATA_SUCCEEDED = createActionName("RESYNC_SITE_DATA_SUCCEEDED");
export const RESYNC_SITE_DATA_FAILED = createActionName("RESYNC_SITE_DATA_FAILED");
//#endregion
