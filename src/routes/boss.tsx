import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { ArrowLeft, Plus, Send, Trash2, GripVertical } from "lucide-react";
import {
  loadData,
  saveData,
  DAYS,
  SHIFTS,
  getShiftColorClass,
  type Employee,
  type ShiftAssignment,
  type ScheduleData,
  type ShiftType,
} from "@/lib/schedule-store";

export const Route = createFileRoute("/boss")({
  component: BossPage,
  head: () => ({
    meta: [
      { title: "老闆管理 - 餐飲排班系統" },
      { name: "description", content: "管理員工與排班" },
    ],
  }),
});

function BossPage() {
  const [data, setData] = useState<ScheduleData>(loadData);
  const [newName, setNewName] = useState("");
  const [newLineId, setNewLineId] = useState("");
  const [dragEmployee, setDragEmployee] = useState<Employee | null>(null);

  const persist = useCallback((next: ScheduleData) => {
    setData(next);
    saveData(next);
  }, []);

  const addEmployee = () => {
    if (!newName.trim()) return;
    const emp: Employee = {
      id: crypto.randomUUID(),
      name: newName.trim(),
      lineId: newLineId.trim(),
    };
    persist({ ...data, employees: [...data.employees, emp] });
    setNewName("");
    setNewLineId("");
  };

  const removeEmployee = (id: string) => {
    persist({
      ...data,
      employees: data.employees.filter((e) => e.id !== id),
      assignments: data.assignments.filter((a) => a.employeeId !== id),
    });
  };

  const handleDragStart = (emp: Employee) => {
    setDragEmployee(emp);
  };

  const handleDrop = (day: number, shift: ShiftType) => {
    if (!dragEmployee) return;
    const exists = data.assignments.some(
      (a) => a.employeeId === dragEmployee.id && a.day === day && a.shift === shift
    );
    if (exists) {
      setDragEmployee(null);
      return;
    }
    persist({
      ...data,
      assignments: [
        ...data.assignments,
        { employeeId: dragEmployee.id, day, shift, confirmed: false },
      ],
    });
    setDragEmployee(null);
  };

  const removeAssignment = (empId: string, day: number, shift: ShiftType) => {
    persist({
      ...data,
      assignments: data.assignments.filter(
        (a) => !(a.employeeId === empId && a.day === day && a.shift === shift)
      ),
    });
  };

  const publish = () => {
    persist({ ...data, published: true });
    alert("班表已發布！員工現在可以查看。");
  };

  const getAssignments = (day: number, shift: ShiftType) =>
    data.assignments.filter((a) => a.day === day && a.shift === shift);

  const getEmployee = (id: string) => data.employees.find((e) => e.id === id);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-lg font-bold sm:text-xl">排班管理</h1>
          </div>
          <div className="flex items-center gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Plus className="mr-1 h-4 w-4" />
                  新增員工
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>新增員工</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">姓名</label>
                    <Input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="輸入員工姓名"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">LINE ID</label>
                    <Input
                      value={newLineId}
                      onChange={(e) => setNewLineId(e.target.value)}
                      placeholder="輸入 LINE ID"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">取消</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button onClick={addEmployee} disabled={!newName.trim()}>
                      新增
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button size="sm" onClick={publish}>
              <Send className="mr-1 h-4 w-4" />
              發布班表
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Employee sidebar */}
          <div className="w-full shrink-0 lg:w-56">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">員工列表</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {data.employees.length === 0 && (
                  <p className="text-sm text-muted-foreground">尚未新增員工</p>
                )}
                {data.employees.map((emp) => (
                  <div
                    key={emp.id}
                    draggable
                    onDragStart={() => handleDragStart(emp)}
                    className="flex cursor-grab items-center gap-2 rounded-lg border bg-card p-2 text-sm transition-colors hover:bg-accent active:cursor-grabbing"
                  >
                    <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="flex-1 truncate font-medium">{emp.name}</span>
                    <button
                      onClick={() => removeEmployee(emp.id)}
                      className="shrink-0 rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Weekly calendar */}
          <div className="flex-1 overflow-x-auto">
            <div className="min-w-[640px]">
              {/* Header row */}
              <div className="mb-2 grid grid-cols-7 gap-1">
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="rounded-lg bg-primary/10 py-2 text-center text-sm font-semibold text-primary"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Shift rows */}
              {SHIFTS.map((shift) => (
                <div key={shift.key} className="mb-1">
                  <div className="mb-1 px-1 text-xs font-medium text-muted-foreground">
                    {shift.label}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {DAYS.map((_, dayIdx) => {
                      const assigned = getAssignments(dayIdx, shift.key);
                      return (
                        <div
                          key={dayIdx}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => handleDrop(dayIdx, shift.key)}
                          className={`min-h-[72px] rounded-lg border-2 border-dashed border-transparent p-1.5 transition-colors ${getShiftColorClass(shift.key)}/20 hover:border-primary/30`}
                        >
                          {assigned.map((a) => {
                            const emp = getEmployee(a.employeeId);
                            if (!emp) return null;
                            return (
                              <div
                                key={a.employeeId}
                                className={`mb-1 flex items-center justify-between rounded-md px-2 py-1 text-xs font-medium ${getShiftColorClass(shift.key)}/60 ${a.confirmed ? "ring-2 ring-confirmed/50" : ""}`}
                              >
                                <span className="truncate">{emp.name}</span>
                                <button
                                  onClick={() => removeAssignment(a.employeeId, dayIdx, shift.key)}
                                  className="ml-1 shrink-0 rounded p-0.5 hover:bg-destructive/20"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            );
                          })}
                          {assigned.length === 0 && (
                            <div className="flex h-full min-h-[56px] items-center justify-center">
                              <span className="text-xs text-muted-foreground/50">拖曳至此</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Leave requests */}
        {data.leaveRequests.length > 0 && (
          <Card className="mt-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">請假申請</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {data.leaveRequests.map((req) => {
                  const emp = getEmployee(req.employeeId);
                  return (
                    <div key={req.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                      <div>
                        <span className="font-medium">{emp?.name ?? "未知"}</span>
                        <span className="mx-2 text-muted-foreground">·</span>
                        <span>{req.date}</span>
                        <span className="mx-2 text-muted-foreground">·</span>
                        <span className="text-muted-foreground">{req.reason}</span>
                      </div>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        req.status === "pending"
                          ? "bg-shift-morning text-foreground"
                          : req.status === "approved"
                          ? "bg-confirmed text-confirmed-foreground"
                          : "bg-destructive/10 text-destructive"
                      }`}>
                        {req.status === "pending" ? "待審核" : req.status === "approved" ? "已批准" : "已拒絕"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
