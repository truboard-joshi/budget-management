import FileSaver from "file-saver";
import { parseAPIError } from "../../../utils";
import {
  API_ENDPOINT,
  getData,
  getFileBlob,
  getParams,
  putDataMultipart,
  generateHeader,
} from "../../../utils/api";
import {
  BudgetDetailResponse,
  BudgetRevisionDetailsParams,
  BudgetRevisionListData,
  BudgetUploadResponse,
  GenerationSubtype,
  ModifyGenerationSubtypesBody,
} from "./dataTypes";
import { CustomAPIResponseError } from "../../../services/errors";

// const budgetEndpointByType: Record<BudgetType, string> = {
//   generation: `${API_ENDPOINT}/budget/budgets/generation/`,
//   mso: `${API_ENDPOINT}/budget/budgets/mso/`,
//   revenue: `${API_ENDPOINT}/budget/budgets/revenue/`,
// };

export const revisionListEndpoint = `${API_ENDPOINT}/budget/budget-api/revisions`;
export const revisionDetailsEndpoint = `${API_ENDPOINT}/budget/budget-api/budgets`;
export const generationSubtypesListEndpoint = `${API_ENDPOINT}/budget/budget-api/generation-subtypes`;

//#region [Budget Revision List API]
export const fetchBudgetRevisionsListAPI = async (
  token: string,
  client_uuid: string,
  budget_type?: string,
  page_size?: number,
  revision_number?: number,
): Promise<BudgetRevisionListData[] | null> => {
  const url = `${revisionListEndpoint}${getParams({ client_uuid, budget_type, page_size, revision_number })}`;
  try {
    const res: BudgetRevisionListData[] | null = await getData(url, token);
    return res;
  } catch (error: unknown) {
    const parsedError = parseAPIError(error);
    const finalError =
      parsedError instanceof CustomAPIResponseError
        ? parsedError
        : new CustomAPIResponseError(
            parsedError instanceof Error
              ? parsedError.message
              : "Failed to fetch budget revisions list",
            {
              errors:
                parsedError instanceof Error
                  ? [parsedError.message]
                  : ["Unknown error"],
            },
          );
    throw finalError;
  }
};
//#endregion [Budget Revision List API]

//#region [Budget Revision Details API]
export const budgetRevisionDetailsAPI = async (
  token: string,
  budgetType: string,
  params: BudgetRevisionDetailsParams,
): Promise<BudgetDetailResponse[] | null> => {
  const url = `${revisionDetailsEndpoint}/${budgetType}${getParams(params)}`;
  try {
    const result: BudgetDetailResponse[] | null = await getData(url, token);
    return result;
  } catch (error: unknown) {
    const parsedError = parseAPIError(error);

    const finalError =
      parsedError instanceof CustomAPIResponseError
        ? parsedError
        : new CustomAPIResponseError(
            parsedError instanceof Error
              ? parsedError.message
              : "Failed to fetch budget revisions list",
            {
              errors:
                parsedError instanceof Error
                  ? [parsedError.message]
                  : ["Unknown error"],
            },
          );
    throw finalError;
  }
};
//#endregion [Budget Revision Details API]

//#region [Generation Subtypes API]
export const fetchGenerationSubtypesListAPI = async (
  token: string,
  client_uuid: string,
): Promise<GenerationSubtype[] | null> => {
  const url = `${generationSubtypesListEndpoint}${getParams({ client_uuid, dropdown_list: true })}`;
  try {
    const res: GenerationSubtype[] | null = await getData(url, token);
    return res;
  } catch (error: unknown) {
    const parsedError = parseAPIError(error);
    if (parsedError instanceof CustomAPIResponseError) {
      throw parsedError;
    }
    throw error instanceof Error
      ? error
      : new Error("Failed to fetch generation subtypes list");
  }
};
// #endregion [Generation Subtypes API]

//#region [Download Template]
export const downloadBudgetTemplateAPI = async (
  token: string,
  clientId: string,
  budgetType: string,
): Promise<Blob | null> => {
  const url = `${API_ENDPOINT}/budget/budget-api/budgets/budget-template${getParams({ budget_type: budgetType, client_slug: clientId })}`;

  try {
    const { data, fileName } = await getFileBlob(
      url,
      "GET",
      token,
      undefined,
      // "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );

    FileSaver.saveAs(
      data,
      fileName !== undefined ? fileName : "budget-management.xlsx",
    );
    return data;
  } catch (error: unknown) {
    console.log(`Error while downloading template: ${error}`);
    throw error;
  }
};
//#endregion

//#region [Export Table]
export const exportBudgetReportAPI = async (
  token: string,
  client_uuid: string,
  budget_type: string,
  start_date: string,
  end_date: string,
): Promise<Blob | null> => {
  const url = `${API_ENDPOINT}/budget/budget-api/budgets/export${getParams({ budget_type, client_uuid, start_date, end_date })}`;

  try {
    const { data, fileName } = await getFileBlob(
      url,
      "GET",
      token,
      undefined,
      // "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );

    FileSaver.saveAs(
      data,
      fileName !== undefined ? fileName : "budget-management.xlsx",
    );
    return data;
  } catch (error: unknown) {
    console.log(`Error while exporting budget report: ${error}`);
    throw error;
  }
};
//#endregion

//#region [Upload Budget Template]
export const uploadBudgetTemplateAPI = async (
  token: string,
  client_uuid: string,
  budget_type: string,
  effective_date: string,
  file: File,
): Promise<BudgetUploadResponse | null> => {
  const url = `${API_ENDPOINT}/budget/budget-api/budgets/budget`;

  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("client_slug", client_uuid);
    formData.append("budget_type", budget_type);
    formData.append("effective_date", effective_date);

    const result: BudgetUploadResponse | null = await putDataMultipart(
      url,
      formData,
      token,
    );

    return result;
  } catch (error: unknown) {
    console.log(`Error while uploading fixed asset: ${error}`);
    throw error;
  }
};
//#endregion

//#region [Get Generation Subtypes - Settings (dropdown_list=false)]
export const fetchSettingsSubtypesAPI = async (
  token: string,
  client_uuid: string,
): Promise<GenerationSubtype[] | null> => {
  const url = `${generationSubtypesListEndpoint}${getParams({ client_uuid, dropdown_list: false })}`;
  try {
    const res: GenerationSubtype[] | null = await getData(url, token);
    return res;
  } catch (error: unknown) {
    const parsedError = parseAPIError(error);
    if (parsedError instanceof CustomAPIResponseError) throw parsedError;
    throw error instanceof Error
      ? error
      : new Error("Failed to fetch settings subtypes");
  }
};
// #endregion

//#region [Modify Generation Subtypes (add + delete together)]
export const modifyGenerationSubtypesAPI = async (
  token: string,
  userEmail: string,
  body: ModifyGenerationSubtypesBody,
): Promise<unknown> => {
  const url = `${generationSubtypesListEndpoint}/modify`;
  const headers = {
    ...generateHeader(token),
    "x-user-email": userEmail,
  };
  try {
    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(
        error?.detail ||
          error?.message ||
          JSON.stringify(error) ||
          `HTTP status ${response.status}`,
      );
    }
    return response.json().catch(() => null);
  } catch (error: unknown) {
    throw error instanceof Error
      ? error
      : new Error("Failed to modify generation subtypes");
  }
};
// #endregion

//#region [Delete Generation Subtype]
export const deleteGenerationSubtypeAPI = async (
  token: string,
  userEmail: string,
  subtypeId: string,
  client_uuid: string,
): Promise<unknown> => {
  const url = `${generationSubtypesListEndpoint}/${subtypeId}${getParams({ client_uuid })}`;
  const headers = {
    ...generateHeader(token),
    "x-user-email": userEmail,
  };
  try {
    const response = await fetch(url, {
      method: "DELETE",
      headers,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(
        error?.detail ||
          error?.message ||
          JSON.stringify(error) ||
          `HTTP status ${response.status}`,
      );
    }
    return response.json().catch(() => null);
  } catch (error: unknown) {
    throw error instanceof Error
      ? error
      : new Error("Failed to delete generation subtype");
  }
};
// #endregion
