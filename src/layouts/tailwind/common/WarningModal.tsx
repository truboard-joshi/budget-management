export const openWarningModal = () => {
  return new Promise<void>(resolve => {
    // Create modal wrapper
    const modalWrapper = document.createElement("div");
    modalWrapper.className = "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50";
    modalWrapper.id = "custom-warning-modal";

    // Create modal content
    const modalContent = document.createElement("div");
    modalContent.className = "bg-white rounded-lg p-6 max-w-md w-full text-center shadow-lg";

    modalContent.innerHTML = `
      <h2 class="text-lg font-semibold text-gray-800 mb-2">Unauthorized Access</h2>
      <p class="text-sm text-gray-700 mb-4">
        Your session has expired. Kindly login again.<br />
        You will be redirected in 5 seconds ...
      </p>
      <button id="warning-close-btn" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded">
        Close
      </button>
    `;

    modalWrapper.appendChild(modalContent);
    document.body.appendChild(modalWrapper);

    // Button click handler
    const closeBtn = modalContent.querySelector("#warning-close-btn");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        document.body.removeChild(modalWrapper);
        resolve();
      });
    }

    // Auto-close after 4.5 seconds
    setTimeout(() => {
      if (document.body.contains(modalWrapper)) {
        document.body.removeChild(modalWrapper);
        resolve();
      }
    }, 4500);
  });
};
