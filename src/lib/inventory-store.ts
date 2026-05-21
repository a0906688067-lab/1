// Simple localStorage-based store for shoe box inventory locations

export type Warehouse = "倉庫1" | "倉庫2";
export type StorageType = "shelf" | "floor";

export interface BoxLocation {
  id: string;
  boxCode: string;
  warehouse: Warehouse;
  zone: string;
  storageType: StorageType;
  // For shelf: a=第幾架, b=第幾層, c=第幾格
  // For floor: a=第幾區, b=第幾排, c=第幾堆
  detailA: string;
  detailB: string;
  detailC: string;
  quantity: number;
  note: string;
  updatedAt: string;
}

export interface InventoryData {
  boxes: BoxLocation[];
  zones: string[];
}

const STORAGE_KEY = "shoe-inventory";

export const WAREHOUSES: Warehouse[] = ["倉庫1", "倉庫2"];
const DEFAULT_ZONES = ["A區", "B區", "C區"];

export const DETAIL_LABELS: Record<StorageType, [string, string, string]> = {
  shelf: ["第幾架", "第幾層", "第幾格"],
  floor: ["第幾區", "第幾排", "第幾堆"],
};

export function storageTypeLabel(t: StorageType): string {
  return t === "shelf" ? "架子" : "地板";
}

function createDefault(): InventoryData {
  return {
    boxes: [],
    zones: [...DEFAULT_ZONES],
  };
}

export function loadData(): InventoryData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as InventoryData;
      return {
        boxes: Array.isArray(data.boxes) ? data.boxes : [],
        zones: Array.isArray(data.zones) && data.zones.length > 0 ? data.zones : [...DEFAULT_ZONES],
      };
    }
  } catch {
    // ignore (also covers SSR where localStorage is undefined)
  }
  return createDefault();
}

export function saveData(data: InventoryData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

// Format the detail position into a readable string, e.g. "第3架 第2層 第1格"
export function formatDetail(box: BoxLocation): string {
  const labels = DETAIL_LABELS[box.storageType];
  return (
    [
      [labels[0], box.detailA],
      [labels[1], box.detailB],
      [labels[2], box.detailC],
    ]
      .filter(([, v]) => v && v.trim() !== "")
      // "第幾架" + "3" -> "第3架"
      .map(([label, v]) => label.replace("幾", v))
      .join(" ")
  );
}

// Stable key for grouping boxes that share the exact same detail position
export function detailKey(box: BoxLocation): string {
  return `${box.storageType}|${box.detailA}|${box.detailB}|${box.detailC}`;
}

export function searchBoxes(boxes: BoxLocation[], query: string): BoxLocation[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return boxes
    .filter((b) => b.boxCode.toLowerCase().includes(q))
    .sort((a, b) => a.boxCode.localeCompare(b.boxCode));
}

export function formatUpdatedAt(iso: string): string {
  try {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return iso;
  }
}
