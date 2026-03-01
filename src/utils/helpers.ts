import { Task } from '../types/task';

// 生成唯一ID
export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

// 格式化日期为 YYYY-MM-DD
export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// 格式化时间为 HH:MM
export const formatTime = (date: Date): string => {
  return date.toTimeString().split(' ')[0].substring(0, 5);
};

// 获取本周的日期范围
export const getWeekDates = (startDate: Date = new Date(), weekStart: 'monday' | 'sunday' = 'monday'): Date[] => {
  const dates: Date[] = [];
  const start = new Date(startDate);
  const day = start.getDay();
  const diff = weekStart === 'monday' 
    ? day === 0 ? -6 : 1 - day 
    : -day;
  start.setDate(start.getDate() + diff);
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date);
  }
  return dates;
};

// 本地存储操作
export const saveTasks = (tasks: Task[]): void => {
  localStorage.setItem('tasks', JSON.stringify(tasks));
};

export const getTasks = (): Task[] => {
  const tasks = localStorage.getItem('tasks');
  return tasks ? JSON.parse(tasks) : [];
};

// 计算任务是否在指定日期范围内
export const isTaskInDateRange = (task: Task, date: Date): boolean => {
  const taskStart = new Date(task.startTime);
  const taskEnd = new Date(task.endTime);
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);
  const nextDay = new Date(targetDate);
  nextDay.setDate(targetDate.getDate() + 1);
  
  return (taskStart >= targetDate && taskStart < nextDay) || 
         (taskEnd > targetDate && taskEnd <= nextDay) ||
         (taskStart < targetDate && taskEnd >= nextDay);
};

// 获取任务在指定日期的显示信息
export const getTaskPosition = (task: Task, date: Date) => {
  const taskStart = new Date(task.startTime);
  const taskEnd = new Date(task.endTime);
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);
  
  let top = 0;
  let height = 0;
  
  if (taskStart.toDateString() === targetDate.toDateString()) {
    top = (taskStart.getHours() * 60 + taskStart.getMinutes()) / 60 * 60; // 每小时60px
  } else if (taskStart < targetDate) {
    top = 0;
  }
  
  if (taskEnd.toDateString() === targetDate.toDateString()) {
    height = (taskEnd.getHours() * 60 + taskEnd.getMinutes() - (taskStart.getHours() * 60 + taskStart.getMinutes())) / 60 * 60;
  } else if (taskEnd > targetDate) {
    height = (24 * 60 - (taskStart.getHours() * 60 + taskStart.getMinutes())) / 60 * 60;
  }
  
  return { top, height };
};