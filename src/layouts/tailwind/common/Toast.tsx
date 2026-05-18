const ANIMATION_DURATION = 250;
let currentToast: HTMLElement | null = null;
let currentTimer: NodeJS.Timeout | null = null;

type ToastType = "success" | "error" | "info" | "warning";

const iconSVG = {
  error: (c: string) => `
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="${c}"/>
      <rect x="11" y="6" width="2" height="8" rx="1" fill="#fff"/>
      <rect x="11" y="16" width="2" height="2" rx="1" fill="#fff"/>
    </svg>
  `,
  success: (c: string) => `
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="${c}"/>
      <path d="M8 12.5l2.5 2.5L16 9.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `,
  info: (c: string) => `
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="${c}"/>
      <rect x="11" y="10" width="2" height="6" rx="1" fill="#fff"/>
      <rect x="11" y="6" width="2" height="2" rx="1" fill="#fff"/>
    </svg>
  `,
  warning: (c: string) => `
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="${c}"/>
      <rect x="11" y="7" width="2" height="8" rx="1" fill="#fff"/>
      <rect x="11" y="16" width="2" height="2" rx="1" fill="#fff"/>
    </svg>
  `,
};

const typeConfig: Record<ToastType, { color: string; bg: string; title: string; icon: (c: string) => string }> = {
  error: { color: "#e60000", bg: "#fff0f0", title: "Error", icon: iconSVG.error },
  success: { color: "#16a34a", bg: "#f0fdf4", title: "Success", icon: iconSVG.success },
  info: { color: "#2563eb", bg: "#eff6ff", title: "Info", icon: iconSVG.info },
  warning: { color: "#d97706", bg: "#fffbeb", title: "Warning", icon: iconSVG.warning },
};

/**
 * width:
 *  - number => exact px width (e.g., 520)
 *  - "full" => fills viewport width minus margins
 */
export function showToast(type: ToastType, message: string, title?: string, duration = 5000, width: number | "full" = 350) {
  if (currentTimer) {
    clearTimeout(currentTimer);
    currentTimer = null;
  }

  if (currentToast) {
    const old = currentToast;
    old.style.opacity = "0";
    old.style.transform = "translateY(8px)";
    setTimeout(() => old.remove(), ANIMATION_DURATION);
    currentToast = null;
  }

  const { color, bg, title: defaultTitle, icon } = typeConfig[type];
  const toastTitle = title ?? defaultTitle;

  const toast = document.createElement("div");

  const widthStyle = width === "full" ? "calc(100vw - 2rem)" : `${Math.max(280, Number(width))}px`;

  toast.style.cssText = `
    position: fixed;
    bottom: 1rem;
    right: 1rem;
    z-index: 9999;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: ${widthStyle};
    padding: 0.875rem 1rem;
    background: ${bg};
    color: ${color};
    border-radius: 0.50rem; 
    box-shadow: none;       
    font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
    transform: translateY(8px);
    opacity: 0;
    transition: all ${ANIMATION_DURATION}ms cubic-bezier(0.4,0,0.2,1);
  `;

  const closeToast = () => {
    if (currentTimer) clearTimeout(currentTimer);
    if (toast === currentToast) {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      setTimeout(() => {
        toast.remove();
        if (currentToast === toast) currentToast = null;
      }, ANIMATION_DURATION);
    }
  };
  (toast as any).closeToast = closeToast;

  toast.innerHTML = `
    <div style="flex-shrink:0; display:flex; align-items:center;">
      ${icon(color)}
    </div>
    <div style="flex:1; min-width:0;">
      <div style="font-weight:500; font-size:0.8rem; line-height:1.2; margin-bottom:0.15rem;">
        ${toastTitle}
      </div>
      <div style="font-weight:400; font-size:0.8rem; line-height:1.4;">
        ${message}
      </div>
    </div>
    <button
      onclick="this.parentElement.closeToast()"
      style="
        flex-shrink:0;
        margin-left:0.5rem;
        color:${color};
        background:none;
        border:none;
        cursor:pointer;
        font-size:1rem;
        line-height:1;
        padding:0.25rem;
        border-radius:0.375rem;
        opacity:0.9;
        transition:opacity .2s;
      "
      onmouseover="this.style.opacity='0.7'"
      onmouseout="this.style.opacity='0.9'"
      aria-label="Close"
    >✕</button>
  `;

  document.body.appendChild(toast);
  currentToast = toast;

  requestAnimationFrame(() => {
    toast.style.transform = "translateY(0)";
    toast.style.opacity = "1";
  });

  currentTimer = setTimeout(closeToast, duration);
}
