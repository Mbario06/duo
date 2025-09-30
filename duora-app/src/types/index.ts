export type UserId = 'me' | 'partner';

export interface User {
  id: UserId;
  displayName: string;
  avatar: string;
  timezone: string;
}

export type TaskAssignment = UserId | 'both';
export type TaskCategory = 'personal' | 'duo';

export interface Task {
  id: string;
  title: string;
  description?: string;
  scheduledTime?: string;
  recurringRule?: string;
  category: TaskCategory;
  assignment: TaskAssignment;
  goalId?: string;
  contributesToStreak?: boolean;
  completedBy?: {
    userId: UserId;
    completedAt: string;
  };
  scheduledFor: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  cadence: string;
  progressCount: number;
  targetCount: number;
  contributesToStreak: boolean;
  isDuoGoal: boolean;
  xp: number;
  level: number;
  lastUpdated: string;
  tasks: string[]; // task ids
}

export interface GoalHistoryEntry {
  id: string;
  date: string;
  summary: string;
}

export interface StreakSnapshot {
  currentCount: number;
  bestCount: number;
  parityBonus?: boolean;
  calendar: Array<{
    date: string;
    status: 'maintained' | 'missed';
    parity?: boolean;
  }>;
}

export interface DuoStats {
  sharedCode: string;
  reliability14Day: number;
  lastUpdated: string;
  jointBadges: string[];
}

export interface SuggestedEvent {
  id: string;
  title: string;
  description: string;
  goalId?: string;
}

export interface SuggestedNudge {
  id: string;
  label: string;
  tone: 'positive' | 'attention' | 'idea';
}

export interface AppState {
  users: Record<UserId, User>;
  activeUserId: UserId;
  tasks: Task[];
  goals: Goal[];
  goalHistory: Record<string, GoalHistoryEntry[]>;
  streak: StreakSnapshot;
  duoStats: DuoStats;
  suggestedEvents: SuggestedEvent[];
  nudges: SuggestedNudge[];
}
