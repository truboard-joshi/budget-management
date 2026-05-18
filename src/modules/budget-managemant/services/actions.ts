import {
  GenerationSubtype,
  BudgetRevisionListData,
  BudgetRevisionDetailsParams,
  BudgetDetailResponse,
  BudgetExportParams,
  BudgetUploadTemplateParams,
  BudgetUploadResponse,
  ModifyGenerationSubtypesBody,
} from "./dataTypes";
import * as types from "./types";

//#region [Download Budget Template]
// request
export type BudgetTemplateDownloadRequestAction = {
  type: typeof types.TG_BUDGET_TEMPLATE_DOWNLOAD_REQUEST;
  client_id: string;
  budgetType: string;
  callback?: (success: boolean, message?: string) => void;
};
export const requestBudgetTemplateDownload = (
  client_id: string,
  budgetType: string,
  callback?: (success: boolean, message?: string) => void,
): BudgetTemplateDownloadRequestAction => ({
  type: types.TG_BUDGET_TEMPLATE_DOWNLOAD_REQUEST,
  client_id,
  budgetType,
  callback,
});

// success
export type BudgetTemplateDownloadSucceededAction = {
  type: typeof types.TG_BUDGET_TEMPLATE_DOWNLOAD_SUCCEEDED;
};
export const budgetTemplateDownloadSucceeded =
  (): BudgetTemplateDownloadSucceededAction => ({
    type: types.TG_BUDGET_TEMPLATE_DOWNLOAD_SUCCEEDED,
  });

// failed
export type BudgetTemplateDownloadFailedAction = {
  type: typeof types.TG_BUDGET_TEMPLATE_DOWNLOAD_FAILED;
  error?: string;
};
export const budgetTemplateDownloadFailed = (
  error?: string,
): BudgetTemplateDownloadFailedAction => ({
  type: types.TG_BUDGET_TEMPLATE_DOWNLOAD_FAILED,
  error,
});
//#endregion

//#region [Get Budget Revision List]
// request
export type BudgetRevisionListGetRequestAction = {
  type: typeof types.TG_BUDGET_REVISION_LIST_GET_REQUEST;
  client_uuid: string;
  budget_type?: string;
  page_size?: number;
  revision_number?: number;
  onSuccess?: (data: BudgetRevisionListData[]) => void;
  callback?: (success: boolean, message?: string) => void;
};
export const requestBudgetRevisionList = (
  client_uuid: string,
  budget_type?: string,
  page_size: number = 10,
  revision_number?: number,
  onSuccess?: (data: BudgetRevisionListData[]) => void,
  callback?: (success: boolean, message?: string) => void,
): BudgetRevisionListGetRequestAction => ({
  type: types.TG_BUDGET_REVISION_LIST_GET_REQUEST,
  client_uuid,
  budget_type,
  page_size,
  revision_number,
  onSuccess,
  callback,
});

// success
export type BudgetRevisionListGetSucceededAction = {
  type: typeof types.TG_BUDGET_REVISION_LIST_GET_SUCCEEDED;
  result: BudgetRevisionListData[];
};
export const budgetRevisionListGetSucceeded = (
  result: BudgetRevisionListData[],
): BudgetRevisionListGetSucceededAction => ({
  type: types.TG_BUDGET_REVISION_LIST_GET_SUCCEEDED,
  result,
});

// failed
export type BudgetRevisionListGetFailedAction = {
  type: typeof types.TG_BUDGET_REVISION_LIST_GET_FAILED;
  error?: string;
};
export const budgetRevisionListGetFailed = (
  error?: string,
): BudgetRevisionListGetFailedAction => ({
  type: types.TG_BUDGET_REVISION_LIST_GET_FAILED,
  error,
});
//#endregion

//#region [Get Budget Generation Subtypes]
// request
export type FetchGenerationSubtypesGetRequestAction = {
  type: typeof types.TG_BUDGET_GENERATION_SUBTYPES_GET_REQUEST;
  client_uuid: string;
  callback?: (success: boolean, message?: string) => void;
};
export const requestGenerationSubtypesList = (
  client_uuid: string,
  callback?: (success: boolean, message?: string) => void,
): FetchGenerationSubtypesGetRequestAction => ({
  type: types.TG_BUDGET_GENERATION_SUBTYPES_GET_REQUEST,
  client_uuid,
  callback,
});

// success
export type FetchGenerationSubtypesGetSucceededAction = {
  type: typeof types.TG_BUDGET_GENERATION_SUBTYPES_GET_SUCCEEDED;
  result: GenerationSubtype[];
};
export const generationSubtypesGetSucceeded = (
  result: GenerationSubtype[],
): FetchGenerationSubtypesGetSucceededAction => ({
  type: types.TG_BUDGET_GENERATION_SUBTYPES_GET_SUCCEEDED,
  result,
});

// failed
export type FetchGenerationSubtypesGetFailedAction = {
  type: typeof types.TG_BUDGET_GENERATION_SUBTYPES_GET_FAILED;
  error?: string;
};
export const generationSubtypesGetFailed = (
  error?: string,
): FetchGenerationSubtypesGetFailedAction => ({
  type: types.TG_BUDGET_GENERATION_SUBTYPES_GET_FAILED,
  error,
});

// reset
export type GenerationSubtypesResetAction = {
  type: typeof types.TG_BUDGET_GENERATION_SUBTYPES_RESET;
};
export const generationSubtypesReset = (): GenerationSubtypesResetAction => ({
  type: types.TG_BUDGET_GENERATION_SUBTYPES_RESET,
});
//#endregion

//#region [Get Budget Revision Details]
// request
export type GetBudgetRevisionDetailsRequestAction = {
  type: typeof types.TG_BUDGET_REVISION_DETAILS_GET_REQUEST;
  budgetType: string;
  params: BudgetRevisionDetailsParams;
  callback?: (success: boolean, message?: string) => void;
};
export const fetchBudgetRevisionDetailsRequest = (
  budgetType: string,
  params: BudgetRevisionDetailsParams,
  callback?: (success: boolean, message?: string) => void,
): GetBudgetRevisionDetailsRequestAction => ({
  type: types.TG_BUDGET_REVISION_DETAILS_GET_REQUEST,
  budgetType,
  params,
  callback,
});

// success
export type GetBudgetRevisionDetailsSucceededAction = {
  type: typeof types.TG_BUDGET_REVISION_DETAILS_GET_SUCCEEDED;
  budgetType: string;
  result: BudgetDetailResponse[];
};
export const fetchBudgetRevisionDetailsSucceeded = (
  budgetType: string,
  result: BudgetDetailResponse[],
): GetBudgetRevisionDetailsSucceededAction => ({
  type: types.TG_BUDGET_REVISION_DETAILS_GET_SUCCEEDED,
  budgetType,
  result,
});

// failed
export type GetBudgetRevisionDetailsFailedAction = {
  type: typeof types.TG_BUDGET_REVISION_DETAILS_GET_FAILED;
  error?: string;
};
export const fetchBudgetRevisionDetailsFailed = (
  error?: string,
): GetBudgetRevisionDetailsFailedAction => ({
  type: types.TG_BUDGET_REVISION_DETAILS_GET_FAILED,
  error,
});

// reset
export type GetBudgetRevisionDetailsResetAction = {
  type: typeof types.TG_BUDGET_REVISION_DETAILS_RESET;
};
export const fetchBudgetRevisionDetailsReset =
  (): GetBudgetRevisionDetailsResetAction => ({
    type: types.TG_BUDGET_REVISION_DETAILS_RESET,
  });
//#endregion

//#region [Budget Template Upload]
// request
export type BudgetTemplateUploadRequestAction = {
  type: typeof types.TG_BUDGET_TEMPLATE_UPLOAD_REQUEST;
  data: BudgetUploadTemplateParams;
  callback?: (success: boolean, message?: string) => void;
};
export const requestBudgetTemplateUpload = (
  data: BudgetUploadTemplateParams,
  callback?: (success: boolean, message?: string) => void,
): BudgetTemplateUploadRequestAction => ({
  type: types.TG_BUDGET_TEMPLATE_UPLOAD_REQUEST,
  data,
  callback,
});

// success
export type BudgetTemplateUploadSucceededAction = {
  type: typeof types.TG_BUDGET_TEMPLATE_UPLOAD_SUCCEEDED;
  result: BudgetUploadResponse;
};
export const budgetTemplateUploadSucceeded = (
  result: BudgetUploadResponse,
): BudgetTemplateUploadSucceededAction => ({
  type: types.TG_BUDGET_TEMPLATE_UPLOAD_SUCCEEDED,
  result,
});

// failed
export type BudgetTemplateUploadFailedAction = {
  type: typeof types.TG_BUDGET_TEMPLATE_UPLOAD_FAILED;
  error?: string;
};
export const budgetTemplateUploadFailed = (
  error?: string,
): BudgetTemplateUploadFailedAction => ({
  type: types.TG_BUDGET_TEMPLATE_UPLOAD_FAILED,
  error,
});
//#endregion

//#region [Budget Export Table]
// request
export type BudgetExportTableRequestAction = {
  type: typeof types.TG_BUDGET_EXPORT_TABLE_REQUEST;
  params: BudgetExportParams;
  callback?: (success: boolean, message?: string) => void;
};
export const requestBudgetExportTable = (
  params: BudgetExportParams,
  callback?: (success: boolean, message?: string) => void,
): BudgetExportTableRequestAction => ({
  type: types.TG_BUDGET_EXPORT_TABLE_REQUEST,
  params,
  callback,
});

// success
export type BudgetExportTableSucceededAction = {
  type: typeof types.TG_BUDGET_EXPORT_TABLE_SUCCEEDED;
  result?: unknown;
};
export const budgetExportTableSucceeded = (
  result?: unknown,
): BudgetExportTableSucceededAction => ({
  type: types.TG_BUDGET_EXPORT_TABLE_SUCCEEDED,
  result,
});

export type BudgetExportTableFailedAction = {
  type: typeof types.TG_BUDGET_EXPORT_TABLE_FAILED;
  error?: string;
};
export const budgetExportTableFailed = (
  error?: string,
): BudgetExportTableFailedAction => ({
  type: types.TG_BUDGET_EXPORT_TABLE_FAILED,
  error,
});
//#endregion

//#region [Settings Subtypes (dropdown_list=false)]
export type FetchSettingsSubtypesRequestAction = {
  type: typeof types.TG_BUDGET_SETTINGS_SUBTYPES_GET_REQUEST;
  client_uuid: string;
  callback?: (success: boolean, message?: string) => void;
};
export const requestSettingsSubtypes = (
  client_uuid: string,
  callback?: (success: boolean, message?: string) => void,
): FetchSettingsSubtypesRequestAction => ({
  type: types.TG_BUDGET_SETTINGS_SUBTYPES_GET_REQUEST,
  client_uuid,
  callback,
});

export type FetchSettingsSubtypesSucceededAction = {
  type: typeof types.TG_BUDGET_SETTINGS_SUBTYPES_GET_SUCCEEDED;
  result: GenerationSubtype[];
};
export const settingsSubtypesGetSucceeded = (
  result: GenerationSubtype[],
): FetchSettingsSubtypesSucceededAction => ({
  type: types.TG_BUDGET_SETTINGS_SUBTYPES_GET_SUCCEEDED,
  result,
});

export type FetchSettingsSubtypesFailedAction = {
  type: typeof types.TG_BUDGET_SETTINGS_SUBTYPES_GET_FAILED;
  error?: string;
};
export const settingsSubtypesGetFailed = (
  error?: string,
): FetchSettingsSubtypesFailedAction => ({
  type: types.TG_BUDGET_SETTINGS_SUBTYPES_GET_FAILED,
  error,
});
//#endregion

//#region [Modify Generation Subtypes]
export type ModifyGenerationSubtypesRequestAction = {
  type: typeof types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_REQUEST;
  client_uuid: string;
  userEmail: string;
  body: ModifyGenerationSubtypesBody;
  callback?: (success: boolean, message?: string) => void;
};
export const requestModifyGenerationSubtypes = (
  client_uuid: string,
  userEmail: string,
  body: ModifyGenerationSubtypesBody,
  callback?: (success: boolean, message?: string) => void,
): ModifyGenerationSubtypesRequestAction => ({
  type: types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_REQUEST,
  client_uuid,
  userEmail,
  body,
  callback,
});

export type ModifyGenerationSubtypesSucceededAction = {
  type: typeof types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_SUCCEEDED;
};
export const modifyGenerationSubtypesSucceeded =
  (): ModifyGenerationSubtypesSucceededAction => ({
    type: types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_SUCCEEDED,
  });

export type ModifyGenerationSubtypesFailedAction = {
  type: typeof types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_FAILED;
  error?: string;
};
export const modifyGenerationSubtypesFailed = (
  error?: string,
): ModifyGenerationSubtypesFailedAction => ({
  type: types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_FAILED,
  error,
});
//#endregion

//#region [Get Generation Subtypes Actions]
export type GetGenerationSubtypesRequestAction = {
  type: typeof types.FIXED_ASSET_GENERATION_SUBTYPES_REQUEST;
  clientUuid: string;
};
export const requestGetGenerationSubtypes = (
  clientUuid: string,
): GetGenerationSubtypesRequestAction => ({
  type: types.FIXED_ASSET_GENERATION_SUBTYPES_REQUEST,
  clientUuid,
});

export type GetGenerationSubtypesSucceededAction = {
  type: typeof types.FIXED_ASSET_GENERATION_SUBTYPES_SUCCEEDED;
  result: GenerationSubtype[];
};
export const getGenerationSubtypesSucceeded = (
  result: GenerationSubtype[],
): GetGenerationSubtypesSucceededAction => ({
  type: types.FIXED_ASSET_GENERATION_SUBTYPES_SUCCEEDED,
  result,
});

export type GetGenerationSubtypesFailedAction = {
  type: typeof types.FIXED_ASSET_GENERATION_SUBTYPES_FAILED;
  error?: string;
};
export const getGenerationSubtypesFailed = (
  error?: string,
): GetGenerationSubtypesFailedAction => ({
  type: types.FIXED_ASSET_GENERATION_SUBTYPES_FAILED,
  error,
});
//#endregion

export type BudgetActions =
  // Budget Template Download
  | BudgetTemplateDownloadRequestAction
  | BudgetTemplateDownloadSucceededAction
  | BudgetTemplateDownloadFailedAction

  // Generation Subtypes
  | FetchGenerationSubtypesGetRequestAction
  | FetchGenerationSubtypesGetSucceededAction
  | FetchGenerationSubtypesGetFailedAction
  | GenerationSubtypesResetAction

  // Budget Revision List
  | BudgetRevisionListGetRequestAction
  | BudgetRevisionListGetSucceededAction
  | BudgetRevisionListGetFailedAction

  // Budget Revision Details
  | GetBudgetRevisionDetailsRequestAction
  | GetBudgetRevisionDetailsSucceededAction
  | GetBudgetRevisionDetailsFailedAction
  | GetBudgetRevisionDetailsResetAction

  // Upload Budget
  | BudgetTemplateUploadRequestAction
  | BudgetTemplateUploadSucceededAction
  | BudgetTemplateUploadFailedAction

  // Export Budget
  | BudgetExportTableRequestAction
  | BudgetExportTableSucceededAction
  | BudgetExportTableFailedAction

  // Get Generation Subtypes
  | GetGenerationSubtypesRequestAction
  | GetGenerationSubtypesSucceededAction
  | GetGenerationSubtypesFailedAction

  // Settings Subtypes
  | FetchSettingsSubtypesRequestAction
  | FetchSettingsSubtypesSucceededAction
  | FetchSettingsSubtypesFailedAction

  // Modify Generation Subtypes
  | ModifyGenerationSubtypesRequestAction
  | ModifyGenerationSubtypesSucceededAction
  | ModifyGenerationSubtypesFailedAction;
