import { all, fork } from "redux-saga/effects";
import budgetManagementSaga from "../modules/budget-managemant/services/saga";
import settingsSaga from "../modules/settings/services/saga";
export const sagaMapper = [fork(budgetManagementSaga), fork(settingsSaga)];

export default function* rootSaga() {
  yield all(sagaMapper);
}
