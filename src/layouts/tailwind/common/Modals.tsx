import { X } from "lucide-react";
import React, { forwardRef, useCallback, useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { createRoot, Root } from "react-dom/client";
import Button from "./Button";
import { cn } from "../../../utils/cn";

// Modal stack
const _stack: string[] = [];
const _push = (id: string) => _stack.push(id);
const _pop = (id: string) => {
  const i = _stack.lastIndexOf(id);
  if (i !== -1) _stack.splice(i, 1);
};
const _isTop = (id: string) => _stack[_stack.length - 1] === id;

let _lockCount = 0;
function _lockScroll() {
  if (_lockCount === 0) {
    const w = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${w}px`;
  }
  _lockCount++;
}
function _unlockScroll() {
  _lockCount = Math.max(0, _lockCount - 1);
  if (_lockCount === 0) {
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
  }
}

export interface ModalProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "title"
> {
  title: string | JSX.Element;
  titleClass?: string;
  isOpen: boolean;
  children: React.ReactNode;
  onClose: () => void;
  onSave?: () => void;
  modalTitle?: string | JSX.Element;
  subtitle?: string;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  overlayBlur?: boolean;
  preventOutsideClose?: boolean;
  centered?: boolean;
  footer?: React.ReactNode;
  saveButtonText?: string;
  cancelButtonText?: string;
  showCloseButton?: boolean;
  /**
   * Renders above normal modals.
   * Normal modals use z-50; alert modals use z-[60].
   * Both values exist in Tailwind's default scale so no JIT purge issues.
   */
  isAlertModal?: boolean;
  /**
   * true  → panel is height-capped and scrolls internally (sticky header/footer work)
   * false → overlay scrolls for very tall content (default)
   */
  insideModalScroll?: boolean;
  saveButtonDisabled?: boolean;
  allowChildrenOverflow?: boolean;
}

const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      isOpen,
      onClose,
      onSave,
      title,
      titleClass,
      modalTitle,
      subtitle,
      children,
      size = "md",
      overlayBlur = true,
      preventOutsideClose = false,
      centered = true,
      footer,
      showCloseButton = true,
      saveButtonText = "Save",
      cancelButtonText = "Cancel",
      className,
      isAlertModal = false,
      insideModalScroll = false,
      saveButtonDisabled = false,
      allowChildrenOverflow = false,
      ...props
    },
    ref,
  ) => {
    const modalId = useId();

    // Escape key — only the topmost modal responds
    const handleEscapeKey = useCallback(
      (e: KeyboardEvent) => {
        if (e.key === "Escape" && !preventOutsideClose && _isTop(modalId)) {
          onClose();
        }
      },
      [onClose, preventOutsideClose, modalId],
    );

    useEffect(() => {
      if (!isOpen) return;
      _push(modalId);
      _lockScroll();
      document.addEventListener("keydown", handleEscapeKey);
      return () => {
        document.removeEventListener("keydown", handleEscapeKey);
        _unlockScroll();
        _pop(modalId);
      };
    }, [isOpen, handleEscapeKey, modalId]);

    if (!isOpen) return null;

    const sizeClasses: Record<NonNullable<ModalProps["size"]>, string> = {
      sm: "w-full max-w-sm",
      md: "w-full max-w-md",
      lg: "w-full max-w-lg",
      xl: "w-full max-w-xl",
      full: "w-full mx-4",
    };

    // ── Panel height cap when insideModalScroll=true ───────────────────────
    // max-h-[calc(100vh-2rem)] needs JIT — use max-h-screen with py padding
    // as a safe fallback that works without arbitrary value support.
    const panelMaxH = insideModalScroll ? "max-h-screen" : "max-h-full";

    const modalContent = (
      <div className="core">
        <div
          className={cn(
            "fixed inset-0 flex justify-center",
            isAlertModal ? "z-[60]" : "z-50",
            centered ? "items-center" : "items-start",
            insideModalScroll ? "overflow-hidden" : "overflow-y-auto",
            size === "full" ? "p-0" : "p-4 sm:p-6",
          )}
          role="presentation"
        >
          <div
            className={cn(
              "fixed inset-0 bg-black/50 transition-opacity",
              overlayBlur && "backdrop-blur-sm",
            )}
            onClick={(_e) => {
              if (!preventOutsideClose) onClose();
            }}
            aria-hidden="true"
          />

          <div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby={subtitle ? "modal-description" : undefined}
            // Stop backdrop click from also reaching children
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "relative w-full bg-white border-none rounded-md shadow-xl",
              "transition-all transform flex flex-col",
              sizeClasses[size],
              panelMaxH,
              // Panel scrolls internally when insideModalScroll=true
              insideModalScroll && "overflow-y-auto",
              !centered && "mt-8",
              className,
            )}
            {...props}
          >
            {/* Header — sticky so it stays visible while panel scrolls */}
            <div className="flex items-start justify-between p-2 border-b sticky top-0 z-10 bg-white shrink-0">
              <div>
                {modalTitle ? (
                  <div
                    className={cn(
                      "text-md font-semibold text-gray-900",
                      titleClass,
                    )}
                  >
                    {modalTitle}
                  </div>
                ) : (
                  title && (
                    <h2
                      id="modal-title"
                      className={cn(
                        "text-md font-semibold text-gray-900",
                        titleClass,
                      )}
                    >
                      {title}
                    </h2>
                  )
                )}
                {subtitle && (
                  <p
                    id="modal-description"
                    className="text-sm text-muted-foreground"
                  >
                    {subtitle}
                  </p>
                )}
              </div>
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
                  aria-label="Close modal"
                >
                  <X
                    className="text-red-500 hover:text-red-600 size-5"
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>

            {/* Body */}
            <div
              className={cn(
                "flex-1 p-2 space-y-4",
                allowChildrenOverflow ? "overflow-visible" : "overflow-y-auto",
              )}
            >
              {children}
            </div>

            {/* Footer — sticky so it stays visible while panel scrolls */}
            {(footer || onSave) && (
              <div className="flex justify-end gap-1 p-2 border-t sticky bottom-0 z-10 bg-white shrink-0">
                {footer ?? (
                  <>
                    <Button type="button" color="secondary" onClick={onClose}>
                      {cancelButtonText}
                    </Button>
                    <Button
                      type="button"
                      onClick={onSave}
                      disabled={saveButtonDisabled}
                    >
                      {saveButtonText}
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );

    return createPortal(modalContent, document.body);
  },
);

Modal.displayName = "Modal";
export default Modal;

// ConfirmModal
export interface ConfirmModalOptions {
  title: string;
  children: React.ReactNode;
  labels?: { confirm: string; cancel: string };
  confirmProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  cancelProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  onCancel?: () => void;
  onConfirm?: () => void;
  centered?: boolean;
}

export const ConfirmModal: React.FC<
  ConfirmModalOptions & { isOpen: boolean; onClose: () => void }
> = ({
  isOpen,
  onClose,
  title,
  children,
  labels = { confirm: "Confirm", cancel: "Cancel" },
  confirmProps,
  cancelProps,
  onCancel,
  onConfirm,
  centered = true,
}) => {
  const handleCancel = () => {
    onCancel?.();
    onClose();
  };
  const handleConfirm = () => {
    onConfirm?.();
    onClose();
  };
  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      title={title}
      centered={centered}
      showCloseButton={false}
      footer={
        <>
          <Button
            type="button"
            color={"secondary" as any}
            onClick={handleCancel}
            {...cancelProps}
          >
            {labels.cancel}
          </Button>
          <Button
            type="button"
            color={"primary" as any}
            onClick={handleConfirm}
            {...confirmProps}
          >
            {labels.confirm}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  );
};

export function openConfirmModal(options: ConfirmModalOptions) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root: Root = createRoot(container);
  function cleanup() {
    setTimeout(() => {
      root.unmount();
      container.remove();
    }, 100);
  }
  root.render(<ConfirmModal {...options} isOpen={true} onClose={cleanup} />);
}

export function openWarningModal({
  title = "Session Expired",
  message = "You will be redirected to login page in 5 seconds...",
  buttonLabel = "Login Again",
  timeout = 5000,
}: {
  title?: string;
  message?: string;
  buttonLabel?: string;
  timeout?: number;
} = {}): Promise<void> {
  return new Promise<void>((resolve) => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root: Root = createRoot(container);
    function cleanup() {
      setTimeout(() => {
        root.unmount();
        container.remove();
      }, 100);
    }
    function handleClose() {
      cleanup();
      resolve();
    }
    const timer = setTimeout(handleClose, timeout);
    root.render(
      <Modal
        isOpen={true}
        onClose={handleClose}
        title={title}
        centered={true}
        showCloseButton={false}
        isAlertModal={true}
        size="sm"
        footer={
          <Button
            fullWidth
            color="primary"
            onClick={() => {
              clearTimeout(timer);
              handleClose();
            }}
          >
            {buttonLabel}
          </Button>
        }
      >
        <div className="flex flex-col items-center justify-center text-center gap-2">
          <div className="text-base font-medium">{message}</div>
        </div>
      </Modal>,
    );
  });
}
