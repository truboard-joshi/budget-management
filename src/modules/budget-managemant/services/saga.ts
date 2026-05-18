import {
  call,
  put,
  select,
  takeEvery,
  takeLatest,
  takeLeading,
} from "redux-saga/effects";
import { convertToErrorMessage, parseAPIError } from "../../../utils";
import {
  fetchBudgetRevisionsListAPI,
  fetchGenerationSubtypesListAPI,
  downloadBudgetTemplateAPI,
  budgetRevisionDetailsAPI,
  uploadBudgetTemplateAPI,
  exportBudgetReportAPI,
  fetchSettingsSubtypesAPI,
  modifyGenerationSubtypesAPI,
} from "./api";
import {
  generationSubtypesGetFailed,
  generationSubtypesGetSucceeded,
  BudgetRevisionListGetRequestAction,
  BudgetRevisionListGetSucceededAction,
  budgetRevisionListGetSucceeded,
  budgetRevisionListGetFailed,
  FetchGenerationSubtypesGetRequestAction,
  FetchGenerationSubtypesGetSucceededAction,
  BudgetTemplateDownloadRequestAction,
  budgetTemplateDownloadSucceeded,
  budgetTemplateDownloadFailed,
  GetBudgetRevisionDetailsRequestAction,
  fetchBudgetRevisionDetailsSucceeded,
  fetchBudgetRevisionDetailsFailed,
  GetBudgetRevisionDetailsSucceededAction,
  BudgetTemplateUploadRequestAction,
  budgetTemplateUploadSucceeded,
  budgetTemplateUploadFailed,
  BudgetExportTableRequestAction,
  budgetExportTableSucceeded,
  BudgetExportTableSucceededAction,
  budgetExportTableFailed,
  GetGenerationSubtypesRequestAction,
  getGenerationSubtypesSucceeded,
  getGenerationSubtypesFailed,
  FetchSettingsSubtypesRequestAction,
  settingsSubtypesGetSucceeded,
  settingsSubtypesGetFailed,
  ModifyGenerationSubtypesRequestAction,
  modifyGenerationSubtypesSucceeded,
  modifyGenerationSubtypesFailed,
} from "./actions";
import * as types from "./types";
import {
  BudgetDetailResponse,
  BudgetRevisionListData,
  BudgetUploadResponse,
  GenerationSubtype,
} from "./dataTypes";
import { SagaIterator } from "redux-saga";
import { selectAccessToken, selectUserInfo } from "../../settings/services/selectors";
import { CustomAPIResponseError } from "../../../services/errors";
import { showToast } from "../../../layouts/tailwind/common/Toast";

function* handleGetBudgetRevisionsList(
  action: BudgetRevisionListGetRequestAction,
) {
  try {
    const token: string | undefined = yield select(selectAccessToken);
    if (!token) throw new Error("Access Token required");

    const result: BudgetRevisionListData[] | null = yield call(
      fetchBudgetRevisionsListAPI,
      token,
      action?.client_uuid,
      action?.budget_type,
      action?.page_size,
      action?.revision_number,
    );

    if (!result || result === null) {
      throw new Error(
        JSON.stringify(result) || "Failed to fetch budget revision list.",
      );
    } else {
      const next: BudgetRevisionListGetSucceededAction = yield call(
        budgetRevisionListGetSucceeded,
        result,
      );
      yield put(next);
      if (action.onSuccess) {
        action.onSuccess(result);
      }
    }
  } catch (error: unknown) {
    let message = "Failed to fetch budget revision lists.";
    if (error instanceof CustomAPIResponseError) {
      message =
        error.message || convertToErrorMessage(error.errorObj) || message;
    } else if (error instanceof Error) {
      message = error.message || message;
    }

    if (!message || message === "API Error") {
      message = "Failed to fetch budget revision lists.";
    }

    if (action.callback) {
      yield call(action.callback, false, message);
    } else {
      yield call(
        showToast,
        "error",
        "Failed to fetch budget revision lists",
        message,
      );
    }
    yield put(budgetRevisionListGetFailed(message));
  }
}

function* handleGetBudgetRevisionDetails(
  action: GetBudgetRevisionDetailsRequestAction,
) {
  try {
    const token: string | undefined = yield select(selectAccessToken);
    if (!token) throw new Error("Access Token required");

    const result: BudgetDetailResponse[] | null = yield call(
      budgetRevisionDetailsAPI,
      token,
      action.budgetType,
      action.params || {},
    );
    if (!result || result === null) {
      throw new Error(
        JSON.stringify(result) || "Failed to fetch budget revision details.",
      );
    } else {
      const next: GetBudgetRevisionDetailsSucceededAction = yield call(
        fetchBudgetRevisionDetailsSucceeded,
        action.budgetType,
        result,
      );
      yield put(next);
    }
  } catch (error: unknown) {
    let message = "Failed to fetch budget revision details";
    if (error instanceof CustomAPIResponseError) {
      message =
        error.message || convertToErrorMessage(error.errorObj) || message;
    } else if (error instanceof Error) {
      message = error.message || message;
    }

    if (!message || message === "API Error") {
      message = "Failed to fetch budget revision details";
    }

    if (action.callback) {
      yield call(action.callback, false, message);
    } else {
      yield call(
        showToast,
        "error",
        "Budget revision details fetch failed",
        message,
      );
    }

    yield put(fetchBudgetRevisionDetailsFailed(message));
  }
}

function* handleGetGenerationSubtypesList(
  action: FetchGenerationSubtypesGetRequestAction,
) {
  try {
    const token: string | undefined = yield select(selectAccessToken);
    if (!token) throw new Error("Access Token required");

    const result: GenerationSubtype[] | null = yield call(
      fetchGenerationSubtypesListAPI,
      token,
      action.client_uuid,
    );

    if (!result || result === null) {
      throw new Error(
        JSON.stringify(result) || "Failed to fetch generation subtypes list.",
      );
    } else {
      const next: FetchGenerationSubtypesGetSucceededAction = yield call(
        generationSubtypesGetSucceeded,
        result,
      );
      yield put(next);
    }
  } catch (error: unknown) {
    let message = "Failed to fetch generation subtypes list.";
    if (error instanceof CustomAPIResponseError) {
      message = convertToErrorMessage(error.errorObj) || message;
    } else if (error instanceof Error) {
      message = error.message || message;
    }

    if (action.callback) {
      yield call(action.callback, false, message);
    } else {
      yield call(
        showToast,
        "error",
        "Generation subtypes fetch failed",
        message,
      );
    }

    yield put(generationSubtypesGetFailed(message));
  }
}

function* handleDownloadBudgetTemplate(
  action: BudgetTemplateDownloadRequestAction,
) {
  try {
    const token: string | undefined = yield select(selectAccessToken);
    if (!token) throw new Error("Access Token required");

    const { client_id, budgetType } = action;
    const result: Blob = yield call(
      downloadBudgetTemplateAPI,
      token,
      client_id,
      budgetType,
    );

    // Trigger file download
    if (result) {
      yield put(budgetTemplateDownloadSucceeded());
      showToast(
        "success",
        "Template Downloaded",
        "The template has been downloaded successfully.",
      );
    } else {
      throw new Error("No file data received");
    }
  } catch (error: unknown) {
    let message = "Failed to download budget template";
    if (error instanceof CustomAPIResponseError) {
      message = convertToErrorMessage(error.errorObj) || message;
    } else if (error instanceof Error) {
      message = error.message || message;
    }

    if (action.callback) {
      yield call(action.callback, false);
    } else {
      yield call(
        showToast,
        "error",
        "Budget template download failed",
        message,
      );
    }
    yield put(budgetTemplateDownloadFailed(message));
  }
}

function* handleExportBudgetTable(action: BudgetExportTableRequestAction) {
  try {
    const token: string | undefined = yield select(selectAccessToken);
    if (!token) throw new Error("Access Token required");

    const { params } = action;
    const result: Blob = yield call(
      exportBudgetReportAPI,
      token,
      params.client_uuid,
      params.budget_type,
      params.start_date,
      params.end_date,
    );

    // Trigger file download
    if (result) {
      const next: BudgetExportTableSucceededAction = yield call(
        budgetExportTableSucceeded,
      );
      yield put(next);
      showToast(
        "success",
        "Budget Exported",
        "The budget has been exported successfully.",
      );
    } else {
      throw new Error("No file data received");
    }
  } catch (error: unknown) {
    const parsedError = parseAPIError(error);

    const message =
      parsedError instanceof CustomAPIResponseError
        ? convertToErrorMessage(parsedError.errorObj)
        : parsedError.message;

    if (action.callback) {
      yield call(action.callback, false, message);
    } else {
      yield call(
        showToast,
        "error",
        "Budget template download failed",
        message,
      );
    }
    yield put(budgetExportTableFailed(message));
  }
}

function* handleUploadBudgetTemplate(
  action: BudgetTemplateUploadRequestAction,
): SagaIterator {
  try {
    const token: string | undefined = yield select(selectAccessToken);
    if (!token) throw new Error("Access Token required");

    const { data } = action;
    const response: BudgetUploadResponse = yield call(
      uploadBudgetTemplateAPI,
      token,
      data.client_uuid,
      data.budget_type,
      data.effective_date,
      data.excel_file,
    );

    const message = response?.message || "";

    // Check if the response actually indicates a failure despite a 200 OK status
    // We check for "No valid data" or an empty message
    const isInvalidData = message.toLowerCase().includes("no valid data");

    if (!message || isInvalidData) {
      // 1. Handle "Soft" Errors (Valid API call, but invalid content)
      yield put(budgetTemplateUploadFailed(message || "No valid data found"));

      if (action.callback) {
        action.callback(false, message || "No valid data to import");
      } else {
        showToast(
          "error",
          "Upload Failed",
          message || "No valid data to import. Please check your file.",
        );
      }
    } else {
      // 2. Handle True Success
      yield put(budgetTemplateUploadSucceeded(response));

      if (action.callback) {
        action.callback(true, message);
      } else {
        showToast(
          "success",
          "Upload successful",
          message || "Budget updated successfully.",
        );
      }
    }
  } catch (error) {
    // 3. Handle Network/Server Errors
    const errorMsg = String(error) || "Failed to upload budget template data";

    yield put(budgetTemplateUploadFailed(errorMsg));

    if (action.callback) {
      action.callback(false, errorMsg);
    } else {
      showToast("error", "Upload Failed", errorMsg);
    }
  }
}

function* getGenerationSubtypesSaga(
  action: GetGenerationSubtypesRequestAction,
): SagaIterator {
  try {
    const token: string | undefined = yield select(selectAccessToken);
    if (!token) throw new Error("Access Token required");

    const response: GenerationSubtype[] = yield call(
      fetchSettingsSubtypesAPI,
      token,
      action.clientUuid,
    );

    yield put(getGenerationSubtypesSucceeded(response || []));
  } catch (error) {
    yield put(
      getGenerationSubtypesFailed(
        String(error) || "Failed to fetch generation subtypes",
      ),
    );
  }
}

function* handleGetSettingsSubtypes(
  action: FetchSettingsSubtypesRequestAction,
): SagaIterator {
  try {
    const token: string | undefined = yield select(selectAccessToken);
    if (!token) throw new Error("Access Token required");

    const response: GenerationSubtype[] = yield call(
      fetchSettingsSubtypesAPI,
      token,
      action.client_uuid,
    );

    yield put(settingsSubtypesGetSucceeded(response || []));
    if (action.callback) action.callback(true);
  } catch (error) {
    yield put(settingsSubtypesGetFailed(String(error)));
    if (action.callback) action.callback(false, String(error));
  }
}

function* handleModifyGenerationSubtypes(
  action: ModifyGenerationSubtypesRequestAction,
): SagaIterator {
  try {
    const token: string | undefined = yield select(selectAccessToken);
    if (!token) throw new Error("Access Token required");

    const userInfo: { email?: string } | undefined =
      yield select(selectUserInfo);
    const userEmail = action.userEmail || userInfo?.email || "";

    yield call(modifyGenerationSubtypesAPI, token, userEmail, action.body);

    yield put(modifyGenerationSubtypesSucceeded());
    showToast("success", "Generation subtypes updated successfully");

    // Re-fetch settings subtypes after modify
    yield put(settingsSubtypesGetSucceeded([]));
    yield put({
      type: types.TG_BUDGET_SETTINGS_SUBTYPES_GET_REQUEST,
      client_uuid: action.client_uuid,
    });

    if (action.callback) action.callback(true);
  } catch (error) {
    const errMsg = String(error) || "Failed to modify generation subtypes";
    yield put(modifyGenerationSubtypesFailed(errMsg));
    showToast("error", errMsg);
    if (action.callback) action.callback(false, errMsg);
  }
}

export default function* budgetManagementSaga() {
  yield takeLatest(
    types.TG_BUDGET_REVISION_LIST_GET_REQUEST,
    handleGetBudgetRevisionsList,
  );
  yield takeLatest(
    types.TG_BUDGET_REVISION_DETAILS_GET_REQUEST,
    handleGetBudgetRevisionDetails,
  );
  yield takeLatest(
    types.TG_BUDGET_GENERATION_SUBTYPES_GET_REQUEST,
    handleGetGenerationSubtypesList,
  );

  yield takeLeading(
    types.TG_BUDGET_TEMPLATE_DOWNLOAD_REQUEST,
    handleDownloadBudgetTemplate,
  );
  yield takeLeading(
    types.TG_BUDGET_TEMPLATE_UPLOAD_REQUEST,
    handleUploadBudgetTemplate,
  );
  yield takeLeading(
    types.TG_BUDGET_EXPORT_TABLE_REQUEST,
    handleExportBudgetTable,
  );
  yield takeEvery(
    types.FIXED_ASSET_GENERATION_SUBTYPES_REQUEST,
    getGenerationSubtypesSaga,
  );
  yield takeLatest(
    types.TG_BUDGET_SETTINGS_SUBTYPES_GET_REQUEST,
    handleGetSettingsSubtypes,
  );
  yield takeLeading(
    types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_REQUEST,
    handleModifyGenerationSubtypes,
  );
  // later can change to takeLatest or takeLeading based on requirements
  // yield takeEvery(types.TG_BUDGET_POST_REQUEST, handleBudgetPost);
}
