import { combineReducers } from "redux";
import { persistReducer } from "redux-persist";
import { LOGOUT_REQUESTED } from "../modules/settings/services/types";
import { prefix, storageKeys } from "../utils/constants";
import storageData from "../utils/storage";
import { budgetManagementReducer } from "../modules/budget-managemant/services/reducer";
import settingsReducer from "../modules/settings/services/reducer";

const storage = storageData;

const config = {
  storage: storage,
  key: storageKeys.root,
};

export const reducerMapper = {
  [`${prefix}_budgetManagement`]: budgetManagementReducer,
  [`${prefix}_settings`]: settingsReducer, // TODO: Whitelist?!
};

const appReducer = combineReducers(reducerMapper);
// export type RootReducer = ReturnType<typeof appReducer>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rootReducer = (state: any, action: any) => {
  if (action.type === LOGOUT_REQUESTED) {
    state = undefined;
    /**
     * To not reset a reducer:
      const { topic } = state;
      state = { topic };
     */
    Object.values(storageKeys).forEach(key => storage.removeItem("persist:" + key));
  }
  return appReducer(state, action);
};

export default persistReducer(config, rootReducer);
