import { Action, Dispatch, Middleware } from "redux";
import { configureStore } from "@reduxjs/toolkit";
import { createLogger } from "redux-logger";
import { persistStore } from "redux-persist";
import createSagaMiddleware, { AnyAction } from "redux-saga";
import rootReducer from "./rootReducer";
import rootSaga from "./rootSaga";

// import { NON_SERIALIZABLE as SETTINGS_NON_SERIALIZABLE } from "../modules/settings/services/actions";
const typesToExclude: string[] = [];

// const dev = process.env.NODE_ENV !== "production" && process.env.NODE_ENV !== "test";

const sagaMiddleware = createSagaMiddleware();

const makeStore = (initialState: any = {}) => {
  const loggerMiddleware = createLogger({
    predicate: (_getState: any, action: AnyAction) => !typesToExclude.includes(action.type),
  });

  // const middlewares: Middleware<NonNullable<unknown>, any, Dispatch<AnyAction>>[] = [];
  const middlewares: Middleware<any, any, Dispatch<Action>>[] = [];
  middlewares.push(loggerMiddleware);
  // if (dev) {
  // }

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: initialState,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: ["persist/PERSIST"],
        },
      }).prepend(sagaMiddleware),
    // .concat(...middlewares),
  });

  const persistor = persistStore(store, undefined, () => sagaMiddleware.run(rootSaga));
  return { persistor, store };
};

const appStore = makeStore();

export default appStore;
