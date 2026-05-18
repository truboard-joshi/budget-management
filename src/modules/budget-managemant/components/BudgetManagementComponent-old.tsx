// import { useMemo, useState, useEffect, useCallback } from "react";
// import { Tabs } from "../../../components/common";
// import { DateRange } from "react-day-picker";
// import dayjs from "dayjs";
// import { useDispatch, useSelector } from "react-redux";
// import { BudgetFiltersSection } from "./BudgetFiltersSection";
// import { RevisionsTable } from "./RevisionsTable";
// import { BudgetDetailsTable } from "./BudgetDetailsTable";
// import { UpdateBudgetModal } from "./UpdateBudgetModal";

// import {
//   requestBudgetPost,
//   requestBudgetRevisionList,
//   requestGenerationSubtypesList,
//   requestRevisionDetailsGet,
// } from "../services/actions";
// import {
//   selectBudgetManagementLoaders,
//   selectBudgetRevisionList,
//   selectBudgetGenerationSubtypes,
// } from "../services/selectors";

// import * as XLSX from "xlsx";
// import { requestFixedAssetSiteList } from "../../fixed-asset/services/actions";
// import { BudgetType } from "../services/dataTypes";

// const extractArray = (input: unknown, keys: string[]) => {
//   if (!input || typeof input !== "object") return null;
//   const obj = input as Record<string, unknown>;
//   for (const key of keys) {
//     const val = obj[key];
//     if (Array.isArray(val)) return val;
//   }
//   return null;
// };

// interface BudgetManagementComponentProps {
//   openUploadModal: boolean;
//   setOpenUploadModal: (open: boolean) => void;
//   clientSlug: string | null;
//   tenantId: string | undefined;
// }

// export function BudgetManagementComponent({
//   openUploadModal,
//   setOpenUploadModal,
//   clientSlug: client,
//   tenantId: clientSlug,
// }: BudgetManagementComponentProps) {
//   const dispatch = useDispatch();
//   const [dateRange, setDateRange] = useState<DateRange>();
//   const [uploadedBy, setUploadedBy] = useState<string[]>([]);
//   const [budgetTab, setBudgetTab] = useState(0);
//   const [revision, setRevision] = useState("");
//   const [selectedFile, setSelectedFile] = useState<File | null>(null);
//   const [effectiveDate, setEffectiveDate] = useState<Date | undefined>(
//     undefined,
//   );
//   const [generationSubtypes, setGenerationSubtypes] = useState<string[]>([]);
//   const [selectedSubtype, setSelectedSubtype] = useState<string>("");
//   const activeBudgetType: BudgetType =
//     budgetTab === 0 ? "generation" : budgetTab === 1 ? "mso" : "revenue";

//   const loaders = useSelector(selectBudgetManagementLoaders);
//   const revisionsList = useSelector(selectBudgetRevisionList);
//   const generationSubtypesData = useSelector(selectBudgetGenerationSubtypes);

//   const apiRevisions = useMemo((): Revision[] => {
//     if (!revisionsData || !Array.isArray(revisionsData)) return [];

//     return revisionsData
//       .map((row: any) => {
//         if (!row || typeof row !== "object") return null;

//         return {
//           id: row.id || "",
//           client_uuid: row.client_uuid || "",
//           revision_number: row.revision_number || 0,
//           triggered_by_site_uuid: row.triggered_by_site_uuid || "",
//           triggered_by_budget_type: row.triggered_by_budget_type || "",
//           triggered_by_subtype: row.triggered_by_subtype || "",
//           copy_forward_status: row.copy_forward_status || "",
//           created_at: row.created_at || "",
//         } satisfies Revision;
//       })
//       .filter(Boolean) as Revision[];
//   }, [revisionsData]);

//   useEffect(() => {
//     if (clientSlug && client) {
//       dispatch(requestFixedAssetSiteList(client, clientSlug));
//     }
//   }, [dispatch, clientSlug, client]);

//   useEffect(() => {
//     if (!clientSlug) return;
//     dispatch(requestBudgetRevisionList(clientSlug));
//   }, [dispatch, clientSlug]);

//   useEffect(() => {
//     if (budgetTab === 0 && clientSlug) {
//       dispatch(requestGenerationSubtypesList(clientSlug));
//     }
//   }, [dispatch, budgetTab, clientSlug]);

//   useEffect(() => {
//     if (generationSubtypesData && Array.isArray(generationSubtypesData)) {
//       const subtypes = generationSubtypesData.map((item: any) =>
//         typeof item === "string"
//           ? item
//           : item.label || item.name || String(item),
//       );
//       setGenerationSubtypes(subtypes);
//       if (subtypes.length > 0 && !selectedSubtype) {
//         setSelectedSubtype(subtypes[0]);
//       }
//     }
//   }, [generationSubtypesData, selectedSubtype]);

//   const tabs = [
//     {
//       label: "Generation Budget",
//       content: <div>Generation Budget Content</div>,
//     },
//     { label: "MSO Budget", content: <div>MSO Budget Content</div> },
//     { label: "Revenue Budget", content: <div>Revenue Budget Content</div> },
//   ];

//   const handleRevisionClick = useCallback(
//     (
//       revisionNumber: number,
//       triggeredBySiteUuid: string,
//       triggeredBySubtype?: string,
//       budgetTypeParam?: BudgetType,
//     ) => {
//       const newRevision = String(revisionNumber);
//       setRevision((prev) => (prev === newRevision ? "" : newRevision));

//       if (newRevision && clientSlug) {
//         const params: any = {
//           client_uuid: clientSlug,
//           site_uuid: triggeredBySiteUuid,
//           revision_number: revisionNumber,
//         };
//         if (triggeredBySubtype) {
//           params["subtype_label"] = triggeredBySubtype;
//         }

//         const budgetType = budgetTypeParam || activeBudgetType;
//         dispatch(requestRevisionDetailsGet(budgetType, params));
//       }
//     },
//     [dispatch, clientSlug, activeBudgetType],
//   );

//   const showEffectiveDate = () => {
//     const p = apiRevisions.find(
//       (row) => String(row.revision_number) === revision,
//     );
//     return p?.created_at ? dayjs(p.created_at).format("YYYY-MM-DD") : "-";
//   };

//   const months = useMemo(() => {
//     const apiMonths = extractArray(budgetData, [
//       "months",
//       "periods",
//       "month_labels",
//       "monthLabels",
//     ]);
//     if (apiMonths && apiMonths.every((m) => typeof m === "string"))
//       return apiMonths as string[];

//     const from = dateRange?.from ? dayjs(dateRange.from) : null;
//     const to = dateRange?.to ? dayjs(dateRange.to) : null;
//     if (from && to && from.isValid() && to.isValid() && from.isBefore(to)) {
//       const labels: string[] = [];
//       let cursor = from.startOf("month");
//       const end = to.startOf("month");
//       while (cursor.isSameOrBefore(end)) {
//         labels.push(cursor.format("MMM-YY"));
//         cursor = cursor.add(1, "month");
//       }
//       return labels;
//     }

//     const fyStartYear =
//       dayjs().month() < 3 ? dayjs().year() - 1 : dayjs().year(); // Apr-Mar
//     return Array.from({ length: 12 }, (_, idx) =>
//       dayjs(`${fyStartYear}-04-01`).add(idx, "month").format("MMM-YY"),
//     );
//   }, [budgetData, dateRange?.from, dateRange?.to]);

//   const getTableHeaders = (tabIndex: number) => {
//     switch (tabIndex) {
//       case 0: // Generation Budget
//         return {
//           mainHeaders: [
//             { colSpan: 12, label: "Capacity (MW)" },
//             { colSpan: 12, label: "Generation (MU) — RFA" },
//             { colSpan: 12, label: "CUF DC (%) — RFA" },
//             { colSpan: 12, label: "CUF AC (%) — RFA" },
//             { colSpan: 12, label: "PR (%) — RFA" },
//             { colSpan: 12, label: "POA Wind Speed — RFA" },
//           ],
//           dataKeys: [
//             "capacity",
//             "generation",
//             "cufDc",
//             "cufAc",
//             "pr",
//             "poaWindSpeed",
//           ],
//         };
//       case 1: // MSO Budget
//         return {
//           mainHeaders: [
//             { colSpan: 12, label: "Generation-MSO Target" },
//             { colSpan: 12, label: "Resources" },
//           ],
//           dataKeys: ["genration", "resources"],
//         };
//       case 2: // Revenue Budget
//         return {
//           mainHeaders: [{ colSpan: 12, label: "Tariff" }],
//           dataKeys: ["tariff"],
//         };
//       default:
//         return { mainHeaders: [], dataKeys: [] };
//     }
//   };

//   const currentTableHeaders = getTableHeaders(budgetTab);

//   const normalizedApiTableData = useMemo(() => {
//     const data = revisionDetailsData || budgetData;
//     const candidates = Array.isArray(data)
//       ? data
//       : Array.isArray((data as any)?.rows)
//         ? (data as any).rows
//         : Array.isArray((data as any)?.items)
//           ? (data as any).items
//           : Array.isArray((data as any)?.details)
//             ? (data as any).details
//             : Array.isArray((data as any)?.budget)
//               ? (data as any).budget
//               : Array.isArray((data as any)?.results)
//                 ? (data as any).results
//                 : Array.isArray((data as any)?.data)
//                   ? (data as any).data
//                   : null;

//     if (!candidates) return null;

//     const normalized = candidates
//       .map((row) => {
//         if (!row || typeof row !== "object") return null;
//         const r: any = row;
//         const name =
//           r.name ??
//           r.plant_name ??
//           r.plantName ??
//           r.site_name ??
//           r.siteName ??
//           r.asset_name ??
//           r.assetName;
//         const type =
//           r.type ?? r.plant_type ?? r.plantType ?? r.asset_type ?? r.assetType;

//         if (!name) return null;
//         return { ...r, name: String(name), type: type ? String(type) : "" };
//       })
//       .filter(Boolean) as any[];

//     return normalized.length ? normalized : null;
//   }, [budgetData, revisionDetailsData]);

//   const handleTabChange = (index: number) => {
//     setBudgetTab(index);
//   };

//   const downloadBudgetTemplate = () => {
//     console.log("download template");
//   };

//   // handle budget upload
//   const handleBudgetPost = useCallback(
//     async (partial: { file?: File; effectiveDate?: Date | undefined }) => {
//       if (partial.file) setSelectedFile(partial.file);
//       if (partial.effectiveDate) setEffectiveDate(partial.effectiveDate);

//       const nextFile = partial.file ?? selectedFile;
//       const nextEffective = partial.effectiveDate ?? effectiveDate;

//       if (!nextFile && !nextEffective) return;

//       try {
//         const fileData = await nextFile!.arrayBuffer();
//         const workbook = XLSX.read(fileData, { type: "array" });
//         const worksheet = workbook.Sheets[workbook.SheetNames[0]];
//         const jsonData = XLSX.utils.sheet_to_json(worksheet);

//         const entries = jsonData.map((row: any) => ({
//           date: nextEffective
//             ? dayjs(nextEffective).format("YYYY-MM-DD")
//             : dayjs().format("YYYY-MM-DD"),
//           parameters: row,
//         }));
//         const payload = {
//           client_uuid: clientSlug,
//           site_uuid: "",
//           subtype_label: selectedSubtype,
//           applicable_from: nextEffective
//             ? dayjs(nextEffective).format("YYYY-MM-DD")
//             : dayjs().format("YYYY-MM-DD"),
//           entries: entries,
//         };

//         dispatch(
//           requestBudgetPost(activeBudgetType, payload, (success) => {
//             if (success) {
//               // dispatch(requestBudgetGet(activeBudgetType, buildQueryParams()));
//             }
//           }),
//         );
//       } catch (error) {
//         console.error("Error processing file:", error);
//         alert("Error processing Excel file");
//       }
//     },
//     [
//       dispatch,
//       activeBudgetType,

//       clientSlug,
//       revision,
//       selectedFile,
//       effectiveDate,
//     ],
//   );

//   return (
//     <div className="flex flex-col">
//       <div className="flex flex-col">
//         <Tabs
//           tabs={tabs}
//           onChange={handleTabChange}
//           justify="start"
//           hideSelectedTabText={true}
//         />
//         <div className="flex flex-col">
//           <BudgetFiltersSection
//             dateRange={dateRange}
//             onDateRangeChange={setDateRange}
//             uploadedBy={uploadedBy}
//             onUploadedByChange={setUploadedBy}
//             apiRevisions={apiRevisions}
//           />
//         </div>
//       </div>
//       <RevisionsTable
//         apiRevisions={apiRevisions}
//         revision={revision}
//         onRevisionClick={handleRevisionClick}
//         activeBudgetType={activeBudgetType}
//         loaders={revisionsLoaders}
//         errors={revisionsErrors}
//       />

//       {revision ? (
//         <></>
//       ) : // <BudgetDetailsTable
//       //   revision={revision}
//       //   showEffectiveDate={showEffectiveDate()}
//       //   activeBudgetType={activeBudgetType}
//       //   generationSubtypes={generationSubtypes}
//       //   selectedSubtype={selectedSubtype}
//       //   onSubtypeChange={setSelectedSubtype}
//       //   onDownloadTemplate={downloadBudgetTemplate}
//       //   budgetTab={budgetTab}
//       //   months={months}
//       //   sortedData={normalizedApiTableData || []}
//       //   currentTableHeaders={currentTableHeaders}
//       // />
//       null}

//       {/* upload */}
//       <UpdateBudgetModal
//         open={openUploadModal}
//         onClose={() => {
//           setOpenUploadModal(false);
//         }}
//         onSubmit={handleBudgetPost}
//         onDownloadTemplate={downloadBudgetTemplate}
//         isSubmitting={false}
//       />
//       {true ? (
//         <div className="mt-2 text-sm text-red-600">{"hhjhjhjhjhdas"}</div>
//       ) : null}
//     </div>
//   );
// }
