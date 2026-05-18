import { useRef, useCallback, useReducer, memo } from "react";
import { Download, Upload, Loader2, Check } from "lucide-react";
import { BudgetType } from "../services/dataTypes";
import { Button, Modal, Select } from "../../../layouts/tailwind/common";
import { DatePicker } from "../../../layouts/tailwind/DatePicker";

interface UpdateBudgetModalProps {
  open: boolean;
  isSubmitting: boolean;
  downloadLoading: boolean;
  onClose: () => void;
  onSubmit: (data: {
    file?: File;
    effectiveDate?: Date;
    budgetType?: BudgetType;
  }) => void;
  onDownloadTemplate: (budgetType: BudgetType) => void;
}

interface FormState {
  file: File | null;
  effectiveDate: Date | undefined;
  budgetType: BudgetType | "";
  touched: { budgetType: boolean; effectiveDate: boolean; file: boolean };
}

type FormAction =
  | { type: "SET_FILE"; payload: File }
  | { type: "SET_DATE"; payload: Date | undefined }
  | { type: "SET_BUDGET_TYPE"; payload: BudgetType | "" }
  | { type: "TOUCH"; field: "budgetType" | "effectiveDate" }
  | { type: "TOUCH_ALL" }
  | { type: "RESET" };

const INITIAL_STATE: FormState = {
  file: null,
  effectiveDate: undefined,
  budgetType: "",
  touched: { budgetType: false, effectiveDate: false, file: false },
};

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "SET_FILE":
      return { ...state, file: action.payload };
    case "SET_DATE":
      return {
        ...state,
        effectiveDate: action.payload,
        touched: { ...state.touched, effectiveDate: !!action.payload },
      };
    case "SET_BUDGET_TYPE":
      return { ...state, budgetType: action.payload };
    case "TOUCH":
      return { ...state, touched: { ...state.touched, [action.field]: true } };
    case "TOUCH_ALL":
      return {
        ...state,
        touched: { budgetType: true, effectiveDate: true, file: true },
      };
    case "RESET":
      return INITIAL_STATE;
    default:
      return state;
  }
}

const BUDGET_TYPE_OPTIONS = [
  { value: "generation", label: "Generation" },
  { value: "mso", label: "MSO" },
  { value: "revenue", label: "Revenue" },
  { value: "dsm", label: "DSM" },
  { value: "opex", label: "OPEX" },
  { value: "losses", label: "Losses" },
];

const StepLabel = memo(({ step }: { step: number }) => (
  <div className="w-20 text-sm text-gray-700 mt-2 flex-shrink-0">
    Step {step}:
  </div>
));
StepLabel.displayName = "StepLabel";

// Validation error
const FieldError = memo(({ message }: { message: string }) => (
  <p className="text-xs text-red-500 mt-0.5">{message}</p>
));
FieldError.displayName = "FieldError";

export const UpdateBudgetModal = memo(function UpdateBudgetModal({
  open,
  isSubmitting,
  downloadLoading,
  onClose,
  onSubmit,
  onDownloadTemplate,
}: UpdateBudgetModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [state, dispatch] = useReducer(formReducer, INITIAL_STATE);
  const { file, effectiveDate, budgetType, touched } = state;

  const handleBudgetTypeChange = useCallback((value: string | string[]) => {
    dispatch({ type: "SET_BUDGET_TYPE", payload: value as BudgetType });
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const picked = e.target.files?.[0];
      if (picked) dispatch({ type: "SET_FILE", payload: picked });
      // Reset the input so the same file can be re-selected after removal
      e.target.value = "";
    },
    [],
  );

  const handleFileClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleDateChange = useCallback((val: Date | undefined) => {
    dispatch({ type: "SET_DATE", payload: val });
  }, []);

  const handleDownload = useCallback(() => {
    dispatch({ type: "TOUCH", field: "budgetType" });
    if (!budgetType) return;
    onDownloadTemplate(budgetType as BudgetType);
  }, [budgetType, onDownloadTemplate]);

  // Resets form state atomically in one dispatch (one render) before closing
  const handleClose = useCallback(() => {
    dispatch({ type: "RESET" });
    onClose();
  }, [onClose]);

  const handleSubmit = useCallback(() => {
    dispatch({ type: "TOUCH_ALL" });
    if (!budgetType || !effectiveDate || !file) return;

    onSubmit({
      file: file ?? undefined,
      effectiveDate,
      budgetType: budgetType as BudgetType,
    });

    dispatch({ type: "RESET" });
  }, [budgetType, effectiveDate, file, onSubmit]);

  const showBudgetTypeError = touched.budgetType && !budgetType;
  const showDateError = touched.effectiveDate && !effectiveDate;
  const showFileError = touched.file && !file;
  const isDisabled = isSubmitting || downloadLoading;

  return (
    <Modal
      size="lg"
      isOpen={open}
      onClose={handleClose}
      title="Update Budget"
      subtitle="Download the budget template, fill in the updated values, and upload it back to apply changes."
      allowChildrenOverflow
    >
      <div className="bg-white rounded-lg p-2 relative">
        <div className="mt-2 flex flex-col gap-4">
          {/* ── Step 1: Budget type ── */}
          <div className="flex gap-4 items-start">
            <StepLabel step={1} />
            <div>
              <Select
                placeholder="Choose a budget type..."
                data={BUDGET_TYPE_OPTIONS}
                value={budgetType}
                onChange={handleBudgetTypeChange}
                className="p-0.5 min-w-48"
              />
              {showBudgetTypeError && (
                <FieldError message="Budget type is required" />
              )}
              <p className="text-xs text-gray-500">
                Choose the budget type to download the template.
              </p>
            </div>
          </div>

          {/* ── Step 2: Download template ── */}
          <div className="flex gap-4 items-start">
            <StepLabel step={2} />
            <div>
              <Button
                size="sm"
                variant="outline"
                className="flex items-center gap-2"
                onClick={handleDownload}
                disabled={downloadLoading}
              >
                {downloadLoading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Download size={14} />
                )}
                {downloadLoading ? "Downloading..." : "Download Template"}
              </Button>
              <p className="text-xs text-gray-500 mt-0.5">
                Download the pre-filled template with current budget data.
              </p>
            </div>
          </div>

          {/* ── Step 3: Upload filled template ── */}
          <div className="flex gap-4 items-start">
            <StepLabel step={3} />
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleFileChange}
              />
              <Button
                size="sm"
                variant="outline"
                className="flex items-center gap-2"
                onClick={handleFileClick}
              >
                {file ? (
                  <Check size={14} className="text-green-600" />
                ) : (
                  <Upload size={14} />
                )}
                {file ? "Replace File" : "Upload Template"}
              </Button>
              {file && (
                <p className="text-xs text-green-600 mt-0.5 flex items-center gap-1">
                  <Check size={11} />
                  {file.name}
                </p>
              )}
              {showFileError && <FieldError message="File is required" />}
              <p className="text-xs text-gray-500 mt-0.5">
                Upload the completed template with your updated budget figures.
              </p>
            </div>
          </div>

          {/* ── Step 4: Effective date ── */}
          <div className="flex gap-4 items-start">
            <StepLabel step={4} />
            <div>
              <div className="w-60">
                <DatePicker
                  mode="single"
                  value={effectiveDate}
                  onChange={handleDateChange}
                  placeholder="Pick effective date"
                />
              </div>
              {showDateError && (
                <FieldError message="Effective date is required" />
              )}
              <p className="text-xs text-gray-500">
                Choose the date from which this budget revision will take
                effect.
              </p>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end mt-8">
          <Button
            className="bg-orange-500 hover:bg-orange-600 text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            disabled={isDisabled}
            onClick={handleSubmit}
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </div>
    </Modal>
  );
});

UpdateBudgetModal.displayName = "UpdateBudgetModal";
