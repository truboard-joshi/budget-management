import { AppState } from "../../../services/appState";

// TODO: Add Prefixes
export const selectBudgetManagementLoaders = (state: AppState) =>
  state["bm_budgetManagement"].loaders;
export const selectBudgetRevisionList = (state: AppState) =>
  state["bm_budgetManagement"].revisionList;
export const selectBudgetGenerationSubtypes = (state: AppState) =>
  state["bm_budgetManagement"].generationSubtypes;
export const selectBudgetRevisionDetails = (state: AppState) =>
  state["bm_budgetManagement"].revisionDetails;
export const selectGenerationSubtypes = (state: AppState) =>
  state["bm_budgetManagement"].generationSubtypes;
export const selectBudgetSettingsSubtypes = (state: AppState) =>
  state["bm_budgetManagement"].settingsSubtypes;
export const selectSettingsSubtypesLoader = (state: AppState) =>
  state["bm_budgetManagement"].loaders.settingsSubtypes;
export const selectModifySubtypesLoader = (state: AppState) =>
  state["bm_budgetManagement"].loaders.modifySubtypes;
