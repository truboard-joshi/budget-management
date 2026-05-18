import { call, put, select, takeLeading } from "redux-saga/effects";
import { convertToErrorMessage } from "../../../../utils";
import { selectAccessToken } from "../../services/selectors";
import {
  fetchSiteListFailure,
  FetchSiteListRequestAction,
  fetchSiteListSuccess,
  FetchSiteListSuccessAction,
  onboardSiteDataFailure,
  OnboardSiteDataRequestAction,
  onboardSiteDataSuccess,
  OnboardSiteDataSuccessAction,
  resyncSiteDataFailure,
  ResyncSiteDataRequestAction,
  resyncSiteDataSuccess,
  ResyncSiteDataSuccessAction,
} from "./actions";
import { fetchSiteListAPI, onboardClientSiteAPI, syncSiteDataAPI } from "./api";
import { OnboardSiteDataResponse, ResyncSiteDataResponse, SiteListResponse } from "./dataTypes";
import * as settingTypes from "./types";
import { ErrorDetail } from "../../../../services/dataTypes";

function* watchFetchSiteListSaga(action: FetchSiteListRequestAction) {
  try {
    const accessToken: string = yield select(selectAccessToken);
    const result: SiteListResponse | null = yield call(fetchSiteListAPI, accessToken ?? "", action?.tenant_id);
    console.log({ result });
    if (result == null) {
      throw new Error("Failed to fetch site-list data.");
    } else {
      const next: FetchSiteListSuccessAction = yield call(fetchSiteListSuccess, result);
      yield put(next);
    }
  } catch (error: any) {
    console.error("[Site Onboarding Saga] Error in watchFetchSiteListSaga:", error);
    yield put(fetchSiteListFailure(error.message || "Failed to fetch user permissions"));
  }
}

function* watchOnboardSiteDataSaga(action: OnboardSiteDataRequestAction) {
  try {
    const accessToken: string = yield select(selectAccessToken);
    const result: OnboardSiteDataResponse | ErrorDetail | null = yield call(onboardClientSiteAPI, accessToken ?? "", action.tenant_id, action.site_id);
    if (result == null) {
      throw new Error("Failed to onboard site data.");
    } else {
      const next: OnboardSiteDataSuccessAction = yield call(onboardSiteDataSuccess, result as OnboardSiteDataResponse);
      yield put(next);

      // Call callback on success
      if (action.callback) {
        action.callback(true, "Site onboarded successfully");
      }
    }
  } catch (error: any) {
    let defaultMessage = "Failed to onboard site data.";
    if (error instanceof Error) {
      const errorObject = JSON.parse(error.message);
      defaultMessage = convertToErrorMessage(errorObject.errorObj) || defaultMessage;
    }
    yield put(onboardSiteDataFailure(defaultMessage || "Failed to onboard site data."));

    // Call callback on failure
    if (action.callback) {
      action.callback(false, defaultMessage);
    }
  }
}

function* watchResyncSiteDataSaga(action: ResyncSiteDataRequestAction): Generator<any, void, any> {
  try {
    const accessToken: string = yield select(selectAccessToken);
    const result: ResyncSiteDataResponse | ErrorDetail | null = yield call(syncSiteDataAPI, accessToken ?? "", action.tenant_id, action.site_id);
    if ((result as ErrorDetail).status === false || result === null) {
      throw new Error(JSON.stringify(result) || "Failed to resync site data.");
    } else {
      const next: ResyncSiteDataSuccessAction = yield call(resyncSiteDataSuccess, result as ResyncSiteDataResponse);
      yield put(next);

      // Call callback on success
      if (action.callback) {
        action.callback(true, "Site data resynced successfully");
      }
    }
  } catch (error: unknown) {
    let defaultMessage = "Failed to resync site data.";
    if (error instanceof Error) {
      const errorObject = JSON.parse(error.message);
      defaultMessage = convertToErrorMessage(errorObject.errorObj) || defaultMessage;
    }
    yield put(resyncSiteDataFailure(defaultMessage || "Failed to resync site data."));

    // Call callback on failure
    if (action.callback) {
      action.callback(false, defaultMessage);
    }
  }
}

function* watchSiteOnboardingSaga() {
  yield takeLeading(settingTypes.FETCH_SITE_LIST_REQUEST, watchFetchSiteListSaga);
  yield takeLeading(settingTypes.ONBOARD_SITE_DATA_REQUEST, watchOnboardSiteDataSaga);
  yield takeLeading(settingTypes.RESYNC_SITE_DATA_REQUEST, watchResyncSiteDataSaga);
}

export default watchSiteOnboardingSaga;
