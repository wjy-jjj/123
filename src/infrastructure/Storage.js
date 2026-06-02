/**
 * Storage - 内存存储实现
 * 用于持久化用户和任务数据
 */

export class Storage {
  #tasks;
  #users;

  constructor() {
    this.#tasks = new Map();
    this.#users = new Map();
  }

  // 任务操作
  saveTask(task) {
    this.#tasks.set(task.taskId, task);
  }

  getTask(taskId) {
    return this.#tasks.get(taskId);
  }

  getAllTasks() {
    return Array.from(this.#tasks.values());
  }

  getTasksByUserId(userId) {
    return Array.from(this.#tasks.values()).filter(task => task.userId === userId);
  }

  deleteTask(taskId) {
    this.#tasks.delete(taskId);
  }

  // 用户操作
  saveUser(user) {
    this.#users.set(user.userId, user);
  }

  getUser(userId) {
    return this.#users.get(userId);
  }

  getAllUsers() {
    return Array.from(this.#users.values());
  }

  // 清空所有数据
  clear() {
    this.#tasks.clear();
    this.#users.clear();
  }

  // 获取数据统计
  getStats() {
    return {
      totalTasks: this.#tasks.size,
      totalUsers: this.#users.size,
    };
  }
}

// 单例模式
export const storage = new Storage();