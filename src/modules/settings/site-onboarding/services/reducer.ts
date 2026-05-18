import { SiteOnboardingActions } from "./actions";
import { SiteDetails } from "./dataTypes";
import * as settingTypes from "./types";

type SiteOnboardingState = {
  siteListData: SiteDetails[];
  loader: {
    siteList: boolean;
    siteOnboard: boolean;
    resyncSite: boolean;
  };
};

const initialState: SiteOnboardingState = {
  siteListData: [],
  loader: {
    siteList: false,
    siteOnboard: false,
    resyncSite: false,
  },
};

const siteOnboardingReducer = (state: SiteOnboardingState = initialState, action: SiteOnboardingActions): SiteOnboardingState => {
  switch (action.type) {
    case settingTypes.FETCH_SITE_LIST_REQUEST:
      return {
        ...state,
        loader: {
          ...state.loader,
          siteList: true,
        },
      };
    case settingTypes.FETCH_SITE_LIST_SUCCEEDED:
      return {
        ...state,
        loader: {
          ...state.loader,
          siteList: false,
        },
        siteListData: action?.payload?.data || [],
      };
    case settingTypes.FETCH_SITE_LIST_FAILED:
      return {
        ...state,
        loader: {
          ...state.loader,
          siteList: false,
        },
      };

    // Onboard Site Data
    case settingTypes.ONBOARD_SITE_DATA_REQUEST:
      return {
        ...state,
        loader: {
          ...state.loader,
          siteOnboard: true,
        },
      };
    case settingTypes.ONBOARD_SITE_DATA_SUCCEEDED:
      return {
        ...state,
        loader: {
          ...state.loader,
          siteOnboard: false,
        },
      };
    case settingTypes.ONBOARD_SITE_DATA_FAILED:
      return {
        ...state,
        loader: {
          ...state.loader,
          siteOnboard: false,
        },
      };

    // Resync Site Data
    case settingTypes.RESYNC_SITE_DATA_REQUEST:
      return {
        ...state,
        loader: {
          ...state.loader,
          resyncSite: true,
        },
      };
    case settingTypes.RESYNC_SITE_DATA_SUCCEEDED:
      return {
        ...state,
        loader: {
          ...state.loader,
          resyncSite: false,
        },
      };
    case settingTypes.RESYNC_SITE_DATA_FAILED:
      return {
        ...state,
        loader: {
          ...state.loader,
          resyncSite: false,
        },
      };

    default:
      return state;
  }
};

export default siteOnboardingReducer;
