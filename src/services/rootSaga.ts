import { all, fork } from "redux-saga/effects";
import budgetManagementSaga from "../modules/budget-managemant/services/saga";
export const sagaMapper = [fork(budgetManagementSaga)];

export default function* rootSaga() {
  yield all(sagaMapper);
}
