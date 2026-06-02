/**
 * TaskStatistics - 任务统计数据
 * 值对象，表示用户的任务统计信息
 */

export class TaskStatistics {
  #total;
  #completed;
  #inProgress;
  #notStarted;
  #overdue;
  #completionRate;

  constructor({ total, completed, inProgress, notStarted, overdue, completionRate }) {
    this.#total = total;
    this.#completed = completed;
    this.#inProgress = inProgress;
    this.#notStarted = notStarted;
    this.#overdue = overdue;
    this.#completionRate = completionRate;

    this.#validateInvariants();
  }

  // 不变量验证
  #validateInvariants() {
    // 各状态任务数之和不能超过总数
    const statusSum = this.#completed + this.#inProgress + this.#notStarted;
    if (statusSum > this.#total) {
      throw new Error('Sum of task statuses cannot exceed total');
    }

    // 完成率必须在 0-100 之间
    if (this.#completionRate < 0 || this.#completionRate > 100) {
      throw new Error('Completion rate must be between 0 and 100');
    }

    // 逾期任务数不能超过未完成任务数
    const notCompleted = this.#inProgress + this.#notStarted;
    if (this.#overdue > notCompleted) {
      throw new Error('Overdue tasks cannot exceed uncompleted tasks');
    }
  }

  // 获取未完成任务数
  get uncompleted() {
    return this.#inProgress + this.#notStarted;
  }

  // 获取完成进度百分比字符串
  get progressPercentage() {
    return `${this.#completionRate.toFixed(1)}%`;
  }

  // 判断是否有逾期任务
  hasOverdueTasks() {
    return this.#overdue > 0;
  }

  // 判断是否所有任务都已完成
  isAllCompleted() {
    return this.#total > 0 && this.#completed === this.#total;
  }

  // Getters
  get total() { return this.#total; }
  get completed() { return this.#completed; }
  get inProgress() { return this.#inProgress; }
  get notStarted() { return this.#notStarted; }
  get overdue() { return this.#overdue; }
  get completionRate() { return this.#completionRate; }

  // 转换为对象（用于序列化）
  toJSON() {
    return {
      total: this.#total,
      completed: this.#completed,
      inProgress: this.#inProgress,
      notStarted: this.#notStarted,
      overdue: this.#overdue,
      completionRate: this.#completionRate,
    };
  }

  // 创建空的统计数据
  static empty() {
    return new TaskStatistics({
      total: 0,
      completed: 0,
      inProgress: 0,
      notStarted: 0,
      overdue: 0,
      completionRate: 0,
    });
  }
}