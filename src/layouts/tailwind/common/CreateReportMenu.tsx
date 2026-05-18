import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { usePageDownload } from "../../../modules/dashboards/services/utils";
import { changeReportModeMenuItem, resetReportErrorState } from "../../../modules/settings/services/actions";
import { selectReportMode, selectReportErrors } from "../../../modules/settings/services/selectors";
import Button from "./Button";
import Modal from "./Modals";
import { DropdownItem } from "./DropdownItem";
import { FileText } from "lucide-react";

enum ReportAction {
  CREATE = "Create Report",
  SAVE = "Save Report as PDF",
  CANCEL = "Cancel Report",
}

const CreateReportMenu = (props: { showCreate: boolean }) => {
  const dispatch = useDispatch();
  const { checkInputValue } = usePageDownload();
  const reportMode = useSelector(selectReportMode);
  const reportErrors = useSelector(selectReportErrors);

  // state
  const [showAlertModal, setShowAlertModal] = useState<boolean>(false);

  const handleReportClicked = (action: ReportAction) => {
    switch (action) {
      case ReportAction.CREATE:
        setShowAlertModal(true);
        dispatch(changeReportModeMenuItem(true));
        break;

      case ReportAction.SAVE:
        if (!Object.values(reportErrors).some(Boolean) && checkInputValue) {
          checkInputValue();
        }
        break;

      case ReportAction.CANCEL:
        dispatch(changeReportModeMenuItem(undefined));
        dispatch(resetReportErrorState());
        break;
    }
  };

  return (
    <>
      {!props?.showCreate && reportMode ? (
        <>
          <Button variant='filled' color='secondary' size='sm' className='ml-2' onClick={() => handleReportClicked(ReportAction.CANCEL)}>
            {ReportAction.CANCEL}
          </Button>

          <Button
            variant='filled'
            disabled={Object.values(reportErrors).some(Boolean)}
            color='secondary'
            size='sm'
            className='ml-2'
            onClick={() => handleReportClicked(ReportAction.SAVE)}>
            {ReportAction.SAVE}
          </Button>
        </>
      ) : props?.showCreate ? (
        <DropdownItem label={ReportAction.CREATE} icon={<FileText size={14} />} onClick={() => handleReportClicked(ReportAction.CREATE)} />
      ) : null}

      <Modal isOpen={showAlertModal} onClose={() => setShowAlertModal(false)} isAlertModal title={<div className='flex gap-1'>Info</div>}>
        <div className='text-sm text-gray-600'>Remarks added using the “Create Report” feature are only temporary and will not be saved permanently.</div>
        <div className='flex justify-end mt-4'>
          <Button variant='outline' size='sm' className='ml-2' onClick={() => setShowAlertModal(false)}>
            Close
          </Button>
        </div>
      </Modal>
    </>
  );
};

export default CreateReportMenu;
