import { ErrorDetail } from "../../../../services/dataTypes";
import { API_ENDPOINT, getData, getParams } from "../../../../utils/api";
// import { response } from "./data";
import { OnboardSiteDataResponse, ResyncSiteDataResponse, SiteListResponse } from "./dataTypes";

//#region [Fetch Site Data]
export const fetchSiteListAPI = async (token: string, tenant_id: string, client_slug?: string): Promise<SiteListResponse | null> => {
  const params = {
    tenant_id,
    client_slug,
  };
  const url = `${API_ENDPOINT}/master/sites/${getParams(params)}`;
  try {
    const res: SiteListResponse | null = await getData(url, token);
    return res;
  } catch (error: unknown) {
    console.log(`Error while onboarding client site : ${error}`);
    return null;
  }
};
//#endregion

//#region [Onboard Site Data]
export const onboardClientSiteAPI = async (token: string, tenant_id: string, site_id: string): Promise<OnboardSiteDataResponse | ErrorDetail | null> => {
  const params = {
    tenant_id,
    site_id,
  };
  const url = `${API_ENDPOINT}/master/onboard-site/${getParams(params)}`;
  try {
    const res: OnboardSiteDataResponse | null = await getData(url, token);
    return res;
  } catch (error: unknown) {
    console.log(`Error while onboarding client site : ${error}`);
    return { status: false, errorObj: error as { [key: string]: string | string[] } };
  }
};
//#endregion

//#region [Sync Site Data]
export const syncSiteDataAPI = async (token: string, tenant_id: string, site_id: string): Promise<ResyncSiteDataResponse | ErrorDetail | null> => {
  const params = {
    tenant_id,
    site_id,
  };
  const url = `${API_ENDPOINT}/master/sync-site/${getParams(params)}`;
  try {
    const res: ResyncSiteDataResponse | null = await getData(url, token);
    return res;
  } catch (error: unknown) {
    console.log(`Error while fetching client sites : ${error}`);
    return { status: false, errorObj: error as { [key: string]: string | string[] } };
  }
};
//#endregion
