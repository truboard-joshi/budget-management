/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { openWarningModal } from "../layouts/tailwind/common/Modals";
import { logout } from "../modules/settings/services/actions";
import appStore from "../services/store";
import { API_ENDPOINT_URL } from "./constants";

// export const API_ENDPOINT = "https://serentica.trugreen.ai/trugreen-api/dashboard";
export const API_ENDPOINT = API_ENDPOINT_URL;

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
    .map(([key, value]) => key + "=" + value.toString())
    .join("&");

  return url_params.length > 0 ? "?" + url_params : "";
};

export const getArrayParams = (params: object) => {
  const url_params = Object.entries(params)
    .filter(([_, value]) => value !== undefined)
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        const encodedValue = value.map((item: string | number | boolean) => (item === "All" ? null : encodeURIComponent(item))).join(",");
        return encodedValue == "" || encodedValue == null ? `${key}=[]` : `${key}=["${encodedValue}"]`;
      } else {
        return key + "=" + value.toString();
      }
    })
    .join("&");

  return url_params.length > 0 ? "?" + url_params : "";
};

export const generateHeader = (token?: string, contentType = "application/json; charset=utf-8") => {
  let header: Header = {
    Accept: "application/json",
    "Accept-Encoding": "gzip",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Origin, X-Requested-With, Content-Type, Accept",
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

export const postData = (data: any, url: string = API_ENDPOINT, token?: string) => {
  return fetch(url, {
    method: "POST",
    headers: generateHeader(token),
    body: JSON.stringify(data), // body data type must match "Content-Type" header
  })
    .then(async response => {
      if (!response.ok) {
        throw await response.json();
        // return response.json();
      }
      return response.json();
    })
    .catch(error => {
      throw error;
    });
};

export const postDataMultipart = (formData: FormData, url = "http://httpbin.org/anything", token?: string) => {
  return fetch(url, {
    method: "POST",
    headers: generateHeaderMultipart(token),
    body: formData,
  })
    .then(async response => {
      if (!response.ok) {
        // return response.json();
        const responseData = await response.json();
        throw await { ...responseData, code: response.status };
      }
      return response.json();
    })
    .catch(error => {
      throw error;
    });
};

export const putDataMultipart = (formData: FormData, url: string = API_ENDPOINT, token?: string) => {
  return fetch(url, {
    method: "PUT",
    headers: generateHeaderMultipart(token),
    body: formData,
  })
    .then(response => {
      if (!response.ok) {
        // return response.json();
        throw response.json();
      }
      return response.json();
    })
    .catch(error => {
      throw error;
    });
};

export const getAsyncData = async (url: string = API_ENDPOINT, token?: string) => {
  return await fetch(url, {
    method: "GET",
    headers: generateHeader(token),
  })
    .then(response => {
      if (!response.ok) {
        try {
          return response.json();
        } catch (e) {
          throw new Error("HTTP status " + response.status);
        }
      }
      return response.json();
    })
    .catch(error => {
      throw error;
    });
};

export const getData = (url: string = API_ENDPOINT, token?: string, contentType?: string) => {
  return fetch(url, {
    method: "GET",
    headers: generateHeader(token, contentType),
  })
    .then(async response => {
      if (!response.ok) {
        try {
          throw await response.json();
        } catch (e) {
          throw new Error("HTTP status " + response.status);
        }
      }
      return response.json();
    })
    .catch(error => {
      throw error;
    });
};

export const getPDFData = (url: string = API_ENDPOINT, token?: string, contentType?: string) => {
  return fetch(url, {
    method: "GET",
    headers: generateHeader(token, contentType),
  })
    .then(response => {
      if (!response.ok) {
        try {
          throw response.blob();
        } catch (e) {
          throw new Error("HTTP status " + response.status);
        }
      }
      return response.blob();
    })
    .catch(error => {
      throw error;
    });
};

export const getFileBlob = (url: string = API_ENDPOINT, token?: string, contentType?: string) => {
  return fetch(url, {
    method: "GET",
    headers: generateHeader(token, contentType),
  })
    .then(async response => {
      if (!response.ok) {
        throw new Error("HTTP status " + response.status);
      }
      const contentDisposition = response.headers.get("Content-Disposition");
      let fileName: string | undefined = undefined;
      if (contentDisposition) {
        const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
        const matches = filenameRegex.exec(contentDisposition);
        if (matches != null && matches[1]) {
          fileName = matches[1].replace(/['"]/g, "");
        }
      }
      return {
        fileName: fileName,
        data: await response.blob(),
      };
    })
    .catch(error => {
      throw error;
    });
};

export const deleteData = (url: string = API_ENDPOINT, token?: string) => {
  return fetch(url, {
    method: "DELETE",
    headers: generateHeader(token),
  })
    .then(response => {
      if (!response.ok) {
        try {
          throw response.json();
        } catch (e) {
          throw new Error("HTTP status " + response.status);
        }
      }
      return response
        .json()
        .then(data => data)
        .catch(() => {
          return null;
        });
    })
    .catch(error => {
      throw error;
    });
};

export const putData = (data: any, url: string = API_ENDPOINT, token?: string) => {
  const body = data ? { body: JSON.stringify(data) } : {}; // body data type must match "Content-Type" header
  return fetch(url, {
    method: "PUT",
    headers: generateHeader(token),
    ...body,
  })
    .then(async response => {
      if (!response.ok) {
        throw await response.json();
        // try {
        //   throw response.json();
        // } catch (e) {
        //   throw new Error("HTTP status " + response.status);
        // }
      }
      return response.json();
    })
    .catch(error => {
      throw error;
    });
};

const { fetch: originalFetch } = window;

window.fetch = async (...args) => {
  const [resource, config] = args;
  const response = await originalFetch(resource, config);
  const { store } = appStore;
  // const isLoggedIn: boolean = store?.getState()?.settings?.userSettings?.accessToken !== undefined;
  const isLoggedIn: boolean = true;
  if (isLoggedIn && response.status === 401) {
    await openWarningModal();
    store.dispatch(logout());
  }
  return response;
};
