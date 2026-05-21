import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { BoxForm, type BoxFormValues } from "@/components/box-form";
import { loadData, saveData, type InventoryData } from "@/lib/inventory-store";

export const Route = createFileRoute("/add")({
  component: AddPage,
  head: () => ({
    meta: [{ title: "新增鞋盒位置" }],
  }),
});

function AddPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<InventoryData>(loadData);

  const persist = useCallback((next: InventoryData) => {
    setData(next);
    saveData(next);
  }, []);

  const addZone = (zone: string) => {
    persist({ ...data, zones: [...data.zones, zone] });
  };

  const submit = (values: BoxFormValues) => {
    const box = {
      id: crypto.randomUUID(),
      ...values,
      updatedAt: new Date().toISOString(),
    };
    const next: InventoryData = {
      zones: data.zones,
      boxes: [...data.boxes, box],
    };
    saveData(next);
    navigate({ to: "/search", search: { q: box.boxCode } });
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-12">
      <header className="sticky top-0 z-10 -mx-4 mb-2 flex items-center gap-2 border-b bg-background/95 px-4 py-3 backdrop-blur">
        <Link to="/" className="rounded-lg p-1.5 hover:bg-accent">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="font-display text-lg font-bold">新增鞋盒位置</h1>
      </header>

      <BoxForm zones={data.zones} onAddZone={addZone} onSubmit={submit} submitLabel="儲存位置" />
    </div>
  );
}
