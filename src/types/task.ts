// src/types/task.ts
export enum TaskCategory {
  WORK = 'work',
  LIFE = 'life',
  STUDY = 'study',
  OTHER = 'other'
}

export enum TaskPriority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed'
}

export interface Task {
  id: string;
  title: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  category: TaskCategory;
  priority: TaskPriority;
  description: string;
  isCompleted: boolean;
  status: TaskStatus;
  reminderTime?: string; // ISO string
  repeat?: string; // 重复规则
}

export interface CategoryColor {
  [TaskCategory.WORK]: string;
  [TaskCategory.LIFE]: string;
  [TaskCategory.STUDY]: string;
  [TaskCategory.OTHER]: string;
}