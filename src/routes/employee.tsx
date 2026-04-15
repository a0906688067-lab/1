import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, CalendarOff, Check, CheckCircle2 } from "lucide-react";
import {
  loadData,
  saveData,
  DAYS,
  SHIFTS,
  getShiftColorClass,
  type ScheduleData,
  type LeaveRequest,
} from "@/lib/schedule-store";

export const Route = createFileRoute("/employee")({
  component: EmployeePage,
  head: () => ({
    meta: [
      { title: "員工班表 - 餐飲排班系統" },
      { name: "description", content: "查看班表與請假" },
    ],
  }),
});

function EmployeePage() {
  const [data, setData] = useState<ScheduleData>(loadData);
  const [selectedEmpId, setSelectedEmpId] = useState<string>("");
  const [leaveDate, setLeaveDate] = useState("");
  const [leaveReason, setLeaveReason] = useState("");

  const selectedEmployee = useMemo(
    () => data.employees.find((e) => e.id === selectedEmpId),
    [data.employees, selectedEmpId]
  );

  const myAssignments = useMemo(
    () => (selectedEmpId ? data.assignments.filter((a) => a.employeeId === selectedEmpId) : []),
    [data.assignments, selectedEmpId]
  );

  const myLeaveRequests = useMemo(
    () => (selectedEmpId ? data.leaveRequests.filter((r) => r.employeeId === selectedEmpId) : []),
    [data.leaveRequests, selectedEmpId]
  );

  const confirmShift = (day: number, shift: string) => {
    const next = {
      ...data,
      assignments: data.assignments.map((a) =>
        a.employeeId === selectedEmpId && a.day === day && a.shift === shift
          ? { ...a, confirmed: true }
          : a
      ),
    };
    setData(next);
    saveData(next);
  };

  const submitLeave = () => {
    if (!leaveDate || !leaveReason.trim() || !selectedEmpId) return;
    const req: LeaveRequest = {
      id: crypto.randomUUID(),
      employeeId: selectedEmpId,
      date: leaveDate,
      reason: leaveReason.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    const next = { ...data, leaveRequests: [...data.leaveRequests, req] };
    setData(next);
    saveData(next);
    setLeaveDate("");
    setLeaveReason("");
  };

  if (!data.published && data.employees.length > 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        <CalendarOff className="mb-4 h-16 w-16 text-muted-foreground/40" />
        <h1 className="text-xl font-bold">班表尚未發布</h1>
        <p className="mt-2 text-muted-foreground">老闆尚未發布本週班表，請稍後再查看。</p>
        <Link to="/" className="mt-6">
          <Button variant="outline">回首頁</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-lg font-bold">我的班表</h1>
          </div>
          <div className="flex items-center gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" disabled={!selectedEmpId}>
                  <CalendarOff className="mr-1 h-4 w-4" />
                  申請請假
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>申請請假</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">請假日期</label>
                    <Input
                      type="date"
                      value={leaveDate}
                      onChange={(e) => setLeaveDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">請假原因</label>
                    <Textarea
                      value={leaveReason}
                      onChange={(e) => setLeaveReason(e.target.value)}
                      placeholder="請說明原因..."
                      rows={3}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">取消</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button onClick={submitLeave} disabled={!leaveDate || !leaveReason.trim()}>
                      送出
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-6">
        {/* Employee selector */}
        {data.employees.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-muted-foreground">尚未有員工資料</p>
            <Link to="/" className="mt-4">
              <Button variant="outline">回首頁</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <label className="mb-2 block text-sm font-medium">選擇你的名字</label>
              <Select value={selectedEmpId} onValueChange={setSelectedEmpId}>
                <SelectTrigger className="w-full max-w-xs">
                  <SelectValue placeholder="請選擇員工" />
                </SelectTrigger>
                <SelectContent>
                  {data.employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedEmployee && (
              <>
                {/* Weekly schedule */}
                <Card className="mb-6">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      {selectedEmployee.name} 的本週班表
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {myAssignments.length === 0 ? (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        本週沒有排班
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {DAYS.map((dayLabel, dayIdx) => {
                          const dayShifts = myAssignments.filter((a) => a.day === dayIdx);
                          if (dayShifts.length === 0) return null;
                          return (
                            <div key={dayIdx} className="rounded-lg border p-3">
                              <div className="mb-2 text-sm font-semibold">{dayLabel}</div>
                              <div className="flex flex-wrap gap-2">
                                {dayShifts.map((a) => {
                                  const shiftInfo = SHIFTS.find((s) => s.key === a.shift);
                                  return (
                                    <div
                                      key={`${a.day}-${a.shift}`}
                                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${getShiftColorClass(a.shift)}/30`}
                                    >
                                      <span className="font-medium">{shiftInfo?.label}</span>
                                      {a.confirmed ? (
                                        <span className="flex items-center gap-1 text-xs text-confirmed">
                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                          已確認
                                        </span>
                                      ) : (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          className="h-6 px-2 text-xs"
                                          onClick={() => confirmShift(a.day, a.shift)}
                                        >
                                          <Check className="mr-1 h-3 w-3" />
                                          確認
                                        </Button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Leave requests */}
                {myLeaveRequests.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">我的請假紀錄</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {myLeaveRequests.map((req) => (
                          <div
                            key={req.id}
                            className="flex items-center justify-between rounded-lg border p-3 text-sm"
                          >
                            <div>
                              <span className="font-medium">{req.date}</span>
                              <span className="mx-2 text-muted-foreground">·</span>
                              <span className="text-muted-foreground">{req.reason}</span>
                            </div>
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                req.status === "pending"
                                  ? "bg-shift-morning text-foreground"
                                  : req.status === "approved"
                                  ? "bg-confirmed text-confirmed-foreground"
                                  : "bg-destructive/10 text-destructive"
                              }`}
                            >
                              {req.status === "pending"
                                ? "待審核"
                                : req.status === "approved"
                                ? "已批准"
                                : "已拒絕"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
