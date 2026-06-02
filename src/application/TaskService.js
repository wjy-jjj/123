/**
 * TaskService - 任务服务
 * 应用层服务，编排业务流程
 */

import { Task } from '../domain/Task.js';
import { TaskStatus, Priority } from '../domain/constants.js';
import { TaskStatistics } from '../domain/TaskStatistics.js';
import { storage as defaultStorage } from '../infrastructure/Storage.js';

export class TaskService {
  #storage;

  constructor(storage = defaultStorage) {
    this.#storage = storage;
  }
  /**
   * 创建任务
   */
  createTask({ taskId, userId, title, description, priority, dueDate, reminderPolicy }) {
    // 验证 taskId 唯一性
    if (this.#storage.getTask(taskId)) {
      throw new Error(`Task with ID '${taskId}' already exists`);
    }

    // 创建任务实体（Task 构造函数会处理基本验证）
    const task = new Task({
      taskId,
      userId,
      title,
      description,
      priority,
      dueDate,
      reminderPolicy,
    });

    this.#storage.saveTask(task);
    return task;
  }

  /**
   * 完成任务
   */
  completeTask(taskId) {
    const task = this.#storage.getTask(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    if (task.status === TaskStatus.COMPLETED) {
      throw new Error('Task is already completed');
    }

    task.updateStatus(TaskStatus.COMPLETED);
    this.#storage.saveTask(task);
    return task;
  }

  /**
   * 更新任务状态
   */
  updateTaskStatus(taskId, newStatus) {
    const task = this.#storage.getTask(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    task.updateStatus(newStatus);
    this.#storage.saveTask(task);
    return task;
  }

  /**
   * 按优先级排序查询任务
   */
  listTasksByPriority(userId) {
    const tasks = this.#storage.getTasksByUserId(userId);
    return tasks.sort((a, b) => b.getPriorityWeight() - a.getPriorityWeight());
  }

  /**
   * 查询到期任务
   */
  listDueTasks(date = new Date()) {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      date = new Date();
    }
    return this.#storage.getAllTasks().filter(task => 
      task.status !== TaskStatus.COMPLETED && task.isDue(date)
    );
  }

  /**
   * 获取用户所有任务
   */
  getUserTasks(userId) {
    return this.#storage.getTasksByUserId(userId);
  }

  /**
   * 删除任务
   */
  deleteTask(taskId) {
    const task = this.#storage.getTask(taskId);
    if (!task) {
      throw new Error('Task not found');
    }
    this.#storage.deleteTask(taskId);
  }

  /**
   * 按用户统计任务完成情况
   */
  getUserTaskStatistics(userId) {
    const tasks = this.#storage.getTasksByUserId(userId);

    const total = tasks.length;
    const completed = tasks.filter(t => t.status === TaskStatus.COMPLETED).length;
    const inProgress = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length;
    const notStarted = tasks.filter(t => t.status === TaskStatus.NOT_STARTED).length;
    const overdue = tasks.filter(t => t.status !== TaskStatus.COMPLETED && t.isDue(new Date())).length;
    const completionRate = total > 0 ? ((completed / total) * 100).toFixed(2) : '0.00';

    return new TaskStatistics({
      total,
      completed,
      inProgress,
      notStarted,
      overdue,
      completionRate: parseFloat(completionRate),
    });
  }
}

export const taskService = new TaskService(defaultStorage);