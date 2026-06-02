/**
 * CLI - 命令行接口
 * 提供用户交互入口
 */

import { taskService } from '../application/TaskService.js';
import { statisticsService } from '../application/StatisticsService.js';
import { Priority, TaskStatus } from '../domain/constants.js';
import { User } from '../domain/User.js';
import { storage } from '../infrastructure/Storage.js';

class CLI {
  constructor() {
    this.currentUser = null;
  }

  /**
   * 启动 CLI
   */
  start() {
    console.log('🎓 Welcome to StudyFlow - Learning Task Management System');
    console.log('');

    this.#login();
    this.#showMenu();
  }

  /**
   * 用户登录（简化版，直接创建用户）
   */
  #login() {
    const userId = 'user-' + Date.now();
    const user = new User({ userId, name: 'Student' });
    storage.saveUser(user);
    this.currentUser = user;
    console.log(`👤 Logged in as: ${user.name} (${user.userId})`);
    console.log('');
  }

  /**
   * 显示主菜单
   */
  #showMenu() {
    const options = [
      'Create a new task',
      'Update task status',
      'List tasks by priority',
      'List due tasks',
      'View my statistics',
      'Delete a task',
      'Exit',
    ];

    while (true) {
      console.log('\n--- Main Menu ---');
      options.forEach((option, index) => {
        console.log(`${index + 1}. ${option}`);
      });

      const choice = this.#prompt('\nEnter your choice (1-7): ');
      const choiceNum = parseInt(choice);

      if (isNaN(choiceNum) || choiceNum < 1 || choiceNum > 7) {
        console.log('Invalid choice. Please try again.');
        continue;
      }

      if (choiceNum === 7) {
        console.log('Goodbye! 👋');
        break;
      }

      this.#handleChoice(choiceNum);
    }
  }

  /**
   * 处理用户选择
   */
  #handleChoice(choice) {
    switch (choice) {
      case 1:
        this.#createTask();
        break;
      case 2:
        this.#updateTaskStatus();
        break;
      case 3:
        this.#listTasksByPriority();
        break;
      case 4:
        this.#listDueTasks();
        break;
      case 5:
        this.#viewStatistics();
        break;
      case 6:
        this.#deleteTask();
        break;
    }
  }

  /**
   * 创建任务
   */
  #createTask() {
    console.log('\n--- Create New Task ---');

    const title = this.#prompt('Task title: ');
    const description = this.#prompt('Task description (optional): ');
    const priorityChoice = this.#prompt('Priority (1=High, 2=Medium, 3=Low): ');
    const dueDateInput = this.#prompt('Due date (YYYY-MM-DD, optional): ');

    const priorityMap = {
      '1': Priority.HIGH,
      '2': Priority.MEDIUM,
      '3': Priority.LOW,
    };

    const priority = priorityMap[priorityChoice] || Priority.MEDIUM;
    const dueDate = dueDateInput ? new Date(dueDateInput) : null;

    try {
      const taskId = 'task-' + Date.now();
      const task = taskService.createTask({
        taskId,
        userId: this.currentUser.userId,
        title,
        description,
        priority,
        dueDate,
      });

      console.log(`\n✅ Task created successfully!`);
      console.log(`   ID: ${task.taskId}`);
      console.log(`   Title: ${task.title}`);
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
  }

  /**
   * 更新任务状态
   */
  #updateTaskStatus() {
    console.log('\n--- Update Task Status ---');

    const tasks = taskService.getUserTasks(this.currentUser.userId);
    if (tasks.length === 0) {
      console.log('No tasks found.');
      return;
    }

    tasks.forEach((task, index) => {
      console.log(`${index + 1}. [${task.status}] ${task.title} (${task.taskId})`);
    });

    const taskIndex = parseInt(this.#prompt('\nEnter task number: ')) - 1;
    if (taskIndex < 0 || taskIndex >= tasks.length) {
      console.log('Invalid task number.');
      return;
    }

    const task = tasks[taskIndex];
    const statusChoice = this.#prompt('New status (1=Not Started, 2=In Progress, 3=Completed): ');

    const statusMap = {
      '1': TaskStatus.NOT_STARTED,
      '2': TaskStatus.IN_PROGRESS,
      '3': TaskStatus.COMPLETED,
    };

    const newStatus = statusMap[statusChoice];
    if (!newStatus) {
      console.log('Invalid status choice.');
      return;
    }

    try {
      taskService.updateTaskStatus(task.taskId, newStatus);
      console.log(`\n✅ Task status updated to ${newStatus}`);
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
  }

  /**
   * 按优先级列出任务
   */
  #listTasksByPriority() {
    console.log('\n--- Tasks by Priority ---');

    const tasks = taskService.listTasksByPriority(this.currentUser.userId);
    if (tasks.length === 0) {
      console.log('No tasks found.');
      return;
    }

    tasks.forEach((task, index) => {
      console.log(`${index + 1}. [${task.priority}] [${task.status}] ${task.title}`);
      if (task.dueDate) {
        console.log(`   Due: ${task.dueDate.toISOString().split('T')[0]}`);
      }
    });
  }

  /**
   * 列出到期任务
   */
  #listDueTasks() {
    console.log('\n--- Due Tasks ---');

    const tasks = taskService.listDueTasks(new Date());
    if (tasks.length === 0) {
      console.log('No due tasks found.');
      return;
    }

    tasks.forEach((task, index) => {
      console.log(`${index + 1}. [${task.priority}] ${task.title}`);
      console.log(`   Due: ${task.dueDate.toISOString().split('T')[0]}`);
    });
  }

  /**
   * 查看统计
   */
  #viewStatistics() {
    console.log('\n--- My Statistics ---');

    const stats = statisticsService.getUserStatistics(this.currentUser.userId);

    console.log(`Total Tasks: ${stats.totalTasks}`);
    console.log(`Completed: ${stats.completedTasks}`);
    console.log(`In Progress: ${stats.inProgressTasks}`);
    console.log(`Not Started: ${stats.notStartedTasks}`);
    console.log(`Completion Rate: ${stats.completionRate}`);
  }

  /**
   * 删除任务
   */
  #deleteTask() {
    console.log('\n--- Delete Task ---');

    const tasks = taskService.getUserTasks(this.currentUser.userId);
    if (tasks.length === 0) {
      console.log('No tasks found.');
      return;
    }

    tasks.forEach((task, index) => {
      console.log(`${index + 1}. ${task.title} (${task.taskId})`);
    });

    const taskIndex = parseInt(this.#prompt('\nEnter task number to delete: ')) - 1;
    if (taskIndex < 0 || taskIndex >= tasks.length) {
      console.log('Invalid task number.');
      return;
    }

    const task = tasks[taskIndex];
    const confirm = this.#prompt(`Delete "${task.title}"? (yes/no): `);

    if (confirm.toLowerCase() === 'yes') {
      taskService.deleteTask(task.taskId);
      console.log(`\n✅ Task deleted.`);
    } else {
      console.log('Deletion cancelled.');
    }
  }

  /**
   * 简单的提示输入（简化版）
   */
  #prompt(message) {
    // 在实际应用中，可以使用 readline 模块
    // 这里为了简化，返回固定值或从参数中读取
    console.log(message);
    // TODO: 实现真正的交互式输入
    return '2'; // 默认返回 "2" 用于演示
  }
}

// 创建并启动 CLI 实例
const cli = new CLI();
cli.start();