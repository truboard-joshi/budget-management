import { all, call, put, takeEvery, select } from "redux-saga/effects";
import { getData, API_ENDPOINT } from "../../../utils/api";
import { UserPermissionsResponse } from "../../../services/dataTypes";
import watchSiteOnboardingSaga from "../site-onboarding/services/saga";
import { selectAccessToken } from "./selectors";
import * as actions from "./actions";
import * as settingTypes from "./types";

function* fetchUserPermissionsSaga(): Generator<any, void, any> {
  try {
    const token: string = yield select(selectAccessToken);
    const url = `${API_ENDPOINT}/users/permissions/`;

    const response: UserPermissionsResponse = yield call(getData, url, token ?? "");
    yield put(actions.fetchUserPermissionsSuccess(response));
  } catch (error: any) {
    yield put(actions.fetchUserPermissionsFailure(error.message || "Failed to fetch user permissions"));
  }
}

function* watchFetchUserPermissions() {
  yield takeEvery(settingTypes.USER_PERMISSIONS_REQUEST, fetchUserPermissionsSaga);
}

export default function* settingsSaga() {
  console.log("[Settings Saga] Initializing settings saga...");
  yield all([watchFetchUserPermissions(), watchSiteOnboardingSaga()]);
}
