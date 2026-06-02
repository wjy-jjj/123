/**
 * StatisticsService - 统计服务
 * 计算用户的学习统计数据
 */

import { TaskStatus } from '../domain/constants.js';
import { storage } from '../infrastructure/Storage.js';

export class StatisticsService {
  /**
   * 获取用户统计信息
   */
  getUserStatistics(userId) {
    const tasks = storage.getTasksByUserId(userId);

    const total = tasks.length;
    const completed = tasks.filter(task => task.status === TaskStatus.COMPLETED).length;
    const notStarted = tasks.filter(task => task.status === TaskStatus.NOT_STARTED).length;
    const inProgress = tasks.filter(task => task.status === TaskStatus.IN_PROGRESS).length;

    const completionRate = total > 0 ? (completed / total) * 100 : 0;

    return {
      totalTasks: total,
      completedTasks: completed,
      notStartedTasks: notStarted,
      inProgressTasks: inProgress,
      completionRate: completionRate.toFixed(2) + '%',
    };
  }

  /**
   * 获取全局统计信息
   */
  getGlobalStatistics() {
    const stats = storage.getStats();
    return stats;
  }
}

export const statisticsService = new StatisticsService();