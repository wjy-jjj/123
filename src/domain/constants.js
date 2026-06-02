/**
 * 常量定义 - 枚举类型
 */

export const Priority = {
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
};

export const TaskStatus = {
  NOT_STARTED: 'NOT_STARTED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
};

export const ReminderPolicy = {
  ONE_DAY_BEFORE: 'ONE_DAY_BEFORE',
  HIGH_PRIORITY_IMMEDIATE: 'HIGH_PRIORITY_IMMEDIATE',
  DAILY_SUMMARY: 'DAILY_SUMMARY',
};

// 优先级权重映射
export const PriorityWeight = {
  [Priority.HIGH]: 3,
  [Priority.MEDIUM]: 2,
  [Priority.LOW]: 1,
};

// 允许的状态转换
export const ValidStateTransitions = {
  [TaskStatus.NOT_STARTED]: [TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED],
  [TaskStatus.IN_PROGRESS]: [TaskStatus.COMPLETED],
  [TaskStatus.COMPLETED]: [], // 已完成不能再转换
};