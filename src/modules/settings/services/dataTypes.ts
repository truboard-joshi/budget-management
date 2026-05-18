export type User = {
  id?: number;
  slug?: string;
  email: string;
  name: string;
  first_name: string;
  last_name: string;
  username: string;
  department: string;
  groups: string[];
  menu_permissions: string[];
  dashboard_permissions: string[];
  is_staff?: boolean;
};

export type UserProfile = User & {
  last_login: string;
  previous_login: string;
  date_joined: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  permissions: string[];
};

export type LoginResponse = {
  access: string;
  refresh: string;
};
