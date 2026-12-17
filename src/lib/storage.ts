import type { RequestItem } from "@/types/request";
declare global {
  // Keep data available across Next.js hot reloads in local development.
  var requestflowStore: RequestItem[] | undefined;
}
const store = globalThis.requestflowStore ?? (globalThis.requestflowStore = []);
export function getRequests() { return store; }
export function getRequest(id: string) { return store.find((item) => item.id === id); }
export function addRequest(item: RequestItem) { store.unshift(item); return item; }



