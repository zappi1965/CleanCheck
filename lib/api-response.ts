export type ApiOk<T = unknown> = {
  ok: true;
  data: T;
  requestId: string;
  message?: string;
};

export type ApiError = {
  ok: false;
  code: string;
  message: string;
  action?: string;
  requestId: string;
  status: number;
};

export type ApiEnvelope<T = unknown> = ApiOk<T> | ApiError;

export function requestId(prefix = "req") {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}

export function apiOk<T>(data: T, message?: string, id = requestId()): ApiOk<T> {
  return { ok: true, data, message, requestId: id };
}

export function apiError(code: string, message: string, status = 400, action?: string, id = requestId()): ApiError {
  return { ok: false, code, message, action, status, requestId: id };
}

export function normalizeError(error: unknown, fallbackCode = "internal_error", fallbackMessage = "Unerwarteter Fehler"): ApiError {
  if (error && typeof error === "object" && "code" in error && "message" in error) {
    const item = error as Partial<ApiError>;
    return apiError(String(item.code || fallbackCode), String(item.message || fallbackMessage), item.status || 500, item.action);
  }
  if (error instanceof Error) return apiError(fallbackCode, error.message || fallbackMessage, 500, "Bitte erneut versuchen oder Support informieren.");
  return apiError(fallbackCode, fallbackMessage, 500, "Bitte erneut versuchen oder Support informieren.");
}
