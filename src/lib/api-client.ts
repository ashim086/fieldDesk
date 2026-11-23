import { useSessionStore } from "@/store/session-store";
import { useOrganizationStore } from "@/store/organization-store";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function getHeaders(customHeaders?: HeadersInit): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (typeof window !== "undefined") {
    const user = useSessionStore.getState().currentUser;
    const org = useOrganizationStore.getState().activeOrganization;

    if (user) {
      headers["x-user-id"] = user.id;
      headers["x-role"] = user.role;
    }
    if (org) {
      headers["x-organization-id"] = org.id;
    }
  }

  if (customHeaders) {
    Object.assign(headers, customHeaders);
  }

  return headers;
}

export const apiClient = {
  async get<T>(path: string, options?: { headers?: HeadersInit }): Promise<T> {
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: "GET",
      headers: getHeaders(options?.headers),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `GET ${path} failed with ${res.status}`);
    }

    return res.json();
  },

  async post<T>(
    path: string,
    body?: any,
    options?: { headers?: HeadersInit }
  ): Promise<T> {
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: "POST",
      headers: getHeaders(options?.headers),
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `POST ${path} failed with ${res.status}`);
    }

    return res.json();
  },

  async put<T>(
    path: string,
    body?: any,
    options?: { headers?: HeadersInit }
  ): Promise<T> {
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: "PUT",
      headers: getHeaders(options?.headers),
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `PUT ${path} failed with ${res.status}`);
    }

    return res.json();
  },

  async patch<T>(
    path: string,
    body?: any,
    options?: { headers?: HeadersInit }
  ): Promise<T> {
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: "PATCH",
      headers: getHeaders(options?.headers),
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `PATCH ${path} failed with ${res.status}`);
    }

    return res.json();
  },

  async delete<T>(path: string, options?: { headers?: HeadersInit }): Promise<T> {
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: "DELETE",
      headers: getHeaders(options?.headers),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `DELETE ${path} failed with ${res.status}`);
    }

    return res.json();
  },
};
