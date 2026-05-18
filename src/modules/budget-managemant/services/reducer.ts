import { BudgetManagementState } from "./dataTypes";
import { BudgetActions } from "./actions";
import * as types from "./types";

const initialState: BudgetManagementState = {
  byType: {
    generation: null,
    mso: null,
    revenue: null,
    dsm: null,
    opex: null,
    losses: null,
  },
  revisionList: [],
  generationSubtypes: [],
  settingsSubtypes: [],
  revisionDetails: [],
  loaders: {
    revisionList: false,
    revisionDetails: false,
    generationSubtypes: false,
    settingsSubtypes: false,
    modifySubtypes: false,
    exportTable: false,
    downloadTemplate: false,
    uploadTemplate: false,
  },
};

export const budgetManagementReducer = (
  state: BudgetManagementState = initialState,
  action: BudgetActions,
): BudgetManagementState => {
  switch (action.type) {
    // revision list
    case types.TG_BUDGET_REVISION_LIST_GET_REQUEST:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          revisionList: true,
        },
      };
    case types.TG_BUDGET_REVISION_LIST_GET_SUCCEEDED:
      return {
        ...state,
        revisionList: action.result,
        loaders: {
          ...state.loaders,
          revisionList: false,
        },
      };
    case types.TG_BUDGET_REVISION_LIST_GET_FAILED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          revisionList: false,
        },
      };

    // generation subtypes
    case types.TG_BUDGET_GENERATION_SUBTYPES_GET_REQUEST:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          generationSubtypes: true,
        },
      };
    case types.TG_BUDGET_GENERATION_SUBTYPES_GET_SUCCEEDED:
      return {
        ...state,
        generationSubtypes: action.result,
        loaders: {
          ...state.loaders,
          generationSubtypes: false,
        },
      };
    case types.TG_BUDGET_GENERATION_SUBTYPES_GET_FAILED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          generationSubtypes: false,
        },
      };
    case types.TG_BUDGET_GENERATION_SUBTYPES_RESET:
      return {
        ...state,
        generationSubtypes: initialState.generationSubtypes,
      };

    // revision details
    case types.TG_BUDGET_REVISION_DETAILS_GET_REQUEST:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          revisionDetails: true,
        },
      };
    case types.TG_BUDGET_REVISION_DETAILS_GET_SUCCEEDED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          revisionDetails: false,
        },
        revisionDetails: action.result,
      };
    case types.TG_BUDGET_REVISION_DETAILS_GET_FAILED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          revisionDetails: false,
        },
        revisionDetails: initialState.revisionDetails,
      };
    case types.TG_BUDGET_REVISION_DETAILS_RESET:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          revisionDetails: false,
        },
        revisionDetails: initialState.revisionDetails,
      };

    // export table
    case types.TG_BUDGET_EXPORT_TABLE_REQUEST:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          exportTable: true,
        },
      };
    case types.TG_BUDGET_EXPORT_TABLE_SUCCEEDED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          exportTable: false,
        },
      };
    case types.TG_BUDGET_EXPORT_TABLE_FAILED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          exportTable: false,
        },
      };

    // download template
    case types.TG_BUDGET_TEMPLATE_DOWNLOAD_REQUEST:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          downloadTemplate: true,
        },
      };
    case types.TG_BUDGET_TEMPLATE_DOWNLOAD_SUCCEEDED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          downloadTemplate: false,
        },
      };
    case types.TG_BUDGET_TEMPLATE_DOWNLOAD_FAILED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          downloadTemplate: false,
        },
      };

    // upload template
    case types.TG_BUDGET_TEMPLATE_UPLOAD_REQUEST:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          uploadTemplate: true,
        },
      };
    case types.TG_BUDGET_TEMPLATE_UPLOAD_SUCCEEDED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          uploadTemplate: false,
        },
      };
    case types.TG_BUDGET_TEMPLATE_UPLOAD_FAILED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          uploadTemplate: false,
        },
      };

    //#region [Get Generation Subtypes]
    case types.FIXED_ASSET_GENERATION_SUBTYPES_REQUEST:
      return {
        ...state,
        generationSubtypes: [],
        loaders: {
          ...state.loaders,
          generationSubtypes: true,
        },
      };
    case types.FIXED_ASSET_GENERATION_SUBTYPES_SUCCEEDED:
      return {
        ...state,
        generationSubtypes: action.result,
        loaders: {
          ...state.loaders,
          generationSubtypes: false,
        },
      };
    case types.FIXED_ASSET_GENERATION_SUBTYPES_FAILED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          generationSubtypes: false,
        },
      };
    //#endregion

    //#region [Settings Subtypes]
    case types.TG_BUDGET_SETTINGS_SUBTYPES_GET_REQUEST:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          settingsSubtypes: true,
        },
      };
    case types.TG_BUDGET_SETTINGS_SUBTYPES_GET_SUCCEEDED:
      return {
        ...state,
        settingsSubtypes: action.result,
        loaders: {
          ...state.loaders,
          settingsSubtypes: false,
        },
      };
    case types.TG_BUDGET_SETTINGS_SUBTYPES_GET_FAILED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          settingsSubtypes: false,
        },
      };
    //#endregion

    //#region [Modify Generation Subtypes]
    case types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_REQUEST:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          modifySubtypes: true,
        },
      };
    case types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_SUCCEEDED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          modifySubtypes: false,
        },
      };
    case types.TG_BUDGET_GENERATION_SUBTYPES_MODIFY_FAILED:
      return {
        ...state,
        loaders: {
          ...state.loaders,
          modifySubtypes: false,
        },
      };
    //#endregion

    default:
      return state;
  }
};
