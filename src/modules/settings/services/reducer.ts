import { combineReducers } from "redux";
import { SettingsActions, SettingSideNavChangeAction } from "./actions";
import * as settingTypes from "./types";
import { UserInfo } from "../../../services/dataTypes";
import siteOnboardingReducer from "../site-onboarding/services/reducer";

type NavigationState = {
  sideNavOpen: boolean;
  openedMenu: { opened: boolean; key: string };
  openedMoreMenu: { opened: boolean; key: string };
  activeMenu: string | boolean;
  activeMoreMenu: string | boolean | undefined;
};

type SettingsState = {
  accessToken?: string;
  refreshToken?: string;
  clientSlug?: string;
  tenantId?: string;
  navigation: NavigationState;
  userInfo?: UserInfo;
  reportMode?: boolean;
  reportErrors: Record<string, boolean>;
  userPermissions: {
    data: string[] | null;
    loading: boolean;
    error: string | null;
  };

  loader: {
    login: boolean;
    fetchUserDetails: boolean;
    reportDownload: boolean;
  };
};

const initialState: SettingsState = {
  reportMode: undefined,
  reportErrors: {},
  userPermissions: {
    data: null,
    loading: false,
    error: null,
  },
  navigation: {
    sideNavOpen: true,
    openedMenu: { opened: false, key: "" },
    openedMoreMenu: { opened: false, key: "" },
    activeMenu: "",
    activeMoreMenu: "",
  },
  loader: {
    login: false,
    fetchUserDetails: false,
    reportDownload: false,
  },
};

const settingsRootReducer = (state: SettingsState = initialState, action: SettingsActions): SettingsState => {
  switch (action.type) {
    // navigation
    case settingTypes.SETTINGS_CHANGE_SIDENAV:
      return {
        ...state,
        navigation: {
          ...state.navigation,
          sideNavOpen: (action as SettingSideNavChangeAction).value,
        },
      };

    // opened-menu
    case settingTypes.SETTINGS_OPENED_MENU:
      return {
        ...state,
        navigation: {
          ...state.navigation,
          openedMenu: {
            opened: action.opened,
            key: action.key,
          },
        },
      };
    case settingTypes.SETTINGS_OPENED_MORE_MENU:
      return {
        ...state,
        navigation: {
          ...state.navigation,
          openedMoreMenu: {
            opened: action.opened,
            key: action.key,
          },
        },
      };

    // active-menu
    case settingTypes.SETTINGS_ACTIVE_MENU_ITEM:
      return {
        ...state,
        navigation: {
          ...state.navigation,
          activeMenu: action.value,
        },
      };
    case settingTypes.SETTINGS_ACTIVE_MORE_MENU_ITEM:
      return {
        ...state,
        navigation: {
          ...state.navigation,
          activeMoreMenu: action.value,
        },
      };

    //Set Acces Token form host
    case settingTypes.SETTINGS_ACCESS_TOKEN_FROM_HOST:
      return {
        ...state,
        accessToken: action.accessToken,
      };

    //Set UserInfo from host
    case settingTypes.SETTINGS_USERINFO_FROM_HOST:
      return {
        ...state,
        userInfo: action.userInfo,
      };

    //Set Client Slug from host
    case settingTypes.SETTINGS_CLIENT_SLUG_FROM_HOST:
      return {
        ...state,
        clientSlug: action.clientSlug,
      };

    // Reset Client Slug
    case settingTypes.SETTINGS_RESET_CLIENT_SLUG:
      return {
        ...state,
        clientSlug: undefined,
      };

    //Set Tenant ID from host
    case settingTypes.SETTINGS_TENANT_ID_FROM_HOST:
      return {
        ...state,
        tenantId: action.tenantId,
      };

    // Reset Tenant ID
    case settingTypes.SETTINGS_RESET_TENANT_ID:
      return {
        ...state,
        tenantId: undefined,
      };

    // Report Mode
    case settingTypes.REPORT_MODE_REQUEST:
      return {
        ...state,
        reportMode: action.value,
      };
    case settingTypes.REPORT_ERROR_STATE:
      return {
        ...state,
        reportErrors: {
          ...state.reportErrors,
          [action.payload.id]: action.payload.hasError,
        },
      };
    case settingTypes.RESET_REPORT_ERROR_STATE:
      return {
        ...state,
        reportErrors: {},
      };
    case settingTypes.RESET_REPORT_MODE_REQUEST:
      return {
        ...state,
        reportMode: undefined,
      };
    case settingTypes.REPORT_LOADING_STATE:
      return {
        ...state,
        loader: {
          ...state.loader,
          reportDownload: action.value,
        },
      };

    // User Permissions
    case settingTypes.USER_PERMISSIONS_REQUEST:
      return {
        ...state,
        userPermissions: {
          ...state.userPermissions,
          loading: true,
          error: null,
        },
      };
    case settingTypes.USER_PERMISSIONS_SUCCESS:
      return {
        ...state,
        userPermissions: {
          data: action.payload.permissions,
          loading: false,
          error: null,
        },
      };
    case settingTypes.USER_PERMISSIONS_FAILURE:
      return {
        ...state,
        userPermissions: {
          ...state.userPermissions,
          loading: false,
          error: action.error,
        },
      };

    default:
      return state;
  }
};

const settingsReducer = combineReducers({
  userSettings: settingsRootReducer,
  siteOnboarding: siteOnboardingReducer,
});

export default settingsReducer;
