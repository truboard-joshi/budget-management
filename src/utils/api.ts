/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

// import { store } from "../services/store";
// const { clearOAuthTokens } = await import("../modules/auth/services/actions");
import { openWarningModal } from "../layouts/tailwind/common/WarningModal";
import appStore from "../services/store";
import { API_ENDPOINT_URL } from "./constants";

export const API_ENDPOINT = API_ENDPOINT_URL;
export const DASHBOARD_API_ENDPOINT =
  "https://apyi.truboardpartners.com/trugreen-api/procurement";
export const COMPLIANCE_API_ENDPOINT =
  "https://trugreen.truboardpartners.com/trugreen-api/procurement";

type Header = {
  "Content-Type"?: string;
  "Accept-Encoding"?: string;
  Accept: string;
  Authorization?: string;
  "Access-Control-Allow-Origin"?: string;
  "Access-Control-Allow-Headers"?: string;
};

export const getParams = (params: object) => {
  const url_params = Object.entries(params)
    .filter(([_, value]) => value !== undefined)
    .map(([key, value]) => key + "=" + encodeURIComponent(value.toString()))
    .join("&");
  return url_params.length > 0 ? "?" + url_params : "";
};

export const generateHeader = (
  token?: string,
  contentType = "application/json; charset=utf-8",
  acceptType = "application/json",
) => {
  let header: Header = {
    Accept: acceptType,
    "Accept-Encoding": "gzip",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
      "Origin, X-Requested-With, Content-Type, Accept",
  };

  if (contentType) {
    header["Content-Type"] = contentType;
  }
  if (token) {
    header = {
      ...header,
      Authorization: `Bearer ${token}`,
    };
  }
  return header;
};

export const generateHeaderMultipart = (token?: string) => {
  let auth = {};
  if (token) {
    auth = {
      Authorization: `Bearer ${token}`,
    };
  }
  const header = new Headers({
    Accept: "application/json",
    "Accept-Encoding": "gzip",
    ...auth,
  });

  return header;
};

export const getData = async (
  url: string = API_ENDPOINT,
  token?: string,
  contentType?: string,
) => {
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: generateHeader(token, contentType),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null); // Attempt to get JSON, fallback to null if parsing fails

      const message =
        error?.detail ||
        error?.message ||
        JSON.stringify(error) ||
        `HTTP status ${response.status}`;

      throw new Error(message);
    }

    return response.json();
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("An unknown error occurred");
  }
};

export const postData = async (
  url: string = API_ENDPOINT,
  data: any,
  token?: string,
) => {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: generateHeader(token),
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => null); // Try to parse error JSON, fallback to null
      throw new Error(
        JSON.stringify(error) || `HTTP status ${response.status}`,
      );
    }

    return response.json();
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("An unknown error occurred");
  }
};

// export const postDataMultipart = async (
//   url: string = API_ENDPOINT,
//   formData: FormData,
//   token?: string,
// ) => {
//   try {
//     const response = await fetch(url, {
//       method: "POST",
//       headers: generateHeaderMultipart(token),
//       body: formData,
//     });

//     if (!response.ok) {
//       const error = await response.json().catch(() => null); // Try to parse JSON, fallback to null
//       throw new Error(error?.message || `HTTP status ${response.status}`);
//     }

//     return response.json();
//   } catch (error) {
//     throw error instanceof Error
//       ? error
//       : new Error("An unknown error occurred");
//   }
// };

export const postDataMultipart = async (
  url: string = API_ENDPOINT,
  formData: FormData,
  token?: string,
) => {
  const response = await fetch(url, {
    method: "POST",
    headers: generateHeaderMultipart(token),
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json(); // Try to parse JSON, fallback to null
    throw await { ...(error || `HTTP status ${response.status}`) };
  }

  return response.json();
};

export const putData = async (
  url: string = API_ENDPOINT,
  data: any,
  token?: string,
) => {
  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: generateHeader(token),
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null); // Try to parse error JSON, fallback to null
      throw new Error(
        JSON.stringify(error) || `HTTP status ${response.status}`,
      );
    }

    return response.json();
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("An unknown error occurred");
  }
};

export const putDataMultipart = async (
  url: string = API_ENDPOINT,
  formData: FormData,
  token?: string,
) => {
  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: generateHeaderMultipart(token),
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null); // Try to parse JSON, fallback to null
      throw new Error(error?.detail || error?.message || `HTTP status ${response.status}`);
    }

    return response.json();
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("An unknown error occurred");
  }
};

export const deleteData = async (
  url: string = API_ENDPOINT,
  token?: string,
) => {
  try {
    const response = await fetch(url, {
      method: "DELETE",
      headers: generateHeader(token),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null); // Try to parse error JSON, fallback to null
      throw new Error(error?.message || `HTTP status ${response.status}`);
    }

    return response.json().catch(() => null); // Return null if JSON parsing fails
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("An unknown error occurred");
  }
};

export const getFileBlob = async (
  url: string = API_ENDPOINT,
  method: string = "GET",
  token?: string,
  contentType?: string,
  acceptType?: string,
) => {
  const response = await fetch(url, {
    method,
    headers: generateHeader(token, contentType, acceptType),
  });

  if (!response.ok) {
    let error;

    try {
      error = await response.json(); // API error response
    } catch {
      error = { detail: `HTTP status ${response.status}` };
    }

    throw error; // return exactly what API sends
  }

  const contentDisposition = response.headers.get("Content-Disposition");
  let fileName: string | undefined;

  if (contentDisposition) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(contentDisposition);
    fileName = matches?.[1]?.replace(/['"]/g, "");
  }

  return {
    fileName,
    data: await response.blob(),
  };
};

export const getImageObjectUrl = async (
  url: string = API_ENDPOINT,
  token?: string,
): Promise<string | null> => {
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: generateHeader(token),
    });

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const blob = await response.blob();
    // Convert blob → object URL
    const objectUrl = URL.createObjectURL(blob);

    return objectUrl;
  } catch (error) {
    console.error("Error fetching image as object URL:", error);
    return null;
  }
};

const { fetch: originalFetch } = window;

const _inFlight = new Set<AbortController>();
let _sessionExpiredHandled = false;

window.fetch = async (...args) => {
  const [resource, config] = args;

  const controller = new AbortController();
  const callerSignal = config?.signal;
  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort((callerSignal as any).reason);
    } else {
      callerSignal.addEventListener(
        "abort",
        () => controller.abort((callerSignal as any).reason),
        { once: true },
      );
    }
  }

  _inFlight.add(controller);

  try {
    const response = await originalFetch(resource, { ...config, signal: controller.signal });

    const isLoggedIn: boolean = appStore.store?.getState().bm_settings.userSettings.accessToken !== undefined

    if (isLoggedIn && response.status === 401 && !_sessionExpiredHandled) {
      _sessionExpiredHandled = true;

      for (const c of _inFlight) {
        if (c !== controller) c.abort(new DOMException("Session expired", "AbortError"));
      }
      _inFlight.clear();

      try {
        await openWarningModal();
        appStore.store.dispatch({ type: "CLEAR_OAUTH_TOKENS" });
      } finally {
        _sessionExpiredHandled = false;
      }
    }

    return response;
  } finally {
    _inFlight.delete(controller);
  }
};

// window.fetch = async (...args) => {
//   const [resource, config] = args;
//   const response = await originalFetch(resource, config);
//   const isLoggedIn: boolean =
//     store?.getState()?.authSettings?.accessToken !== undefined;
//   if (isLoggedIn && response.status === 401) {
//     // await openWarningModal();
//     userManager.removeUser();
//     userManager.signoutRedirect();
//     window.location.href = REDIRECT_URL;
//   }
//   return response;
// };
