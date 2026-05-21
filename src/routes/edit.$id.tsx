import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import { BoxForm, type BoxFormValues } from "@/components/box-form";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { loadData, saveData, type InventoryData } from "@/lib/inventory-store";

export const Route = createFileRoute("/edit/$id")({
  component: EditPage,
  head: () => ({
    meta: [{ title: "編輯鞋盒位置" }],
  }),
});

function EditPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<InventoryData>(loadData);

  const persist = useCallback((next: InventoryData) => {
    setData(next);
    saveData(next);
  }, []);

  const box = data.boxes.find((b) => b.id === id);

  if (!box) {
    return (
      <div className="mx-auto w-full max-w-md px-4 pt-12 text-center">
        <p className="text-muted-foreground">找不到這個鞋盒</p>
        <Link to="/" className="mt-4 inline-block text-primary underline">
          回首頁
        </Link>
      </div>
    );
  }

  const addZone = (zone: string) => {
    persist({ ...data, zones: [...data.zones, zone] });
  };

  const submit = (values: BoxFormValues) => {
    const next: InventoryData = {
      zones: data.zones,
      boxes: data.boxes.map((b) =>
        b.id === id ? { ...b, ...values, updatedAt: new Date().toISOString() } : b,
      ),
    };
    saveData(next);
    navigate({ to: "/search", search: { q: values.boxCode } });
  };

  const remove = () => {
    const next: InventoryData = {
      zones: data.zones,
      boxes: data.boxes.filter((b) => b.id !== id),
    };
    saveData(next);
    navigate({ to: "/" });
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-12">
      <header className="sticky top-0 z-10 -mx-4 mb-2 flex items-center gap-2 border-b bg-background/95 px-4 py-3 backdrop-blur">
        <Link to="/search" search={{ q: box.boxCode }} className="rounded-lg p-1.5 hover:bg-accent">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="font-display text-lg font-bold">編輯位置</h1>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="ml-auto text-destructive">
              <Trash2 className="h-5 w-5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>刪除 {box.boxCode}？</AlertDialogTitle>
              <AlertDialogDescription>刪除後無法復原。</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction
                onClick={remove}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                刪除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </header>

      <p className="mb-4 text-sm text-muted-foreground">
        可修改代碼、把鞋盒在架子／地板間移動，或在倉庫1／倉庫2間搬移。
      </p>

      <BoxForm
        initial={box}
        zones={data.zones}
        onAddZone={addZone}
        onSubmit={submit}
        submitLabel="儲存修改"
      />
    </div>
  );
}
