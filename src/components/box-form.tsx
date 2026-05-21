import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import {
  WAREHOUSES,
  DETAIL_LABELS,
  type BoxLocation,
  type StorageType,
  type Warehouse,
} from "@/lib/inventory-store";

export interface BoxFormValues {
  boxCode: string;
  warehouse: Warehouse;
  zone: string;
  storageType: StorageType;
  detailA: string;
  detailB: string;
  detailC: string;
  quantity: number;
  note: string;
}

interface BoxFormProps {
  initial?: BoxLocation;
  zones: string[];
  onAddZone: (zone: string) => void;
  onSubmit: (values: BoxFormValues) => void;
  submitLabel: string;
}

export function BoxForm({ initial, zones, onAddZone, onSubmit, submitLabel }: BoxFormProps) {
  const [boxCode, setBoxCode] = useState(initial?.boxCode ?? "");
  const [warehouse, setWarehouse] = useState<Warehouse>(initial?.warehouse ?? WAREHOUSES[0]);
  const [zone, setZone] = useState(initial?.zone ?? zones[0] ?? "");
  const [storageType, setStorageType] = useState<StorageType>(initial?.storageType ?? "shelf");
  const [detailA, setDetailA] = useState(initial?.detailA ?? "");
  const [detailB, setDetailB] = useState(initial?.detailB ?? "");
  const [detailC, setDetailC] = useState(initial?.detailC ?? "");
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? 1));
  const [note, setNote] = useState(initial?.note ?? "");

  const [showNewZone, setShowNewZone] = useState(false);
  const [newZone, setNewZone] = useState("");
  const [error, setError] = useState("");

  const labels = DETAIL_LABELS[storageType];

  const addZone = () => {
    const z = newZone.trim();
    if (!z) return;
    if (!zones.includes(z)) onAddZone(z);
    setZone(z);
    setNewZone("");
    setShowNewZone(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boxCode.trim()) {
      setError("請輸入鞋盒代碼");
      return;
    }
    if (!zone) {
      setError("請選擇區域");
      return;
    }
    const qty = parseInt(quantity, 10);
    onSubmit({
      boxCode: boxCode.trim().toUpperCase(),
      warehouse,
      zone,
      storageType,
      detailA: detailA.trim(),
      detailB: detailB.trim(),
      detailC: detailC.trim(),
      quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
      note: note.trim(),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="boxCode">鞋盒代碼</Label>
        <Input
          id="boxCode"
          value={boxCode}
          onChange={(e) => {
            setBoxCode(e.target.value);
            setError("");
          }}
          placeholder="例如 AC123"
          autoCapitalize="characters"
          autoComplete="off"
          className="h-12 text-base uppercase"
        />
      </div>

      <div className="space-y-1.5">
        <Label>倉庫</Label>
        <div className="grid grid-cols-2 gap-2">
          {WAREHOUSES.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWarehouse(w)}
              className={`h-12 rounded-lg border-2 text-sm font-medium transition-colors ${
                warehouse === w
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background"
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>區域</Label>
        {showNewZone ? (
          <div className="flex gap-2">
            <Input
              value={newZone}
              onChange={(e) => setNewZone(e.target.value)}
              placeholder="新區域名稱，例如 D區"
              className="h-12"
              autoFocus
            />
            <Button type="button" onClick={addZone} className="h-12 shrink-0">
              新增
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowNewZone(false)}
              className="h-12 shrink-0"
            >
              取消
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Select value={zone} onValueChange={setZone}>
              <SelectTrigger className="h-12 flex-1 text-base">
                <SelectValue placeholder="選擇區域" />
              </SelectTrigger>
              <SelectContent>
                {zones.map((z) => (
                  <SelectItem key={z} value={z}>
                    {z}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowNewZone(true)}
              className="h-12 shrink-0"
            >
              <Plus className="h-4 w-4" />
              新增區域
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <Label>存放方式</Label>
        <div className="grid grid-cols-2 gap-2">
          {(["shelf", "floor"] as StorageType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setStorageType(t)}
              className={`h-12 rounded-lg border-2 text-sm font-medium transition-colors ${
                storageType === t
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background"
              }`}
            >
              {t === "shelf" ? "架子" : "地板"}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>細位置</Label>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Input
              value={detailA}
              onChange={(e) => setDetailA(e.target.value)}
              placeholder={labels[0]}
              inputMode="numeric"
              className="h-12 text-center"
            />
            <p className="mt-1 text-center text-xs text-muted-foreground">{labels[0]}</p>
          </div>
          <div>
            <Input
              value={detailB}
              onChange={(e) => setDetailB(e.target.value)}
              placeholder={labels[1]}
              inputMode="numeric"
              className="h-12 text-center"
            />
            <p className="mt-1 text-center text-xs text-muted-foreground">{labels[1]}</p>
          </div>
          <div>
            <Input
              value={detailC}
              onChange={(e) => setDetailC(e.target.value)}
              placeholder={labels[2]}
              inputMode="numeric"
              className="h-12 text-center"
            />
            <p className="mt-1 text-center text-xs text-muted-foreground">{labels[2]}</p>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="quantity">數量</Label>
        <Input
          id="quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          inputMode="numeric"
          className="h-12 text-base"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="note">備註</Label>
        <Textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="選填，例如 客訂、待出貨"
          className="min-h-20 text-base"
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" className="h-12 w-full rounded-xl text-base">
        {submitLabel}
      </Button>
    </form>
  );
}
