/**
 * Task 实体 - 学习任务
 * 聚合根，管理任务的生命周期和业务规则
 */

import { Priority, TaskStatus, PriorityWeight, ValidStateTransitions } from './constants.js';

// 验证 priority 是否为有效枚举值
function isValidPriority(value) {
  return Object.values(Priority).includes(value);
}

export class Task {
  #taskId;
  #userId;
  #title;
  #description;
  #priority;
  #status;
  #dueDate;
  #createdAt;
  #completedAt;
  #reminderPolicy;

  constructor({ taskId, userId, title, description, priority, dueDate, reminderPolicy }) {
    // 基本验证
    if (!taskId || typeof taskId !== 'string' || taskId.trim() === '') {
      throw new Error('Task ID is required');
    }
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      throw new Error('User ID is required');
    }
    if (!title || typeof title !== 'string' || title.trim() === '') {
      throw new Error('Title is required');
    }
    if (title.length > 100) {
      throw new Error('Title must be ≤ 100 characters');
    }
    if (!isValidPriority(priority)) {
      throw new Error('Invalid priority value');
    }

    this.#taskId = taskId;
    this.#userId = userId;
    this.#title = title.trim();
    this.#description = description ?? '';
    this.#priority = priority;
    this.#status = TaskStatus.NOT_STARTED;
    this.#dueDate = dueDate ?? null;
    this.#createdAt = new Date();
    this.#completedAt = null;
    this.#reminderPolicy = reminderPolicy;

    this.#validateInvariants();
  }

  // 不变量验证
  #validateInvariants() {
    // 不变量: 高优先级任务必须有截止日期
    if (this.#priority === Priority.HIGH && !this.#dueDate) {
      throw new Error('High priority tasks must have a due date');
    }
  }

  // 验证状态转换
  #validateStateTransition(newStatus) {
    const allowedTransitions = ValidStateTransitions[this.#status];
    if (!allowedTransitions.includes(newStatus)) {
      throw new Error(`Cannot transition from ${this.#status} to ${newStatus}`);
    }
  }

  // 更新状态
  updateStatus(newStatus) {
    this.#validateStateTransition(newStatus);
    this.#status = newStatus;

    if (newStatus === TaskStatus.COMPLETED) {
      this.#completedAt = new Date();
    }
  }

  // 获取优先级权重
  getPriorityWeight() {
    return PriorityWeight[this.#priority];
  }

  // 检查是否到期
  isDue(date = new Date()) {
    // 如果传入的不是有效的 Date 对象，使用当前时间
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      date = new Date();
    }
    return this.#dueDate && this.#dueDate <= date;
  }

  // Getters
  get taskId() { return this.#taskId; }
  get userId() { return this.#userId; }
  get title() { return this.#title; }
  get description() { return this.#description; }
  get priority() { return this.#priority; }
  get status() { return this.#status; }
  get dueDate() { return this.#dueDate; }
  get createdAt() { return this.#createdAt; }
  get completedAt() { return this.#completedAt; }
  get reminderPolicy() { return this.#reminderPolicy; }

  // 转换为对象（用于序列化）
  toJSON() {
    return {
      taskId: this.#taskId,
      userId: this.#userId,
      title: this.#title,
      description: this.#description,
      priority: this.#priority,
      status: this.#status,
      dueDate: this.#dueDate,
      createdAt: this.#createdAt,
      completedAt: this.#completedAt,
      reminderPolicy: this.#reminderPolicy,
    };
  }
}