import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Search, Pencil, Warehouse, MapPin, Layers, Boxes, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  loadData,
  searchBoxes,
  formatDetail,
  formatUpdatedAt,
  storageTypeLabel,
  type InventoryData,
} from "@/lib/inventory-store";

export const Route = createFileRoute("/search")({
  component: SearchPage,
  validateSearch: (search: Record<string, unknown>): { q: string } => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => ({
    meta: [{ title: "搜尋鞋盒" }],
  }),
});

function SearchPage() {
  const navigate = useNavigate();
  const { q } = Route.useSearch();
  const [data] = useState<InventoryData>(loadData);
  const [query, setQuery] = useState(q);

  const results = searchBoxes(data.boxes, query);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/search", search: { q: query.trim() } });
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-12">
      <header className="sticky top-0 z-10 -mx-4 mb-3 flex items-center gap-2 border-b bg-background/95 px-4 py-3 backdrop-blur">
        <Link to="/" className="rounded-lg p-1.5 hover:bg-accent">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="font-display text-lg font-bold">搜尋結果</h1>
      </header>

      <form onSubmit={onSubmit} className="relative mb-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋鞋盒代碼"
          autoComplete="off"
          autoCapitalize="characters"
          className="h-12 rounded-xl pl-11 pr-3 text-base"
        />
      </form>

      {query.trim() === "" ? (
        <EmptyState text="請輸入鞋盒代碼開始搜尋" />
      ) : results.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-10 text-center">
          <p className="text-muted-foreground">
            找不到「<span className="font-semibold text-foreground">{query.trim()}</span>」的位置
          </p>
          <Link to="/add">
            <Button variant="outline" className="rounded-xl">
              新增這個鞋盒位置
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">找到 {results.length} 筆</p>
          {results.map((box) => (
            <Card key={box.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-xl font-bold tracking-wide">
                    {box.boxCode}
                  </span>
                  <Link to="/edit/$id" params={{ id: box.id }}>
                    <Button size="sm" variant="outline" className="h-8 gap-1 rounded-lg">
                      <Pencil className="h-3.5 w-3.5" />
                      編輯位置
                    </Button>
                  </Link>
                </div>
                <dl className="space-y-2 text-sm">
                  <Row
                    icon={<Warehouse className="h-4 w-4" />}
                    label="倉庫"
                    value={box.warehouse}
                  />
                  <Row icon={<MapPin className="h-4 w-4" />} label="區域" value={box.zone} />
                  <Row
                    icon={<Layers className="h-4 w-4" />}
                    label="存放方式"
                    value={storageTypeLabel(box.storageType)}
                  />
                  <Row
                    icon={<MapPin className="h-4 w-4" />}
                    label="細位置"
                    value={formatDetail(box) || "未填寫"}
                  />
                  <Row
                    icon={<Boxes className="h-4 w-4" />}
                    label="數量"
                    value={`${box.quantity}`}
                  />
                  {box.note && (
                    <Row icon={<Pencil className="h-4 w-4" />} label="備註" value={box.note} />
                  )}
                  <Row
                    icon={<Clock className="h-4 w-4" />}
                    label="最後更新"
                    value={formatUpdatedAt(box.updatedAt)}
                  />
                </dl>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <span className="w-16 shrink-0 text-muted-foreground">{label}</span>
      <span className="flex-1 font-medium">{value}</span>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="py-10 text-center text-muted-foreground">{text}</p>;
}
