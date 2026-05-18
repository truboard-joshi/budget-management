import dayjs from "dayjs";
import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  buildTableRows,
  getFinancialYearDates,
  getFullFinancialYearMonths,
  getCurrentFY,
  getDefaultFYForBudgetType,
} from "../utils";
import { BudgetDetailsTable } from "./BudgetDetailsTable";
import { RevisionsTable } from "./RevisionsTable";
import { UpdateBudgetModal } from "./UpdateBudgetModal";
import { BudgetSettingsComponent } from "./BudgetSettingsComponent";

import {
  fetchBudgetRevisionDetailsRequest,
  fetchBudgetRevisionDetailsReset,
  generationSubtypesReset,
  requestBudgetExportTable,
  requestBudgetRevisionList,
  requestBudgetTemplateDownload,
  requestBudgetTemplateUpload,
  requestGenerationSubtypesList,
  requestSettingsSubtypes,
  requestModifyGenerationSubtypes,
} from "../services/actions";
import {
  // selectBudgetRevisionList,
  selectBudgetGenerationSubtypes,
  selectBudgetManagementLoaders,
  selectBudgetRevisionDetails,
  selectBudgetSettingsSubtypes,
  selectModifySubtypesLoader,
} from "../services/selectors";

import { getFinancialYearFromDate, showErrorToast } from "../../../utils";
import {
  BudgetDetailResponse,
  BudgetRevisionDetailsParams,
  BudgetRevisionListData,
  BudgetType,
  GenerationSubtype,
} from "../services/dataTypes";
import { showToast } from "../../../layouts/tailwind/common/Toast";
import { Button, Select, Tabs } from "../../../layouts/tailwind/common";
import { selectUserInfo } from "../../settings/services/selectors";

interface BudgetManagementComponentProps {
  clientSlug: string | null;
  openUploadModal: boolean;
  setOpenUploadModal: (open: boolean) => void;
  setHeaderControls?: (controls: React.ReactNode) => void;
}

// Static data (defined outside component to avoid recreating per render)

const TABS = [
  { label: "Generation Budget", content: <div>Generation Budget Content</div> },
  { label: "MSO Budget", content: <div>MSO Budget Content</div> },
  { label: "Revenue Budget", content: <div>Revenue Budget Content</div> },
  { label: "DSM Budget", content: <div>DSM Budget Content</div> },
  { label: "OPEX Budget", content: <div>OPEX Budget Content</div> },
  { label: "Losses", content: <div>Losses Content</div> },
  { label: "Budget Settings", content: <div>Budget Settings Content</div> },
];

const TAB_INDEX_TO_BUDGET_TYPE: Record<number, BudgetType> = {
  0: "generation",
  1: "mso",
  2: "revenue",
  3: "dsm",
  4: "opex",
  5: "losses",
  6: "generation",
};

function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="w-full animate-pulse space-y-2 py-4">
      <div className="h-10 rounded-md bg-gray-200 dark:bg-gray-700 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-9 rounded-md bg-gray-100 dark:bg-gray-800 w-full"
          style={{ opacity: 1 - i * 0.15 }}
        />
      ))}
    </div>
  );
}

function InlineSpinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-8 text-sm text-gray-500">
      <Loader2 className="h-5 w-5 animate-spin" />
      {label && <span>{label}</span>}
    </div>
  );
}

export function BudgetManagementComponent({
  clientSlug,
  openUploadModal,
  setOpenUploadModal,
  setHeaderControls,
}: BudgetManagementComponentProps) {
  const dispatch = useDispatch();
  const PAGE_SIZE = 25;

  // Local UI state
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [selectedTabIndex, setSelectedTabIndex] = useState<number>(0);
  const [revisionsListData, setRevisionsListData] = useState<
    BudgetRevisionListData[]
  >([]);
  const [selectedBudgetType, setSelectedBudgetType] =
    useState<BudgetType>("generation");
  const [selectedSubtype, setSelectedSubtype] = useState<string>("");
  const [selectedRevisionSlug, setSelectedRevisionSlug] = useState<
    string | null
  >(null);
  const [selectedFinancialYear, setSelectedFinancialYear] =
    useState<string>(getCurrentFY);
  const [isDetailsExpanded, setIsDetailsExpanded] = useState<boolean>(false);
  const [plantSearchQuery, setPlantSearchQuery] = useState<string>("");
  const [activeRevisionParams, setActiveRevisionParams] = useState<{
    client_uuid: string;
    revision_number: number | string;
    date_from: string;
    date_to: string;
    budget_type: string;
  } | null>(null);
  // const [showNoDataWarning, setShowNoDataWarning] = useState<boolean>(true);

  // selectors
  const loaders = useSelector(selectBudgetManagementLoaders);
  // const revisionsList: BudgetRevisionListData[] = useSelector(
  //   selectBudgetRevisionList,
  // );
  const revisionDetails: BudgetDetailResponse[] = useSelector(
    selectBudgetRevisionDetails,
  );
  const generationSubtypesData: GenerationSubtype[] = useSelector(
    selectBudgetGenerationSubtypes,
  );
  const settingsSubtypes: GenerationSubtype[] = useSelector(
    selectBudgetSettingsSubtypes,
  );
  const modifySubtypesLoading: boolean = useSelector(
    selectModifySubtypesLoader,
  );
  const authUserInfo = useSelector(selectUserInfo);

  // generation subtypes dropdown options
  const generationSubtypesDropdown = useMemo(
    () => generationSubtypesData?.map((item) => item.label) ?? [],
    [generationSubtypesData],
  );

  const fetchData = useCallback(
    (isFresh = false, revisionNumber?: number) => {
      if (!clientSlug) return;

      dispatch(
        requestBudgetRevisionList(
          clientSlug,
          selectedBudgetType,
          PAGE_SIZE,
          revisionNumber,
          (newData: BudgetRevisionListData[]) => {
            // Mark the first (latest) revision as active if API doesn't provide it
            const enriched = newData.map((r, idx) => ({
              ...r,
              is_active: r.is_active ?? (isFresh && idx === 0),
            }));

            setRevisionsListData((prev) =>
              isFresh ? enriched : [...prev, ...enriched],
            );

            setHasMore(newData.length < PAGE_SIZE ? false : true);

            // Auto-select the first (latest) revision on fresh load
            if (isFresh && enriched.length > 0) {
              const latest = enriched[0];
              setSelectedRevisionSlug(latest.id);
            }
          },
        ),
      );
    },
    [dispatch, clientSlug, selectedBudgetType],
  );

  const fetchMoreRevisions = () => {
    if (!loaders?.revisionList && hasMore) {
      const lastRevisionNumber =
        revisionsListData.at(-1)?.revision_number ?? undefined;
      fetchData(false, lastRevisionNumber);
    }
  };

  // Fetch revision list only when clientSlug or budget type changes.
  // Previously this also ran for every selectedBudgetType change; now it only
  // re-fetches when the type actually changes and clientSlug is ready.
  useEffect(() => {
    if (!clientSlug) return;

    // clear old data
    setRevisionsListData([]);
    setHasMore(true);

    // reset selections
    setSelectedRevisionSlug(null);
    setSelectedSubtype("");
    setSelectedFinancialYear(getDefaultFYForBudgetType(selectedBudgetType));
    setIsDetailsExpanded(false);
    setPlantSearchQuery("");
    // setShowNoDataWarning(true);

    if (selectedBudgetType !== "generation") {
      setSelectedSubtype("");
    }

    // Cancel any pending revision details request
    dispatch(fetchBudgetRevisionDetailsReset());

    // fetch fresh data
    fetchData(true);
  }, [clientSlug, selectedBudgetType]);

  // Fetch generation subtypes only for the "generation" budget type.
  useEffect(() => {
    if (selectedBudgetType !== "generation" || !clientSlug) return;
    dispatch(requestGenerationSubtypesList(clientSlug));
  }, [dispatch, selectedBudgetType, clientSlug]);

  // Auto-select the first subtype when the list arrives.
  useEffect(() => {
    if (generationSubtypesDropdown.length && !selectedSubtype) {
      setSelectedSubtype(generationSubtypesDropdown[0]);
    }
  }, [generationSubtypesDropdown, selectedSubtype]);

  // After generation subtypes load, if a revision is already selected,
  // dispatch details with the first subtype (the auto-load effect won't
  // re-fire for this since it no longer depends on handleRevisionClick).
  useEffect(() => {
    if (!generationSubtypesDropdown.length) return;
    if (selectedBudgetType !== "generation") return;
    if (!selectedRevisionSlug || !activeRevisionParams) return;

    dispatch(
      fetchBudgetRevisionDetailsRequest("generation", {
        client_uuid: activeRevisionParams.client_uuid,
        granularity: "month",
        all_subtype: false,
        subtype_label: generationSubtypesDropdown[0],
        revision_number: activeRevisionParams.revision_number,
        date_from: activeRevisionParams.date_from,
        date_to: activeRevisionParams.date_to,
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generationSubtypesDropdown]);

  // useEffect(() => {
  //   if (!revisionDetails || revisionDetails.length === 0) {
  //     setSelectedRevisionSlug(null);
  //   }
  // }, [revisionDetails]);

  const handleRevisionClick = useCallback(
    (revision: BudgetRevisionListData) => {
      const budgetType = revision.triggered_by_budget_type;
      const isGeneration = budgetType === "generation";
      const firstSubtype = isGeneration
        ? (generationSubtypesDropdown[0] ?? "")
        : "";

      const { start_date, end_date } = getFinancialYearDates(
        undefined,
        revision?.applicable_from,
      );
      const fy = getFinancialYearFromDate(revision?.applicable_from);
      setSelectedFinancialYear(fy);
      setSelectedSubtype(firstSubtype);
      setActiveRevisionParams({
        client_uuid: revision.client_uuid,
        revision_number: revision.revision_number,
        date_from: start_date,
        date_to: end_date,
        budget_type: budgetType,
      });

      // For generation type, wait until subtypes have loaded before dispatching
      if (isGeneration && !firstSubtype) return;

      const params: BudgetRevisionDetailsParams = {
        client_uuid: revision.client_uuid,
        granularity: "month",
        all_subtype: false,
        subtype_label: firstSubtype,
        revision_number: revision.revision_number,
        date_from: start_date,
        date_to: end_date,
      };
      dispatch(fetchBudgetRevisionDetailsRequest(budgetType, params));
    },
    [dispatch, generationSubtypesDropdown],
  );

  const handleFinancialYearChange = useCallback(
    (fy: string) => {
      setSelectedFinancialYear(fy);
      if (!clientSlug || !activeRevisionParams) return;
      // if (!clientSlug || !revisionDetails?.length) return;
      // if (!clientSlug) return;

      const { start_date, end_date } = getFinancialYearDates(fy);
      const updatedParams = {
        ...activeRevisionParams,
        date_from: start_date,
        date_to: end_date,
      };
      setActiveRevisionParams(updatedParams);

      dispatch(
        fetchBudgetRevisionDetailsRequest(activeRevisionParams.budget_type, {
          client_uuid: activeRevisionParams.client_uuid,
          granularity: "month",
          all_subtype: false,
          subtype_label: selectedSubtype,
          revision_number: activeRevisionParams.revision_number,
          date_from: start_date,
          date_to: end_date,
        }),
      );
    },
    [dispatch, clientSlug, activeRevisionParams, selectedSubtype],
  );

  const prevTabIndexRef = useRef<number>(0);

  const handleTabChange = useCallback(
    (index: number) => {
      const prevTab = prevTabIndexRef.current;
      prevTabIndexRef.current = index;
      setSelectedTabIndex(index);

      // Budget Settings tab (index 6) doesn't change budget type
      if (index === 6) {
        if (clientSlug) {
          dispatch(requestSettingsSubtypes(clientSlug));
        }
        return;
      }

      const newBudgetType = TAB_INDEX_TO_BUDGET_TYPE[index] ?? "generation";
      const comingFromSettings = prevTab === 6;

      setSelectedBudgetType(newBudgetType);
      // Reset dependent selections when switching budget type
      setSelectedSubtype("");
      setSelectedFinancialYear(getDefaultFYForBudgetType(newBudgetType));
      setSelectedRevisionSlug(null);
      setRevisionsListData([]);
      setHasMore(true);
      setIsDetailsExpanded(false);
      setActiveRevisionParams(null);
      dispatch(fetchBudgetRevisionDetailsReset());
      dispatch(generationSubtypesReset());

      // If coming from Budget Settings, selectedBudgetType may not have changed
      // so the useEffect won't re-fire — manually trigger a fresh fetch.
      if (comingFromSettings) {
        if (clientSlug) {
          dispatch(
            requestBudgetRevisionList(
              clientSlug,
              newBudgetType,
              PAGE_SIZE,
              undefined,
              (newData: BudgetRevisionListData[]) => {
                const enriched = newData.map((r, idx) => ({
                  ...r,
                  is_active: r.is_active ?? idx === 0,
                }));
                setRevisionsListData(enriched);
                setHasMore(newData.length < PAGE_SIZE ? false : true);
                if (enriched.length > 0) {
                  setSelectedRevisionSlug(enriched[0].id);
                }
              },
            ),
          );
          if (newBudgetType === "generation") {
            dispatch(requestGenerationSubtypesList(clientSlug));
          }
        }
      }
    },
    [dispatch, clientSlug],
  );

  // Auto-load revision details when a revision is selected.
  // Using a ref for handleRevisionClick so this effect only runs when the
  // selected revision or list changes — not every time subtypes update.
  const handleRevisionClickRef = useRef(handleRevisionClick);
  useEffect(() => {
    handleRevisionClickRef.current = handleRevisionClick;
  });

  useEffect(() => {
    if (selectedRevisionSlug && revisionsListData.length > 0) {
      const selectedRevision = revisionsListData.find(
        (r) => r.id === selectedRevisionSlug,
      );
      if (selectedRevision) {
        handleRevisionClickRef.current(selectedRevision);
      }
    } else {
      // Clear expanded state when deselecting a revision
      setIsDetailsExpanded(false);
    }
  }, [selectedRevisionSlug, revisionsListData]);

  const downloadBudgetTemplate = useCallback(
    (budgetType: BudgetType) => {
      if (!budgetType || !clientSlug) return;
      dispatch(requestBudgetTemplateDownload(clientSlug, budgetType));
    },
    [dispatch, clientSlug],
  );

  const handleBudgetExport = useCallback(() => {
    if (!clientSlug) return;

    const { start_date, end_date } = getFinancialYearDates(
      selectedFinancialYear,
    ); // pass FY here

    dispatch(
      requestBudgetExportTable(
        {
          client_uuid: clientSlug,
          budget_type: selectedBudgetType,
          start_date,
          end_date,
        },
        (success, message) => {
          if (!success) {
            showToast(
              "error",
              "Export Failed",
              message || "Failed to export budget report.",
            );
          }
        },
      ),
    );
  }, [dispatch, clientSlug, selectedBudgetType, selectedFinancialYear]);

  const handleBudgetPost = useCallback(
    (data: any) => { // TODO: TS
      if (!clientSlug) {
        showErrorToast(
          "Client information is missing. Please select a client and try again.",
        );
        return;
      }

      const params = {
        client_uuid: clientSlug,
        budget_type: data.budgetType,
        effective_date: dayjs(data.effectiveDate).format("YYYY-MM-DD"),
        excel_file: data.file,
      };

      const onCallback = (success: boolean, message?: string) => {
        showToast(
          success ? "success" : "error",
          success ? "Upload Successful" : "Upload Failed",
          message ||
            (success
              ? "Budget data has been updated successfully."
              : "Failed to update budget data."),
        );

        // Refresh revision list
        fetchData(true);
        setOpenUploadModal(false);
      };

      dispatch(requestBudgetTemplateUpload(params, onCallback));
    },
    [dispatch, fetchData, setOpenUploadModal, clientSlug, selectedBudgetType],
  );

  const handleSubtypeChange = useCallback(
    (subtype: string) => {
      setSelectedSubtype(subtype);
      if (!activeRevisionParams) return;

      dispatch(
        fetchBudgetRevisionDetailsRequest(activeRevisionParams.budget_type, {
          client_uuid: activeRevisionParams.client_uuid,
          granularity: "month",
          all_subtype: false,
          subtype_label: subtype,
          revision_number: activeRevisionParams.revision_number,
          date_from: activeRevisionParams.date_from,
          date_to: activeRevisionParams.date_to,
        }),
      );
    },
    [dispatch, activeRevisionParams],
  );

  const handleUploadModalClose = useCallback(() => {
    setOpenUploadModal(false);
  }, [setOpenUploadModal]);

  const getParameterKeys = (details: BudgetDetailResponse[]) => {
    const keys = new Set<string>();

    details.forEach((detail) => {
      detail.data.forEach((period) => {
        Object.keys(period.parameters || {}).forEach((key) => keys.add(key));
      });
    });

    return Array.from(keys);
  };

  // Table data computation
  const { hasDetails, months, tableHeaders, tableData } = useMemo(() => {
    const empty = {
      hasDetails: false,
      months: [] as string[],
      tableHeaders: undefined,
      tableData: [],
    };

    if (!revisionDetails?.length) return empty;

    // Filter by subtype when one is selected
    const filteredDetails =
      selectedBudgetType === "generation" && selectedSubtype
        ? revisionDetails.filter(
            (item) => item.subtype_label === selectedSubtype,
          )
        : revisionDetails;

    if (!filteredDetails.length) return empty;

    // Build month header labels from the first site's periods
    // const basePeriods = selectedFinancialYear
    //   ? filteredDetails[0].data.filter(
    //       (item) => getFYFromPeriod(item.period) === selectedFinancialYear,
    //     )
    //   : filteredDetails[0].data;

    // const months = basePeriods.map((item) => {
    //   const date = new Date(`${item.period}-01`);
    //   const month = date.toLocaleString("en-US", { month: "short" });
    //   const year = date.getFullYear().toString().slice(-2);
    //   return `${month}-${year}`;
    // });
    const fullMonths = getFullFinancialYearMonths(selectedFinancialYear);

    // Labels for UI
    const months = fullMonths.map((m) => m.label);

    // Extract dynamic parameter keys
    const parameterKeys = getParameterKeys(filteredDetails);

    const tableData = buildTableRows(
      filteredDetails,
      selectedFinancialYear,
      parameterKeys,
      fullMonths.map((m) => m.key),
    );

    const tableHeaders = {
      mainHeaders: parameterKeys.map((key) => ({
        label: `${key.replace(/_/g, " ").toUpperCase()} ${selectedSubtype ? `(${selectedSubtype})` : ""}`,
        colSpan: months.length,
      })),
      subHeaders: Array(parameterKeys.length).fill(months).flat(),
      dataKeys: parameterKeys,
    };

    return {
      hasDetails: true,
      months,
      tableHeaders,
      tableData,
    };
  }, [
    revisionDetails,
    selectedBudgetType,
    selectedSubtype,
    selectedFinancialYear,
  ]);

  const filteredTableData = useMemo(() => {
    if (!plantSearchQuery.trim()) return tableData;
    const q = plantSearchQuery.toLowerCase();
    return tableData.filter((row: any) => row.name?.toLowerCase().includes(q));
  }, [tableData, plantSearchQuery]);

  // Financial year options (same logic as BudgetDetailsTable)
  const financialYearOptions = useMemo(() => {
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();
    const currentStartYear = month >= 4 ? year : year - 1;
    const options: { value: string; label: string }[] = [];
    for (let offset = 5; offset >= -5; offset--) {
      const startYear = currentStartYear - offset;
      const endYear = startYear + 1;
      const fy = `FY ${startYear}-${String(endYear).slice(-2)}`;
      options.push({ value: fy, label: fy });
    }
    return options;
  }, []);

  const generationSubtypeOptions = useMemo(
    () => generationSubtypesDropdown.map((s) => ({ value: s, label: s })),
    [generationSubtypesDropdown],
  );

  // Push subtype + FY selects + Export button up to the page header
  useEffect(() => {
    if (!setHeaderControls) return;
    if (!selectedRevisionSlug || selectedTabIndex === 6) {
      setHeaderControls(null);
      return;
    }
    setHeaderControls(
      <div className="flex items-center gap-1.5 flex-nowrap">
        {selectedBudgetType === "generation" && (
          <>
            <span className="text-xs font-semibold whitespace-nowrap text-white">
              Subtype:
            </span>
            <Select
              className="w-28 h-7 text-xs"
              placeholder="Subtype"
              data={generationSubtypeOptions}
              value={selectedSubtype}
              onChange={(v) => handleSubtypeChange(v as string)}
            />
          </>
        )}
        <span className="text-xs font-semibold whitespace-nowrap text-white">
          FY:
        </span>
        <Select
          className="w-32 h-7 text-xs"
          placeholder="Financial Year"
          data={financialYearOptions}
          value={selectedFinancialYear}
          onChange={(v) => handleFinancialYearChange(v as string)}
        />
        <Button
          color="secondary"
          size="sm"
          className="whitespace-nowrap flex-shrink-0 h-7 text-xs px-3"
          onClick={handleBudgetExport}
          disabled={loaders?.exportTable}
        >
          {loaders?.exportTable ? "Exporting..." : "Export"}
        </Button>
      </div>,
    );
  }, [
    setHeaderControls,
    selectedRevisionSlug,
    selectedTabIndex,
    selectedBudgetType,
    selectedSubtype,
    selectedFinancialYear,
    generationSubtypeOptions,
    financialYearOptions,
    loaders?.exportTable,
  ]);

  return (
    <div className="flex flex-col h-full min-h-0">
      <Tabs
        tabs={TABS}
        onChange={handleTabChange}
        justify="start"
        hideSelectedTabText={true}
      />

      {/* Scrollable content */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {selectedTabIndex === 6 ? (
          <BudgetSettingsComponent
            settingsSubtypes={settingsSubtypes}
            clientSlug={clientSlug ?? undefined}
            loadingSubtypes={loaders?.settingsSubtypes}
            savingChanges={modifySubtypesLoading}
            onSaveChanges={(addLabels, deleteIds) => {
              if (!clientSlug) return;
              const userEmail = authUserInfo?.email || "";
              dispatch(
                requestModifyGenerationSubtypes(
                  clientSlug,
                  userEmail,
                  {
                    client_uuid: clientSlug,
                    create: addLabels.map((label) => ({
                      label,
                      description: "",
                      is_default: false,
                    })),
                    delete: deleteIds,
                  },
                  (success) => {
                    if (success) {
                      dispatch(requestSettingsSubtypes(clientSlug));
                    }
                  },
                ),
              );
            }}
          />
        ) : (
          <>
            {loaders?.revisionList && revisionsListData?.length === 0 ? (
              <TableSkeleton rows={4} />
            ) : (
              <RevisionsTable
                loaders={loaders?.revisionList}
                fetchingDetails={loaders?.revisionDetails}
                activeBudgetType={selectedBudgetType}
                revisionsList={revisionsListData}
                hasMore={hasMore}
                onRevisionClick={handleRevisionClick}
                selectedRevisionSlug={selectedRevisionSlug}
                setSelectedRevisionSlug={setSelectedRevisionSlug}
                fetchMoreRevisions={fetchMoreRevisions}
                isDetailsExpanded={isDetailsExpanded}
                onExpandDetailsToggle={() =>
                  setIsDetailsExpanded(!isDetailsExpanded)
                }
                numSites={revisionDetails?.length ?? 0}
                searchQuery={plantSearchQuery}
                onSearchChange={setPlantSearchQuery}
                detailsContent={
                  loaders?.revisionDetails ? (
                    <InlineSpinner label="Loading budget details…" />
                  ) : selectedRevisionSlug ? (
                    <BudgetDetailsTable
                      revisionDetails={revisionDetails}
                      activeBudgetType={selectedBudgetType}
                      selectedSubtype={selectedSubtype}
                      selectedFinancialYear={selectedFinancialYear}
                      onFinancialYearChange={handleFinancialYearChange}
                      months={months}
                      sortedData={filteredTableData}
                      currentTableHeaders={tableHeaders}
                      noData={!hasDetails}
                    />
                  ) : null
                }
              />
            )}
          </>
        )}
      </div>

      <UpdateBudgetModal
        open={openUploadModal}
        onClose={handleUploadModalClose}
        onSubmit={handleBudgetPost}
        onDownloadTemplate={downloadBudgetTemplate}
        downloadLoading={loaders?.downloadTemplate || false}
        isSubmitting={loaders?.uploadTemplate || false}
      />
    </div>
  );
}
