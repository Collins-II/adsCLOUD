// lib/api.ts
export async function fetcher<T = any>(
  url: string,
  options?: RequestInit
): Promise<T> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-user-id": localStorage.getItem("userId") || "",
    };

    const res = await fetch(url, {
      ...options,
      headers: { ...headers, ...(options?.headers || {}) },
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error?.message || "API request failed");
    }

    return res.json() as Promise<T>;
  } catch (err: any) {
    // Narrow unknown to Error type safely
    if (err instanceof Error) {
      console.error("Fetcher error:", err.message);
      throw err;
    } else {
      console.error("Fetcher unknown error:", err);
      throw new Error("Unknown API error");
    }
  }
}
