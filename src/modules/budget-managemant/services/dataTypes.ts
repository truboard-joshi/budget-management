export type BudgetType =
  | "generation"
  | "mso"
  | "revenue"
  | "dsm"
  | "opex"
  | "losses";

export type BudgetManagementState = {
  byType: Record<BudgetType, unknown>;
  revisionList: BudgetRevisionListData[];
  generationSubtypes: GenerationSubtype[];
  settingsSubtypes: GenerationSubtype[];
  revisionDetails: BudgetDetailResponse[];
  loaders: {
    revisionList: boolean;
    revisionDetails: boolean;
    generationSubtypes: boolean;
    settingsSubtypes: boolean;
    modifySubtypes: boolean;
    exportTable: boolean;
    downloadTemplate: boolean;
    uploadTemplate: boolean;
  };
};

export type BudgetData = {
  budget_id: string;
  budget_type: string;
  defaullt: boolean;
};


export type PerformanceFilterValues = {
  site: string;
  site_ids: string | null;
  month: string[];
  financialYear: string[];
  date: string[];
  budget_id?: string;
  budget?: BudgetData;
};
export type GenerationSubtype = {
  id: string;
  client_uuid: string;
  label: string;
  description: string;
  is_default: boolean;
  created_at: string;
};

export type BudgetRevisionListData = {
  id: string;
  client_uuid: string;
  revision_number: number;
  triggered_by_site_uuid: string;
  triggered_by_budget_type: string;
  triggered_by_subtype: string;
  copy_forward_status: string;
  created_at: string;
  applicable_from: string;
  created_by: string;
  is_active?: boolean;
  num_sites?: number;
};

export type BudgetRevisionDetailsParams = {
  client_uuid: string;
  granularity: string;
  all_subtype: boolean;
  site_uuid?: string;
  revision_number?: number | string;
  subtype_label?: string;
  date_from?: string;
  date_to?: string;
};

export type BudgetGranularity = "month" | "day" | "year";

export type BudgetDetailResponse = {
  site_uuid: string;
  site_type: string;
  site_name: string;
  mso_type?: string;
  mso_group_name?: string;
  budget_type: string;
  subtype_label: string;
  revision_number: number;
  applicable_from: string; // ISO date
  granularity: BudgetGranularity;
  data: BudgetPeriod[];
};

export interface BudgetPeriod {
  period: string; // YYYY-MM
  parameters: BudgetParameters;
}

export interface BudgetParameters {
  poa_irradiance?: number;
  expected_generation_kwh?: number;
  dc_capacity_kwp?: number;
  dc_capacity_kw?: number;
  ac_capacity_kw?: number;
  module_temprature?: number;
  pr?: number;
  ac_cuf?: number;
  dc_cuf?: number;
  ghi?: number;
  clipping_loss_kwh?: number;
  import?: number;
  // In case backend adds more keys later
  [key: string]: number | undefined;
}

export type BudgetExportParams = {
  client_uuid: string;
  budget_type: string;
  start_date: string; // ISO date
  end_date: string; // ISO date
};

export type BudgetUploadTemplateParams = {
  client_uuid: string;
  budget_type: string;
  effective_date: string; // ISO date
  excel_file: File;
};

export type BudgetUploadResponse = {
  message: string;
  errors: string[];
  records_imported: number | string;
  details: {
    [key: string]: string | string[];
  };
};

export type CreateGenerationSubtypeBody = {
  label: string;
  description: string;
  is_default: boolean;
};

export type ModifyGenerationSubtypesBody = {
  client_uuid: string;
  create: CreateGenerationSubtypeBody[];
  delete: string[];
};
