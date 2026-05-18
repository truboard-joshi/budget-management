export interface ErrorDetail {
  status: boolean;
  errorObj: { [key: string]: string | string[] };
  errorCode?: string | number;
}

export type UserInfo = {
  aud: string;
  email: string;
  exp: number;
  first_name: string;
  iat: number;
  iss: string;
  last_login: string;
  last_name: string;
  sub: string;
  username: string;
  is_staff?: boolean | undefined;
  is_superuser: boolean;
  slug?: string | undefined;
};

export type UserPermissionsResponse = {
  user_id: number;
  permissions: string[];
  message: string;
};