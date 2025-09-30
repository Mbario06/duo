import { createContext, PropsWithChildren, useCallback, useContext, useMemo, useState } from 'react';
import {
  AppState,
  Goal,
  SuggestedEvent,
  SuggestedNudge,
  StreakSnapshot,
  Task,
  TaskAssignment,
  UserId,
} from '../types';

interface DuoContextValue extends AppState {
  personalTasks: Task[];
  duoTasks: Task[];
  toggleTaskCompletion: (taskId: string, completedBy?: UserId) => void;
  toggleGoalDuo: (goalId: string, isDuo: boolean) => void;
  createTask: (input: CreateTaskInput) => void;
  rescheduleTask: (taskId: string, dateKey: string) => void;
  acceptSuggestedEvent: (eventId: string) => SuggestedEvent | undefined;
  closeDay: () => {
    personalCompletionRate: number;
    duoCompletionRate: number;
    streakMaintained: boolean;
    parityAchieved: boolean;
  };
}

const DuoContext = createContext<DuoContextValue | undefined>(undefined);

const ALL_USER_IDS: UserId[] = ['me', 'partner'];

interface CreateTaskInput {
  title: string;
  category: Task['category'];
  assignment: TaskAssignment;
  contributesToStreak: boolean;
  goalId?: string;
  description?: string;
  scheduledFor: string;
}

const defaultUsers = {
  me: {
    id: 'me',
    displayName: 'Alex',
    avatar: '🧑🏻',
    timezone: 'Europe/Paris',
  },
  partner: {
    id: 'partner',
    displayName: 'Sam',
    avatar: '🧑🏽‍🦱',
    timezone: 'Europe/Paris',
  },
} as const;

const defaultTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Session mobilité 10 min',
    scheduledTime: '07:30',
    recurringRule: 'Tous les jours',
    category: 'personal',
    assignment: 'me',
    goalId: 'goal-1',
    contributesToStreak: true,
    scheduledFor: '2024-03-24',
    createdAt: '2024-01-01T08:00:00Z',
    completedBy: {
      userId: 'me',
      completedAt: '2024-03-24T07:40:00Z',
    },
  },
  {
    id: 'task-2',
    title: 'Planifier repas équilibré',
    category: 'personal',
    assignment: 'me',
    goalId: 'goal-2',
    createdAt: '2024-03-20T09:00:00Z',
    contributesToStreak: false,
    scheduledFor: '2024-03-25',
  },
  {
    id: 'task-3',
    title: 'Sortie marche 20 min',
    description: 'Suggestion du jour',
    category: 'duo',
    assignment: 'both',
    goalId: 'goal-1',
    createdAt: '2024-03-24T10:00:00Z',
    contributesToStreak: true,
    scheduledFor: '2024-03-24',
    completedBy: {
      userId: 'me',
      completedAt: '2024-03-24T19:20:00Z',
    },
  },
  {
    id: 'task-4',
    title: 'Hydratation 1,5L',
    category: 'duo',
    assignment: 'partner',
    goalId: 'goal-2',
    createdAt: '2024-03-18T08:00:00Z',
    contributesToStreak: true,
    scheduledFor: '2024-03-24',
    completedBy: {
      userId: 'partner',
      completedAt: '2024-03-24T18:42:00Z',
    },
  },
  {
    id: 'task-5',
    title: 'Préparer playlist motivation',
    category: 'duo',
    assignment: 'me',
    scheduledFor: '2024-03-26',
    createdAt: '2024-03-23T21:00:00Z',
  },
];

const defaultGoals: Goal[] = [
  {
    id: 'goal-1',
    title: 'Sport 3×/sem',
    cadence: '3 fois / semaine',
    progressCount: 2,
    targetCount: 3,
    contributesToStreak: true,
    isDuoGoal: true,
    xp: 120,
    level: 3,
    lastUpdated: '2024-03-24T18:42:00Z',
    tasks: ['task-1', 'task-3'],
  },
  {
    id: 'goal-2',
    title: 'Routine bien-être quotidienne',
    cadence: 'Chaque jour',
    progressCount: 5,
    targetCount: 7,
    contributesToStreak: true,
    isDuoGoal: true,
    xp: 250,
    level: 5,
    lastUpdated: '2024-03-23T20:00:00Z',
    tasks: ['task-2', 'task-4'],
  },
  {
    id: 'goal-3',
    title: 'Apprendre une nouvelle compétence',
    cadence: '2 sessions / semaine',
    progressCount: 1,
    targetCount: 2,
    contributesToStreak: false,
    isDuoGoal: false,
    xp: 40,
    level: 1,
    lastUpdated: '2024-03-22T19:00:00Z',
    tasks: ['task-5'],
  },
];

const defaultGoalHistory = {
  'goal-1': [
    {
      id: 'gh-1',
      date: '2024-03-24',
      summary: 'Sortie marche + mobility drill',
    },
    {
      id: 'gh-2',
      date: '2024-03-22',
      summary: 'Séance HIIT terminée',
    },
  ],
  'goal-2': [
    {
      id: 'gh-3',
      date: '2024-03-24',
      summary: 'Hydratation maintenue',
    },
  ],
  'goal-3': [
    {
      id: 'gh-4',
      date: '2024-03-21',
      summary: 'Session sur Notion avancé',
    },
  ],
};

const defaultSuggestedEvents: SuggestedEvent[] = [
  {
    id: 'event-1',
    title: 'Sortie marche 20 min ensemble',
    description: 'Gardez la streak active avec une marche légère',
    goalId: 'goal-1',
  },
  {
    id: 'event-2',
    title: 'Préparer un batch de repas sains',
    description: 'Task duo pour dimanche après-midi',
    goalId: 'goal-2',
  },
];

const defaultNudges: SuggestedNudge[] = [
  { id: 'nudge-1', label: '👏 Bravo !', tone: 'positive' },
  { id: 'nudge-2', label: '👀 Je t’attends', tone: 'attention' },
  { id: 'nudge-3', label: '💡 Idée d’action', tone: 'idea' },
];

function addDays(base: Date, offset: number): Date {
  const copy = new Date(base);
  copy.setUTCHours(0, 0, 0, 0);
  copy.setUTCDate(copy.getUTCDate() + offset);
  return copy;
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dateKeyFromISO(isoString: string): string {
  return isoString.slice(0, 10);
}

function computeDailyContributions(tasks: Task[]) {
  const map = new Map<string, Set<UserId>>();

  tasks.forEach((task) => {
    if (!task.completedBy || !task.contributesToStreak || task.category !== 'duo') {
      return;
    }

    const dayKey = dateKeyFromISO(task.completedBy.completedAt);
    const contributors = map.get(dayKey) ?? new Set<UserId>();
    contributors.add(task.completedBy.userId);
    map.set(dayKey, contributors);
  });

  return map;
}

function computeCurrentStreak(contributions: Map<string, Set<UserId>>, referenceDate: Date): number {
  let streak = 0;
  let cursor = new Date(referenceDate);

  while (true) {
    const key = toDateKey(cursor);
    const contributors = contributions.get(key);

    if (!contributors || contributors.size < ALL_USER_IDS.length) {
      break;
    }

    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

function computeBestStreak(contributions: Map<string, Set<UserId>>): number {
  const maintainedDays = Array.from(contributions.entries())
    .filter(([, contributors]) => contributors.size >= ALL_USER_IDS.length)
    .map(([dateKey]) => new Date(`${dateKey}T00:00:00Z`))
    .sort((a, b) => a.getTime() - b.getTime());

  let best = 0;
  let currentRun = 0;
  let previous: Date | undefined;

  maintainedDays.forEach((day) => {
    if (previous) {
      const diff = (day.getTime() - previous.getTime()) / 86_400_000;
      currentRun = diff === 1 ? currentRun + 1 : 1;
    } else {
      currentRun = 1;
    }

    best = Math.max(best, currentRun);
    previous = day;
  });

  return best;
}

function buildCalendar(contributions: Map<string, Set<UserId>>, referenceDate: Date): StreakSnapshot['calendar'] {
  const calendar: StreakSnapshot['calendar'] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = addDays(referenceDate, -offset);
    const key = toDateKey(day);
    const contributors = contributions.get(key);
    const maintained = contributors && contributors.size >= ALL_USER_IDS.length;

    calendar.push({
      date: key,
      status: maintained ? 'maintained' : 'missed',
      parity: maintained || undefined,
    });
  }

  return calendar;
}

function computeStreakSnapshot(tasks: Task[], referenceDate = new Date()): StreakSnapshot {
  const contributions = computeDailyContributions(tasks);
  const currentCount = computeCurrentStreak(contributions, referenceDate);
  const bestCount = Math.max(currentCount, computeBestStreak(contributions));
  const calendar = buildCalendar(contributions, referenceDate);
  const todayEntry = calendar[calendar.length - 1];

  return {
    currentCount,
    bestCount,
    parityBonus: todayEntry?.parity ?? false,
    calendar,
  };
}

function computeReliability(tasks: Task[], windowDays = 14, referenceDate = new Date()): number {
  if (windowDays <= 0) {
    return 0;
  }

  const contributions = computeDailyContributions(tasks);
  let maintainedDays = 0;

  for (let offset = 0; offset < windowDays; offset += 1) {
    const day = addDays(referenceDate, -offset);
    const key = toDateKey(day);
    const contributors = contributions.get(key);

    if (contributors && contributors.size >= ALL_USER_IDS.length) {
      maintainedDays += 1;
    }
  }

  return maintainedDays / windowDays;
}

function buildInitialState(): AppState {
  const referenceDate = new Date('2024-03-24T12:00:00Z');
  const streak = computeStreakSnapshot(defaultTasks, referenceDate);
  const reliability = computeReliability(defaultTasks, 14, referenceDate);

  return {
    users: {
      me: { ...defaultUsers.me },
      partner: { ...defaultUsers.partner },
    },
    activeUserId: 'me',
    tasks: defaultTasks,
    goals: defaultGoals,
    goalHistory: defaultGoalHistory,
    streak,
    duoStats: {
      sharedCode: 'DUO-5273',
      reliability14Day: reliability,
      lastUpdated: new Date().toISOString(),
      jointBadges: ['Semaine parfaite', 'Contribution équilibrée'],
    },
    suggestedEvents: defaultSuggestedEvents,
    nudges: defaultNudges,
  } satisfies AppState;
}

const initialState: AppState = buildInitialState();

function recomputeTicks(state: AppState, tasks: Task[]) {
  const updatedStreak = computeStreakSnapshot(tasks);
  const updatedReliability = computeReliability(tasks);

  return {
    ...state,
    tasks,
    streak: updatedStreak,
    duoStats: {
      ...state.duoStats,
      reliability14Day: updatedReliability,
      lastUpdated: new Date().toISOString(),
    },
  } satisfies AppState;
}

export function DuoProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AppState>(initialState);

  const personalTasks = useMemo(
    () => state.tasks.filter((task) => task.category === 'personal'),
    [state.tasks],
  );

  const duoTasks = useMemo(
    () => state.tasks.filter((task) => task.category === 'duo'),
    [state.tasks],
  );

  const toggleTaskCompletion = useCallback(
    (taskId: string, completedBy?: UserId) => {
      setState((prev) => {
        const userId = completedBy ?? prev.activeUserId;
        const updatedTasks = prev.tasks.map((task) => {
          if (task.id !== taskId) {
            return task;
          }

          const isCompletedByUser = task.completedBy?.userId === userId;

          if (isCompletedByUser) {
            const updatedTask: Task = {
              ...task,
              completedBy: undefined,
            };
            return updatedTask;
          }

          const updatedTask: Task = {
            ...task,
            completedBy: {
              userId,
              completedAt: new Date().toISOString(),
            },
          };

          return updatedTask;
        });

        return recomputeTicks(prev, updatedTasks);
      });
    },
    [],
  );

  const toggleGoalDuo = useCallback((goalId: string, isDuo: boolean) => {
    setState((prev) => {
      const updatedGoals = prev.goals.map((goal) =>
        goal.id === goalId ? ({ ...goal, isDuoGoal: isDuo } satisfies Goal) : goal,
      );

      return { ...prev, goals: updatedGoals };
    });
  }, []);

  const createTask = useCallback((input: CreateTaskInput) => {
    setState((prev) => {
      const newTask: Task = {
        id: `task-${Math.random().toString(36).slice(2, 8)}`,
        title: input.title.trim(),
        description: input.description?.trim() || undefined,
        category: input.category,
        assignment: input.category === 'personal' ? 'me' : input.assignment,
        goalId: input.goalId,
        contributesToStreak: input.contributesToStreak,
        scheduledFor: input.scheduledFor,
        createdAt: new Date().toISOString(),
      };

      const nextTasks = [...prev.tasks, newTask];
      return recomputeTicks(prev, nextTasks);
    });
  }, []);

  const rescheduleTask = useCallback((taskId: string, dateKey: string) => {
    setState((prev) => {
      const updatedTasks = prev.tasks.map((task) =>
        task.id === taskId ? { ...task, scheduledFor: dateKey } : task,
      );

      return recomputeTicks(prev, updatedTasks);
    });
  }, []);

  const acceptSuggestedEvent = useCallback((eventId: string) => {
    let acceptedEvent: SuggestedEvent | undefined;

    setState((prev) => {
      const event = prev.suggestedEvents.find((item) => item.id === eventId);
      if (!event) {
        return prev;
      }

      acceptedEvent = event;
      const newTask: Task = {
        id: `task-${Math.random().toString(36).slice(2, 8)}`,
        title: event.title,
        description: event.description,
        category: 'duo',
        assignment: 'both',
        goalId: event.goalId,
        contributesToStreak: true,
        scheduledFor: toDateKey(new Date()),
        createdAt: new Date().toISOString(),
      };

      return recomputeTicks(
        {
          ...prev,
          suggestedEvents: prev.suggestedEvents.filter((item) => item.id !== eventId),
        },
        [...prev.tasks, newTask],
      );
    });

    return acceptedEvent;
  }, []);

  const closeDay = useCallback(() => {
    const personalCompleted = personalTasks.filter((task) => Boolean(task.completedBy)).length;
    const personalRate = personalTasks.length ? personalCompleted / personalTasks.length : 0;

    const duoCompleted = duoTasks.filter((task) => Boolean(task.completedBy)).length;
    const duoRate = duoTasks.length ? duoCompleted / duoTasks.length : 0;

    const contributions = computeDailyContributions(state.tasks);
    const todayKey = toDateKey(new Date());
    const todaysContributors = contributions.get(todayKey);
    const streakMaintained = Boolean(todaysContributors && todaysContributors.size >= ALL_USER_IDS.length);
    const parityAchieved = streakMaintained;

    return {
      personalCompletionRate: personalRate,
      duoCompletionRate: duoRate,
      streakMaintained,
      parityAchieved,
    };
  }, [personalTasks, duoTasks, state.tasks]);

  const value = useMemo<DuoContextValue>(
    () => ({
      ...state,
      personalTasks,
      duoTasks,
      toggleTaskCompletion,
      toggleGoalDuo,
      createTask,
      rescheduleTask,
      acceptSuggestedEvent,
      closeDay,
    }),
    [state, personalTasks, duoTasks, toggleTaskCompletion, toggleGoalDuo, createTask, rescheduleTask, acceptSuggestedEvent, closeDay],
  );

  return <DuoContext.Provider value={value}>{children}</DuoContext.Provider>;
}

export function useDuo() {
  const context = useContext(DuoContext);
  if (!context) {
    throw new Error('useDuo must be used within a DuoProvider');
  }

  return context;
}
