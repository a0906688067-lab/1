import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, ChefHat, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "餐飲排班系統" },
      { name: "description", content: "簡單好用的單店餐飲排班管理工具" },
    ],
  }),
});

function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-12 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary">
          <ChefHat className="h-10 w-10 text-primary-foreground" />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          餐飲排班系統
        </h1>
        <p className="mt-3 text-muted-foreground">
          簡單、快速管理你的餐廳班表
        </p>
      </div>

      <div className="grid w-full max-w-md gap-4 sm:grid-cols-2 sm:max-w-lg">
        <Link to="/boss">
          <Card className="group cursor-pointer transition-shadow hover:shadow-lg hover:border-primary/40">
            <CardContent className="flex flex-col items-center gap-4 py-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <CalendarDays className="h-7 w-7" />
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold">老闆登入</p>
                <p className="mt-1 text-sm text-muted-foreground">管理員工與排班</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/employee">
          <Card className="group cursor-pointer transition-shadow hover:shadow-lg hover:border-primary/40">
            <CardContent className="flex flex-col items-center gap-4 py-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Users className="h-7 w-7" />
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold">員工登入</p>
                <p className="mt-1 text-sm text-muted-foreground">查看班表與請假</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
