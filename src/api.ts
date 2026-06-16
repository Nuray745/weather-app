import { ApiResult } from "./types";

export async function fetchJson<T>(
  url: string
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP Error: ${response.status}`
      };
    }

    const data = (await response.json()) as T;

    return {
      success: true,
      data
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Network error"
    };
  }
}