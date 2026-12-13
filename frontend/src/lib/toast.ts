export type ToastKind = "success" | "error" | "info";

export type ToastDetail = {
  title: string;
  description?: string;
  kind?: ToastKind;
};

export const TOAST_EVENT = "getmo:toast";

export function toast(detail: ToastDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ToastDetail>(TOAST_EVENT, { detail }));
}
