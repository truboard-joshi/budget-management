import { AppState } from "../../../services/appState";

// TODO: Add Prefixes
export const selectBudgetManagementLoaders = (state: AppState) =>
  state.budgetManagementSettings.loaders;
export const selectBudgetRevisionList = (state: AppState) =>
  state.budgetManagementSettings.revisionList;
export const selectBudgetGenerationSubtypes = (state: AppState) =>
  state.budgetManagementSettings.generationSubtypes;
export const selectBudgetRevisionDetails = (state: AppState) =>
  state.budgetManagementSettings.revisionDetails;
export const selectGenerationSubtypes = (state: AppState) =>
  state.budgetManagementSettings.generationSubtypes;
export const selectBudgetSettingsSubtypes = (state: AppState) =>
  state.budgetManagementSettings.settingsSubtypes;
export const selectSettingsSubtypesLoader = (state: AppState) =>
  state.budgetManagementSettings.loaders.settingsSubtypes;
export const selectModifySubtypesLoader = (state: AppState) =>
  state.budgetManagementSettings.loaders.modifySubtypes;
