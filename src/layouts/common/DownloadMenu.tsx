import { FileText } from "lucide-react";
import { Button } from "../tailwind/common";
import { DropdownItem } from "../tailwind/common/DropdownItem";
// import { usePageDownload } from "../../modules/dashboards/services/utils";

const DownloadPDFMenu = ({ showAsButton }: { showAsButton?: boolean }) => {
  // const { handleDownload } = usePageDownload();
  if (showAsButton) {
    return (
      <div className='bm'>
        <Button variant='filled' color='secondary' className='mx-2 flex items-center gap-2' onClick={handleDownload}>
          <FileText size={14} />
          Download Page as PDF
        </Button>
      </div>
    );
  }
  return <DropdownItem icon={<FileText size={14} />} label='Download Page as PDF' onClick={() => {}} />;
};

export default DownloadPDFMenu;
