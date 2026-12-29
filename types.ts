export interface Member {
  id: string;
  name: string;
  role: string;
  trade: string;
  phone: string;
  status: "on-site" | "off-site" | "break";
}

export interface DailyLog {
  id: string;
  date: string;
  weather: string;
  crewCount: number;
  workDone: string;
  issues: string;
  author: string;
  createdAt: number;
}

export interface SitePhoto {
  id: string;
  dataUrl: string;
  caption: string;
  location: string;
  date: string;
  createdAt: number;
}

export interface Lane {
  id: string;
  name: string;
  mileStart: string;
  mileEnd: string;
  status: "planned" | "in-progress" | "complete";
}