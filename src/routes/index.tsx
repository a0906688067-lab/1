import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Search, PlusCircle, Map, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "鞋盒庫存位置" },
      { name: "description", content: "快速找到鞋盒位置的庫存管理工具" },
    ],
  }),
});

function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate({ to: "/search", search: { q } });
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pt-12 pb-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
          <Package className="h-8 w-8 text-primary-foreground" />
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight">鞋盒庫存位置</h1>
        <p className="mt-2 text-sm text-muted-foreground">輸入鞋盒代碼，馬上找到貨</p>
      </div>

      <form onSubmit={submit} className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋鞋盒代碼，例如 AC123"
          autoComplete="off"
          autoCapitalize="characters"
          className="h-14 rounded-xl pl-12 pr-4 text-base"
        />
      </form>
      <Button type="button" onClick={submit} className="mt-3 h-12 w-full rounded-xl text-base">
        <Search className="mr-1 h-5 w-5" />
        搜尋
      </Button>

      <div className="mt-6 grid gap-3">
        <Link to="/add">
          <Button
            variant="outline"
            className="h-16 w-full justify-start gap-3 rounded-xl border-2 text-base"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PlusCircle className="h-5 w-5" />
            </span>
            <span className="flex flex-col items-start">
              <span className="font-semibold">新增鞋盒位置</span>
              <span className="text-xs font-normal text-muted-foreground">登記一個新的鞋盒</span>
            </span>
          </Button>
        </Link>

        <Link to="/map">
          <Button
            variant="outline"
            className="h-16 w-full justify-start gap-3 rounded-xl border-2 text-base"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Map className="h-5 w-5" />
            </span>
            <span className="flex flex-col items-start">
              <span className="font-semibold">查看倉庫地圖</span>
              <span className="text-xs font-normal text-muted-foreground">看看哪些位置有貨</span>
            </span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
