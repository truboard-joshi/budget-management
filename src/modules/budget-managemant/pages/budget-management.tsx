import { Suspense, useEffect, useState } from "react";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { BudgetManagementComponent } from "../components/BudgetManagementComponent";

import { showErrorToast } from "../../../utils";
import {
  fetchBudgetRevisionDetailsReset,
  generationSubtypesReset,
} from "../services/actions";
import PageContainer from "../../../layouts/tailwind/layout/PageContainer";
import { Button } from "../../../layouts/tailwind/common";
import ErrorBoundary from "../../../error.boundary";
import { selectClientSlug } from "../../settings/services/selectors";

function FallbackComponent() {
  return (
    <PageContainer pageTitle="Budget Management">
      <div>
        Budget Management module under maintenance. Please try after some time.
      </div>
    </PageContainer>
  );
}

const BudgetManagementPage = () => {
  const dispatch = useDispatch();
  // const defaultClient: string | null = useSelector(selectDefaultClient); // TODO: work
  // const clientList: ClientDetails[] = useSelector(getClientsDropdown); // TODO: work

  const [openUploadModal, setOpenUploadModal] = useState<boolean>(false);
  const [headerControls, setHeaderControls] = useState<React.ReactNode>(null);
  const clientSlug = useSelector(selectClientSlug)
  // const siteOptions = sites?.map((site) => ({
  //   value: String(site.id),
  //   label: site.siteName,
  // }));

  // const selectedClientTenantId = useMemo(() => {
  //   const found = clientList.find((c) => c.slug === defaultClient);
  //   return found?.tenant_id || undefined;
  // }, [clientList, defaultClient]);

  useEffect(() => {
    if (!clientSlug) {
      showErrorToast(
        "No client selected",
        "Please select a client to proceed.",
      );
    }

    return () => {
      // Cleanup if needed when component unmounts or defaultClient changes
      dispatch(fetchBudgetRevisionDetailsReset()); // Clear details when switching budget type
      dispatch(generationSubtypesReset()); // Clear subtypes when switching budget type
    };
  }, [clientSlug]);

  const HeaderButtons = () => {
    return (
      <div className="flex flex-nowrap gap-2 items-center">
        {headerControls}
        <Button
          color="secondary"
          size="sm"
          className="whitespace-nowrap flex-shrink-0 h-7 text-xs px-3"
          onClick={() => {
            setOpenUploadModal(true);
          }}
        >
          Update Budget
        </Button>
      </div>
    );
  };

  if (!clientSlug) return null; // TODO: Blank UI With header

  return (
    <ErrorBoundary fallback={<FallbackComponent />}>
      <Suspense
        fallback={
          <PageContainer
            pageTitle="Budget Management Configuration"
            loading={true}
          >
            <div>Loading...</div>
          </PageContainer>
        }
      >
        <PageContainer
          pageTitle="Budget Management"
          fixedHeightContainer={true}
          sideButtons={<HeaderButtons />}
        >
          <BudgetManagementComponent
            clientSlug={clientSlug}
            openUploadModal={openUploadModal}
            setOpenUploadModal={setOpenUploadModal}
            setHeaderControls={setHeaderControls}
            // site={site}
          />
        </PageContainer>
      </Suspense>
    </ErrorBoundary>
  );
};

export default BudgetManagementPage;
