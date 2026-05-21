import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, ChevronRight, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  loadData,
  formatDetail,
  detailKey,
  WAREHOUSES,
  type BoxLocation,
  type InventoryData,
  type StorageType,
  type Warehouse,
} from "@/lib/inventory-store";

export const Route = createFileRoute("/map")({
  component: MapPage,
  head: () => ({
    meta: [{ title: "倉庫地圖" }],
  }),
});

interface PositionGroup {
  key: string;
  label: string;
  codes: string[];
  quantity: number;
}

function groupByPosition(boxes: BoxLocation[], type: StorageType): PositionGroup[] {
  const map = new Map<string, PositionGroup>();
  for (const box of boxes) {
    if (box.storageType !== type) continue;
    const key = detailKey(box);
    const existing = map.get(key);
    if (existing) {
      existing.codes.push(box.boxCode);
      existing.quantity += box.quantity;
    } else {
      map.set(key, {
        key,
        label: formatDetail(box) || "(未填位置)",
        codes: [box.boxCode],
        quantity: box.quantity,
      });
    }
  }
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
}

function MapPage() {
  const [data] = useState<InventoryData>(loadData);
  const [warehouse, setWarehouse] = useState<Warehouse>(WAREHOUSES[0]);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const warehouseBoxes = useMemo(
    () => data.boxes.filter((b) => b.warehouse === warehouse),
    [data.boxes, warehouse],
  );

  // All zones to display: configured zones plus any zone that has stock
  const zones = useMemo(() => {
    const set = new Set(data.zones);
    for (const b of data.boxes) set.add(b.zone);
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [data.zones, data.boxes]);

  const zoneCount = (zone: string) => warehouseBoxes.filter((b) => b.zone === zone).length;

  const switchWarehouse = (w: Warehouse) => {
    setWarehouse(w);
    setSelectedZone(null);
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-12">
      <header className="sticky top-0 z-10 -mx-4 mb-3 flex items-center gap-2 border-b bg-background/95 px-4 py-3 backdrop-blur">
        <Link to="/" className="rounded-lg p-1.5 hover:bg-accent">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="font-display text-lg font-bold">倉庫地圖</h1>
      </header>

      <div className="mb-4 grid grid-cols-2 gap-2">
        {WAREHOUSES.map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => switchWarehouse(w)}
            className={`h-11 rounded-lg border-2 text-sm font-semibold transition-colors ${
              warehouse === w
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background"
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      {selectedZone === null ? (
        <ZoneGrid zones={zones} zoneCount={zoneCount} onSelect={setSelectedZone} />
      ) : (
        <ZoneDetail
          zone={selectedZone}
          boxes={warehouseBoxes.filter((b) => b.zone === selectedZone)}
          onBack={() => setSelectedZone(null)}
        />
      )}
    </div>
  );
}

function ZoneGrid({
  zones,
  zoneCount,
  onSelect,
}: {
  zones: string[];
  zoneCount: (zone: string) => number;
  onSelect: (zone: string) => void;
}) {
  return (
    <>
      <p className="mb-2 text-sm text-muted-foreground">點選區域查看細位置，亮起的區域有庫存。</p>
      <div className="grid grid-cols-2 gap-3">
        {zones.map((zone) => {
          const count = zoneCount(zone);
          const hasStock = count > 0;
          return (
            <button
              key={zone}
              type="button"
              onClick={() => onSelect(zone)}
              className={`flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border-2 transition-all ${
                hasStock
                  ? "border-primary bg-primary/10 shadow-sm"
                  : "border-dashed border-input bg-muted/40 text-muted-foreground"
              }`}
            >
              <span className={`font-display text-2xl font-bold ${hasStock ? "text-primary" : ""}`}>
                {zone}
              </span>
              {hasStock ? (
                <Badge className="bg-primary text-primary-foreground">{count} 個位置</Badge>
              ) : (
                <span className="text-xs">無庫存</span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

function ZoneDetail({
  zone,
  boxes,
  onBack,
}: {
  zone: string;
  boxes: BoxLocation[];
  onBack: () => void;
}) {
  const shelfGroups = groupByPosition(boxes, "shelf");
  const floorGroups = groupByPosition(boxes, "floor");

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="mb-3 flex items-center gap-1 text-sm text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        回到區域
      </button>
      <h2 className="mb-3 font-display text-xl font-bold">{zone}</h2>

      {boxes.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">這個區域目前沒有庫存</p>
      ) : (
        <div className="space-y-5">
          <PositionSection title="架子" groups={shelfGroups} />
          <PositionSection title="地板" groups={floorGroups} />
        </div>
      )}
    </>
  );
}

function PositionSection({ title, groups }: { title: string; groups: PositionGroup[] }) {
  if (groups.length === 0) return null;
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <span className="rounded bg-secondary px-2 py-0.5 text-secondary-foreground">{title}</span>
        <span>{groups.length} 個位置</span>
      </h3>
      <div className="space-y-2">
        {groups.map((g) => (
          <PositionCard key={g.key} group={g} />
        ))}
      </div>
    </section>
  );
}

function PositionCard({ group }: { group: PositionGroup }) {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <CardContent className="p-0">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-2 p-3 text-left"
        >
          <MapPin className="h-4 w-4 text-primary" />
          <span className="flex-1 font-medium">{group.label}</span>
          <Badge variant="secondary">{group.codes.length} 個鞋盒</Badge>
          <ChevronRight
            className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-90" : ""}`}
          />
        </button>
        {open && (
          <div className="flex flex-wrap gap-2 border-t px-3 py-3">
            {group.codes.map((code, i) => (
              <Link key={`${code}-${i}`} to="/search" search={{ q: code }}>
                <Badge variant="outline" className="text-sm">
                  {code}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
