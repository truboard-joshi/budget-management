import { AppState } from "../../../../services/appState";
import { prefix } from "../../../../utils/constants";

export const selectSiteListData = (state: AppState) => state[`${prefix}_settings`].siteOnboarding?.siteListData;
export const selectSiteListLoading = (state: AppState) => state[`${prefix}_settings`].siteOnboarding?.loader.siteList;
export const selectSiteOnboardingLoading = (state: AppState) => state[`${prefix}_settings`].siteOnboarding?.loader.siteOnboard;
export const selectResyncSiteLoading = (state: AppState) => state[`${prefix}_settings`].siteOnboarding?.loader.resyncSite;
