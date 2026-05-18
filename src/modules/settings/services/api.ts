import { API_ENDPOINT, getData, getParams, postData } from "../../../utils/api";
import { LoginResponse, User, UserProfile } from "./dataTypes";

//#region [User Login]
export const loginAPI = async (username: string, password: string): Promise<LoginResponse | null> => {
  const url = `${API_ENDPOINT}/login/`;
  try {
    const res: LoginResponse = await postData(url, { username, password });
    return res;
  } catch (error: unknown) {
    console.log(`Error calling URL : ${url}`);
    throw error;
  }
};
//#endregion

//#region [Get Users List]
export const getUsersAPI = async (token: string, ids?: number[]): Promise<User[] | null> => {
  const params = {
    ids: ids ? ids.join(",") : undefined,
  };
  const url = `${API_ENDPOINT}/users/${getParams(params)}`;
  try {
    const res: Promise<User[] | null> = await getData(url, token);
    return res;
  } catch (error: unknown) {
    console.log(`Error calling URL : ${url}`);
    return null;
  }
};
//#endregion

//#region [Get Users By Role]
export const getUsersInRoleAPI = (token: string, role: string) => {
  const url = `${API_ENDPOINT}/users/?role=${role}`;
  try {
    const res: Promise<User[] | null> = getData(url, token);
    return res;
  } catch (error: unknown) {
    console.log(`Error calling URL : ${url}`);
    return null;
  }
};
//#endregion

//#region [Get Users Profile]
export const getUserProfilesAPI = async (token: string): Promise<UserProfile | null> => {
  const url = `${API_ENDPOINT}/users/profile/`;
  try {
    const res: UserProfile | null = await getData(url, token);
    return res;
  } catch (error: unknown) {
    console.log(`Error while fetching user profile : ${error}`);
    return null;
  }
};
//#endregion

//#region [Get Users Details]
export const getUserDetailAPI = async (token: string, id: string): Promise<User | null> => {
  const url = `${API_ENDPOINT}/users/${id}/`;
  try {
    const res: User | null = await getData(url, token);
    return res;
  } catch (error: unknown) {
    console.log(`Error while fetching user details : ${error}`);
    return null;
  }
};
//#endregion
