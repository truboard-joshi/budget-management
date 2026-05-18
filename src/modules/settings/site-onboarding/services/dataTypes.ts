export type OnboardSiteDataResponse = {
  name: string;
  legal_name: string;
  billing_address: string;
  registered_address: string;
  site_address: string;
  phone_num: string | undefined;
  email: string | undefined;
  spv_pan_no: string | undefined | null;
  spv_cin_no: string | undefined;
  spv_gstin_no: string | undefined;
  spv_legal_name: string | undefined;
  spv_branch_name: string | undefined;
  spv_branch_address: string | undefined;
};

export type ResyncSiteDataResponse = {
  name: string;
  legal_name: string;
  billing_address: string;
  registered_address: string;
  site_address: string;
  phone_num: string | undefined;
  email: string | undefined;
  spv_pan_no: string | undefined | null;
  spv_cin_no: string | undefined;
  spv_gstin_no: string | undefined;
  spv_legal_name: string | undefined;
  spv_branch_name: string | undefined;
  spv_branch_address: string | undefined;
};

export type ClientData = {
  slug: string;
  name: string;
  legal_name: string;
  logo_url: string;
  logo_image: string | null;
  tenant_id: string;
};

export type ClientDataResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: ClientData[];
};

export type SiteDetails = {
  slug: string;
  name: string;
  display_name: string;
  client_id: string;
  client_name: string;
  spv_id: string;
  fixed_assets_count: number;
  action: "Sync" | "Onboard";
};

export type SiteListResponse = {
  data: SiteDetails[];
  message: string;
};
