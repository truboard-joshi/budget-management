import { useEffect, useState, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button, Card } from "../../../layouts/tailwind/common";
import Table from "../../../layouts/tailwind/common/table";
import BasicSelect from "../../../layouts/tailwind/common/BasicSelect";
import { TableColumn } from "../../../layouts/tailwind/common/table/types";
import { setAccessTokenFromHost } from "../services/actions";
import { ClientData, SiteDetails } from "./services/dataTypes";
import { selectResyncSiteLoading, selectSiteListData, selectSiteListLoading, selectSiteOnboardingLoading } from "./services/selectors";
import { fetchSiteListRequest, onboardSiteDataRequest, resyncSiteDataRequest } from "./services/actions";
import { showSuccessToast, showErrorToast } from "../../../utils";

interface PerformanceNotificationProps {
  clients: ClientData[];
  accessToken?: string;
}

const DashboardOnboarding = ({ clients, accessToken }: PerformanceNotificationProps) => {
  const dispatch = useDispatch();

  // states
  const [selectedClientSlug, setSelectedClientSlug] = useState<string | undefined>(undefined);

  // selectors
  const siteListData: SiteDetails[] | undefined = useSelector(selectSiteListData);
  const siteListLoading = useSelector(selectSiteListLoading);
  const siteOnboardingLoading = useSelector(selectSiteOnboardingLoading);
  const resyncSiteLoading = useSelector(selectResyncSiteLoading);

  const isActionLoading = siteOnboardingLoading || resyncSiteLoading;

  // Fetch matrix initially
  useEffect(() => {
    if (accessToken) {
      dispatch(setAccessTokenFromHost(accessToken));
    }
  }, [accessToken, dispatch]);

  // Refresh site list when client changes
  const refreshSiteList = useCallback(() => {
    if (selectedClientSlug) {
      dispatch(fetchSiteListRequest(selectedClientSlug));
    }
  }, [dispatch, selectedClientSlug]);

  useEffect(() => {
    refreshSiteList();
  }, [refreshSiteList]);

  const clientDropdownOptions = useMemo(
    () =>
      clients.map(client => ({
        label: client.name,
        value: client?.tenant_id || client.slug,
      })),
    [clients],
  );

  const handleSave = useCallback(
    (data: SiteTableColumn) => {
      if (!selectedClientSlug || !data?.slug) return;

      const callback = (success: boolean, message?: string) => {
        if (success) {
          const successMessage = data?.action === "Sync" ? "Site data resynced successfully" : "Site onboarded successfully";
          showSuccessToast(successMessage);
          // Refresh the site list after successful operation
          refreshSiteList();
        } else {
          const errorMessage = message || (data?.action === "Sync" ? "Failed to resync site data" : "Failed to onboard site");
          showErrorToast(errorMessage);
        }
      };

      if (data?.action === "Sync") {
        dispatch(resyncSiteDataRequest(selectedClientSlug, data?.slug, data?.client_id, callback));
      } else if (data?.action === "Onboard") {
        dispatch(onboardSiteDataRequest(selectedClientSlug, data?.slug, data?.client_id, callback));
      }
    },
    [selectedClientSlug, dispatch, refreshSiteList],
  );

  // 🧾 Table setup
  const rows = useMemo(() => siteListData?.map(site => ({ ...site, userAction: <></> })) || [], [siteListData]);

  const ActionColumn = useCallback(
    ({ row }: { row: SiteTableColumn }) => {
      const buttonText = row?.action === "Onboard" ? (siteOnboardingLoading ? "Onboarding..." : "Onboard") : resyncSiteLoading ? "Resyncing..." : "Resync";

      return (
        <div className='flex gap-2 w-min mx-auto'>
          <Button className='p-1' onClick={() => handleSave(row)} disabled={isActionLoading}>
            {buttonText}
          </Button>
        </div>
      );
    },
    [handleSave, isActionLoading, siteOnboardingLoading, resyncSiteLoading],
  );

  interface SiteTableColumn extends SiteDetails {
    userAction: React.ReactNode;
  }

  const columns: TableColumn<SiteTableColumn>[] = useMemo(
    () => [
      { header: "Client", accessorKey: "client_name", sortable: false, textAlignment: "start" },
      { header: "Site Name", accessorKey: "display_name", sortable: false, textAlignment: "start" },
      { header: "Fixed Asset", accessorKey: "fixed_assets_count", sortable: false, textAlignment: "center" },
      {
        header: "Action",
        accessorKey: "userAction",
        sortable: false,
        textAlignment: "center",
        cell: row => <ActionColumn row={row} />,
      },
    ],
    [ActionColumn],
  );

  return (
    <div className='cmsd'>
      <Card className='mx-auto h-fit w-full'>
        {/* Client Filter */}
        <div className='mb-2'>
          <label className='block text-sm font-semibold text-gray-700 mb-1'>Filter by Client</label>
          <BasicSelect
            data={clientDropdownOptions || []}
            value={selectedClientSlug}
            onChange={value => setSelectedClientSlug(value as string)}
            placeholder='Select Client'
            searchable
            clearable
          />
        </div>

        <Table<SiteTableColumn> data={rows} columns={columns} stripped stickyHeader loading={siteListLoading} filterable={false} />
      </Card>
    </div>
  );
};

export default DashboardOnboarding;
