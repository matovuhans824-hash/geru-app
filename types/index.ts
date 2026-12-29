export interface ScheduleItem {
  id: number;
  label: string;
  time: string;
  zone: string;
  alarm: boolean;
  sound: string;
  done: boolean;
}

export interface Member {
  id: number;
  name: string;
  role: string;
  trade: string;
  status: "on-site" | "off-site" | "break";
  initials: string;
}

export interface DailyLog {
  id: number;
  date: string;
  weather: string;
  crew: number;
  equipment: string;
  notes: string;
  author: string;
}

export interface SitePhoto {
  id: number;
  url: string;
  caption: string;
  zone: string;
  date: string;
}