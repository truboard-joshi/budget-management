import { forwardRef, useImperativeHandle, useRef } from "react";
import { handleDownloadPageAsPDF } from "../../../utils";
import SubHeader from "./SubHeader";

type PageContainerProps = {
  children: JSX.Element | JSX.Element[];
  pageTitle: string | JSX.Element;
  back?: boolean;
  loading?: boolean;
  sideButtons?: JSX.Element;
  // headerAllowInputs?: boolean;
  // hideHeaderInputs?: boolean;
  root?: typeof PageContainer;
  fixedHeightContainer?: boolean;
  fixedWidthContainer?: boolean;
  additionalInfo?: JSX.Element;
  dropdownDots?: JSX.Element;
  pdfButtons?: JSX.Element;
  pdfName?: string;
};

export interface PageContainerRef {
  refForExport: HTMLDivElement | null; // RefObject
  handleDownload: () => Promise<void>;
}

const PageContainer = forwardRef<PageContainerRef, PageContainerProps>((props, ref) => {
  const refForExport = useRef<HTMLDivElement>(null);
  if (props.root) {
    return (
      <props.root {...props} root={undefined}>
        {props.children}
      </props.root>
    );
  }

  const handleDownload = async () => {
    await handleDownloadPageAsPDF(refForExport.current, `${props.pdfName}.pdf`).finally(() => {
      console.log({ Done: true });
    });
  };

  // Expose methods/refs to parent via ref
  useImperativeHandle(ref, () => ({
    get refForExport() {
      return refForExport.current; // 🔥 always the DOM element
    },
    handleDownload,
  }));

  return (
    <main className='flex-1'>
      <div className='bm' ref={refForExport}>
        <SubHeader
          pageTitle={props.pageTitle}
          back={props.back}
          loading={props?.loading}
          sideButtons={props?.sideButtons}
          additionalInfo={props?.additionalInfo}
          pdfButtons={props?.pdfButtons}
          dropdownDots={props?.dropdownDots}
        />
        <div
          className={`px-2 ${props.fixedHeightContainer ? "h-full" : ""}`}
          style={{
            position: "relative",
            // height: props.fixedHeightContainer ? "calc(100vh - 48px)" : undefined,
            overflowY: props.fixedHeightContainer ? "auto" : undefined,
            overflowX: props.fixedHeightContainer ? "hidden" : undefined,
          }}>
          {props.children}
        </div>
      </div>
    </main>
  );
});

export default PageContainer;
