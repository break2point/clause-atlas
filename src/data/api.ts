import type { ContractSummary, ContractFile } from "../types";

const BASE = import.meta.env.BASE_URL; // '/' locally, '/<repo>/' on Pages
const cache = new Map<string, Promise<unknown>>();

function getJSON<T>(path: string): Promise<T> {
  let p = cache.get(path);
  if (!p) {
    p = fetch(BASE + path).then((r) => {
      if (!r.ok) throw new Error(`${r.status} loading ${path}`);
      return r.json();
    });
    p.catch(() => cache.delete(path)); // a failed load can be retried
    cache.set(path, p);
  }
  return p as Promise<T>;
}

export const loadIndex = () => getJSON<ContractSummary[]>("data/index.json");

export function loadContract(id: string) {
  if (!/^c\d{3}$/.test(id))
    return Promise.reject(new Error(`Unknown contract "${id}"`));
  return getJSON<ContractFile>(`data/contracts/${id}.json`);
}
