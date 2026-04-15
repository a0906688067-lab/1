// Simple localStorage-based store for scheduling data

export interface Employee {
  id: string;
  name: string;
  lineId: string;
}

export type ShiftType = "morning" | "afternoon" | "evening";

export interface ShiftAssignment {
  employeeId: string;
  day: number; // 0=Monday ... 6=Sunday
  shift: ShiftType;
  confirmed: boolean;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  date: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface ScheduleData {
  employees: Employee[];
  assignments: ShiftAssignment[];
  leaveRequests: LeaveRequest[];
  published: boolean;
  weekStart: string; // ISO date string of the Monday
}

const STORAGE_KEY = "restaurant-schedule";

function getWeekStart(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().split("T")[0];
}

export function loadData(): ScheduleData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as ScheduleData;
      // Reset if week changed
      if (data.weekStart !== getWeekStart()) {
        return createDefault();
      }
      return data;
    }
  } catch {
    // ignore
  }
  return createDefault();
}

function createDefault(): ScheduleData {
  return {
    employees: [],
    assignments: [],
    leaveRequests: [],
    published: false,
    weekStart: getWeekStart(),
  };
}

export function saveData(data: ScheduleData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const DAYS = ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];

export const SHIFTS: { key: ShiftType; label: string }[] = [
  { key: "morning", label: "早班" },
  { key: "afternoon", label: "午班" },
  { key: "evening", label: "晚班" },
];

export function getShiftColorClass(shift: ShiftType): string {
  switch (shift) {
    case "morning": return "bg-shift-morning";
    case "afternoon": return "bg-shift-afternoon";
    case "evening": return "bg-shift-evening";
  }
}
