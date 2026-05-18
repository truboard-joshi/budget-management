import { ArrowLeft, Loader2 } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "../../../utils/cn";
import Navbar from "./Navbar";

interface SubHeaderProps {
  pageTitle: string | JSX.Element;
  back?: boolean;
  loading?: boolean;
  sideButtons?: React.ReactNode;
  additionalInfo?: React.ReactNode;
  pdfButtons?: React.ReactNode;
  dropdownDots?: React.ReactNode;
}

const SubHeader: React.FC<SubHeaderProps> = ({ pageTitle, back, loading, sideButtons, additionalInfo, pdfButtons, dropdownDots }) => {
  const navigate = useNavigate();
  return (
    <>
      <Navbar position='header' />

      <div id='sub-header' className='bg-truboard-primary sticky top-0 z-50 p-1.5 grid grid-cols-[auto_auto_1fr_auto] items-center w-full min-h-10 gap-1'>
        {back && <ArrowLeft className='ml-6 md:ml-0 text-white size-5 cursor-pointer' onClick={() => navigate(-1)} />}
        {/* page-title */}
        <h2 className={cn("flex gap-0.5 font-semibold text-xs sm:text-sm lg:text-md 2xl:text-lg text-white lg:mx-1.5", !back && "ml-6 lg:ml-0")}>
          {pageTitle}
          {loading && <Loader2 className='animate-spin w-6 h-6 text-gray-500' />}
        </h2>

        {additionalInfo && <div>{additionalInfo}</div>}

        {pdfButtons && <div className='flex justify-center'>{pdfButtons}</div>}

        {sideButtons && (
          <div className='flex justify-end items-center gap-1'>
            {sideButtons}
            {dropdownDots}
          </div>
        )}
      </div>
    </>
  );
};

export default SubHeader;
