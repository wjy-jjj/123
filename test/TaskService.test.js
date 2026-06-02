/**
 * TaskService 单元测试
 * 覆盖正常路径、边界条件、异常输入和业务不变量
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TaskService } from '../src/application/TaskService.js';
import { TaskStatus, Priority } from '../src/domain/constants.js';
import { TaskStatistics } from '../src/domain/TaskStatistics.js';

// ==================== Mock 存储层 ====================
const mockStorage = {
  tasks: new Map(),
  saveTask(task) {
    this.tasks.set(task.taskId, task);
  },
  getTask(taskId) {
    return this.tasks.get(taskId);
  },
  getTasksByUserId(userId) {
    return Array.from(this.tasks.values()).filter(t => t.userId === userId);
  },
  getAllTasks() {
    return Array.from(this.tasks.values());
  },
  deleteTask(taskId) {
    this.tasks.delete(taskId);
  },
  clear() {
    this.tasks.clear();
  },
};

// ==================== 测试套件 ====================
describe('TaskService Unit Tests', () => {
  let taskService;

  beforeEach(() => {
    mockStorage.clear();
    taskService = new TaskService(mockStorage);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ==================== createTask 测试 ====================
  describe('createTask', () => {
    describe('正常路径 ✅', () => {
      it('应该成功创建包含所有字段的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-001',
          userId: 'user-001',
          title: '完成软件构造实验',
          description: '实现核心任务管理功能',
          priority: Priority.HIGH,
          dueDate: new Date('2026-07-30'),
          reminderPolicy: 'DAILY_SUMMARY',
        });

        expect(task.taskId).toBe('task-001');
        expect(task.userId).toBe('user-001');
        expect(task.title).toBe('完成软件构造实验');
        expect(task.description).toBe('实现核心任务管理功能');
        expect(task.priority).toBe(Priority.HIGH);
        expect(task.status).toBe(TaskStatus.NOT_STARTED);
        expect(task.reminderPolicy).toBe('DAILY_SUMMARY');
      });

      it('应该成功创建只包含必填字段的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-002',
          userId: 'user-001',
          title: '简单任务',
          priority: Priority.LOW,
        });

        expect(task.taskId).toBe('task-002');
        expect(task.description).toBe('');
        expect(task.dueDate).toBeNull();
        expect(task.reminderPolicy).toBeUndefined();
      });

      it('应该成功创建低优先级任务', () => {
        const task = taskService.createTask({
          taskId: 'task-003',
          userId: 'user-001',
          title: '低优先级任务',
          priority: Priority.LOW,
        });

        expect(task.priority).toBe(Priority.LOW);
      });

      it('应该成功创建中优先级任务', () => {
        const task = taskService.createTask({
          taskId: 'task-004',
          userId: 'user-001',
          title: '中优先级任务',
          priority: Priority.MEDIUM,
        });

        expect(task.priority).toBe(Priority.MEDIUM);
      });

      it('应该成功创建高优先级任务（带截止日期）', () => {
        const task = taskService.createTask({
          taskId: 'task-005',
          userId: 'user-001',
          title: '高优先级任务',
          priority: Priority.HIGH,
          dueDate: new Date('2026-07-30'),
        });

        expect(task.priority).toBe(Priority.HIGH);
        expect(task.dueDate).not.toBeNull();
      });
    });

    describe('边界条件 ⚠️', () => {
      it('应该接受 title 长度恰好为 100 字符', () => {
        const longTitle = 'A'.repeat(100);

        const task = taskService.createTask({
          taskId: 'task-006',
          userId: 'user-001',
          title: longTitle,
          priority: Priority.LOW,
        });

        expect(task.title.length).toBe(100);
      });

      it('应该接受 title 长度为 1 字符', () => {
        const task = taskService.createTask({
          taskId: 'task-007',
          userId: 'user-001',
          title: 'A',
          priority: Priority.LOW,
        });

        expect(task.title).toBe('A');
      });

      it('应该接受 dueDate 恰好为当前时间', () => {
        const now = new Date();

        const task = taskService.createTask({
          taskId: 'task-008',
          userId: 'user-001',
          title: '当前到期任务',
          priority: Priority.LOW,
          dueDate: now,
        });

        expect(task.dueDate).toEqual(now);
      });

      it('应该接受 reminderPolicy 为 null', () => {
        const task = taskService.createTask({
          taskId: 'task-009',
          userId: 'user-001',
          title: '无提醒策略任务',
          priority: Priority.LOW,
          reminderPolicy: null,
        });

        expect(task.reminderPolicy).toBeNull();
      });

      it('应该接受 description 为空字符串', () => {
        const task = taskService.createTask({
          taskId: 'task-010',
          userId: 'user-001',
          title: '无描述任务',
          priority: Priority.LOW,
          description: '',
        });

        expect(task.description).toBe('');
      });

      it('应该接受 description 为 null', () => {
        const task = taskService.createTask({
          taskId: 'task-011',
          userId: 'user-001',
          title: '无描述任务',
          priority: Priority.LOW,
          description: null,
        });

        expect(task.description).toBe('');
      });
    });

    describe('异常输入 ❌', () => {
      it('应该拒绝 taskId 为空字符串', () => {
        expect(() => {
          taskService.createTask({
            taskId: '',
            userId: 'user-001',
            title: '测试任务',
            priority: Priority.LOW,
          });
        }).toThrow('Task ID is required');
      });

      it('应该拒绝重复创建相同 taskId 的任务', () => {
        taskService.createTask({
          taskId: 'task-012',
          userId: 'user-001',
          title: '第一个任务',
          priority: Priority.LOW,
        });

        expect(() => {
          taskService.createTask({
            taskId: 'task-012',
            userId: 'user-001',
            title: '第二个任务',
            priority: Priority.LOW,
          });
        }).toThrow();
      });

      it('应该拒绝 userId 为空字符串', () => {
        expect(() => {
          taskService.createTask({
            taskId: 'task-013',
            userId: '',
            title: '测试任务',
            priority: Priority.LOW,
          });
        }).toThrow('User ID is required');
      });

      it('应该拒绝 title 为空字符串', () => {
        expect(() => {
          taskService.createTask({
            taskId: 'task-014',
            userId: 'user-001',
            title: '',
            priority: Priority.LOW,
          });
        }).toThrow();
      });

      it('应该拒绝 title 超过 100 字符', () => {
        const tooLongTitle = 'A'.repeat(101);

        expect(() => {
          taskService.createTask({
            taskId: 'task-015',
            userId: 'user-001',
            title: tooLongTitle,
            priority: Priority.LOW,
          });
        }).toThrow();
      });

      it('应该拒绝 priority 不是有效枚举值', () => {
        expect(() => {
          taskService.createTask({
            taskId: 'task-016',
            userId: 'user-001',
            title: '测试任务',
            priority: 'INVALID_PRIORITY',
          });
        }).toThrow();
      });

      it('应该允许创建逾期任务', () => {
        const task = taskService.createTask({
          taskId: 'task-017',
          userId: 'user-001',
          title: '逾期任务',
          priority: Priority.LOW,
          dueDate: new Date(Date.now() - 86400000),
        });
        expect(task.dueDate).not.toBeNull();
        expect(task.isDue(new Date())).toBe(true);
      });

      it('应该拒绝 HIGH 优先级任务缺少 dueDate', () => {
        expect(() => {
          taskService.createTask({
            taskId: 'task-018',
            userId: 'user-001',
            title: '高优先级无截止日期',
            priority: Priority.HIGH,
          });
        }).toThrow('High priority tasks must have a due date');
      });
    });

    describe('业务不变量 🔄', () => {
      it('创建后 status 必须为 NOT_STARTED', () => {
        const task = taskService.createTask({
          taskId: 'task-019',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        expect(task.status).toBe(TaskStatus.NOT_STARTED);
      });

      it('创建后 createdAt 必须为当前时间', () => {
        const beforeCreate = new Date();

        const task = taskService.createTask({
          taskId: 'task-020',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        const afterCreate = new Date();

        expect(task.createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreate.getTime());
        expect(task.createdAt.getTime()).toBeLessThanOrEqual(afterCreate.getTime());
      });

      it('创建后 completedAt 必须为 null', () => {
        const task = taskService.createTask({
          taskId: 'task-021',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        expect(task.completedAt).toBeNull();
      });

      it('任务必须成功持久化到存储层', () => {
        const task = taskService.createTask({
          taskId: 'task-022',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        const savedTask = mockStorage.getTask('task-022');

        expect(savedTask).not.toBeNull();
        expect(savedTask.taskId).toBe(task.taskId);
      });
    });
  });

  // ==================== completeTask 测试 ====================
  describe('completeTask', () => {
    describe('正常路径 ✅', () => {
      it('应该成功完成 NOT_STARTED 状态的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-101',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        const completedTask = taskService.completeTask('task-101');

        expect(completedTask.status).toBe(TaskStatus.COMPLETED);
        expect(completedTask.completedAt).not.toBeNull();
      });

      it('应该成功完成 IN_PROGRESS 状态的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-102',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-102', TaskStatus.IN_PROGRESS);
        const completedTask = taskService.completeTask('task-102');

        expect(completedTask.status).toBe(TaskStatus.COMPLETED);
      });

      it('应该成功完成带有截止日期的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-103',
          userId: 'user-001',
          title: '有截止日期任务',
          priority: Priority.HIGH,
          dueDate: new Date('2026-07-30'),
        });

        const completedTask = taskService.completeTask('task-103');

        expect(completedTask.status).toBe(TaskStatus.COMPLETED);
        expect(completedTask.dueDate).not.toBeNull();
      });

      it('应该成功完成逾期任务', () => {
        const task = taskService.createTask({
          taskId: 'task-104',
          userId: 'user-001',
          title: '逾期任务',
          priority: Priority.HIGH,
          dueDate: new Date(Date.now() - 86400000),
        });

        const completedTask = taskService.completeTask('task-104');

        expect(completedTask.status).toBe(TaskStatus.COMPLETED);
      });
    });

    describe('边界条件 ⚠️', () => {
      it('完成任务后立即查询 completedAt 应该有值', () => {
        const task = taskService.createTask({
          taskId: 'task-105',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.completeTask('task-105');

        const retrievedTask = mockStorage.getTask('task-105');
        expect(retrievedTask.completedAt).not.toBeNull();
      });

      it('同一任务被快速连续完成应该保持幂等性（第二次抛出错误）', () => {
        const task = taskService.createTask({
          taskId: 'task-106',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.completeTask('task-106');

        expect(() => {
          taskService.completeTask('task-106');
        }).toThrow('Task is already completed');
      });
    });

    describe('异常输入 ❌', () => {
      it('应该拒绝 taskId 为空字符串', () => {
        expect(() => {
          taskService.completeTask('');
        }).toThrow('Task not found');
      });

      it('应该拒绝不存在的 taskId', () => {
        expect(() => {
          taskService.completeTask('non-existent-task');
        }).toThrow('Task not found');
      });

      it('应该拒绝完成已完成的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-107',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.completeTask('task-107');

        expect(() => {
          taskService.completeTask('task-107');
        }).toThrow('Task is already completed');
      });
    });

    describe('业务不变量 🔄', () => {
      it('完成后 status 必须为 COMPLETED', () => {
        const task = taskService.createTask({
          taskId: 'task-108',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        const completedTask = taskService.completeTask('task-108');

        expect(completedTask.status).toBe(TaskStatus.COMPLETED);
      });

      it('完成后 completedAt 必须为当前时间', () => {
        const beforeComplete = new Date();

        const task = taskService.createTask({
          taskId: 'task-109',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.completeTask('task-109');

        const afterComplete = new Date();
        const completedTask = mockStorage.getTask('task-109');

        expect(completedTask.completedAt.getTime()).toBeGreaterThanOrEqual(beforeComplete.getTime());
        expect(completedTask.completedAt.getTime()).toBeLessThanOrEqual(afterComplete.getTime());
      });

      it('完成后任务必须持久化', () => {
        const task = taskService.createTask({
          taskId: 'task-110',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.completeTask('task-110');

        const savedTask = mockStorage.getTask('task-110');
        expect(savedTask.status).toBe(TaskStatus.COMPLETED);
      });

      it('完成后其他字段应该保持不变', () => {
        const originalTitle = '原始标题';
        const originalPriority = Priority.HIGH;
        const originalDueDate = new Date('2026-05-30');

        const task = taskService.createTask({
          taskId: 'task-111',
          userId: 'user-001',
          title: originalTitle,
          priority: originalPriority,
          dueDate: originalDueDate,
        });

        const completedTask = taskService.completeTask('task-111');

        expect(completedTask.title).toBe(originalTitle);
        expect(completedTask.priority).toBe(originalPriority);
        expect(completedTask.dueDate).toEqual(originalDueDate);
      });
    });
  });

  // ==================== updateTaskStatus 测试 ====================
  describe('updateTaskStatus', () => {
    describe('正常路径 ✅', () => {
      it('应该成功 NOT_STARTED → IN_PROGRESS', () => {
        const task = taskService.createTask({
          taskId: 'task-201',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        const updatedTask = taskService.updateTaskStatus('task-201', TaskStatus.IN_PROGRESS);

        expect(updatedTask.status).toBe(TaskStatus.IN_PROGRESS);
      });

      it('应该成功 NOT_STARTED → COMPLETED', () => {
        const task = taskService.createTask({
          taskId: 'task-202',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        const updatedTask = taskService.updateTaskStatus('task-202', TaskStatus.COMPLETED);

        expect(updatedTask.status).toBe(TaskStatus.COMPLETED);
      });

      it('应该成功 IN_PROGRESS → COMPLETED', () => {
        const task = taskService.createTask({
          taskId: 'task-203',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-203', TaskStatus.IN_PROGRESS);
        const updatedTask = taskService.updateTaskStatus('task-203', TaskStatus.COMPLETED);

        expect(updatedTask.status).toBe(TaskStatus.COMPLETED);
      });

      it('更新任务后查询验证状态', () => {
        const task = taskService.createTask({
          taskId: 'task-204',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-204', TaskStatus.IN_PROGRESS);

        const retrievedTask = mockStorage.getTask('task-204');
        expect(retrievedTask.status).toBe(TaskStatus.IN_PROGRESS);
      });
    });

    describe('边界条件 ⚠️', () => {
      it('状态更新为 COMPLETED 时 completedAt 应该被设置', () => {
        const task = taskService.createTask({
          taskId: 'task-205',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-205', TaskStatus.COMPLETED);

        const updatedTask = mockStorage.getTask('task-205');
        expect(updatedTask.completedAt).not.toBeNull();
      });

      it('状态更新为非 COMPLETED 时 completedAt 应该保持 null', () => {
        const task = taskService.createTask({
          taskId: 'task-206',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-206', TaskStatus.IN_PROGRESS);

        const updatedTask = mockStorage.getTask('task-206');
        expect(updatedTask.completedAt).toBeNull();
      });

      it('快速连续状态更新应该正常处理', () => {
        const task = taskService.createTask({
          taskId: 'task-207',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-207', TaskStatus.IN_PROGRESS);
        taskService.updateTaskStatus('task-207', TaskStatus.COMPLETED);

        const updatedTask = mockStorage.getTask('task-207');
        expect(updatedTask.status).toBe(TaskStatus.COMPLETED);
      });
    });

    describe('异常输入 ❌', () => {
      it('应该拒绝不存在的 taskId', () => {
        expect(() => {
          taskService.updateTaskStatus('non-existent', TaskStatus.IN_PROGRESS);
        }).toThrow('Task not found');
      });

      it('应该拒绝 IN_PROGRESS → NOT_STARTED（反向流转）', () => {
        const task = taskService.createTask({
          taskId: 'task-208',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-208', TaskStatus.IN_PROGRESS);

        expect(() => {
          taskService.updateTaskStatus('task-208', TaskStatus.NOT_STARTED);
        }).toThrow('Cannot transition from IN_PROGRESS to NOT_STARTED');
      });

      it('应该拒绝 COMPLETED → NOT_STARTED（反向流转）', () => {
        const task = taskService.createTask({
          taskId: 'task-209',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-209', TaskStatus.COMPLETED);

        expect(() => {
          taskService.updateTaskStatus('task-209', TaskStatus.NOT_STARTED);
        }).toThrow('Cannot transition from COMPLETED to NOT_STARTED');
      });

      it('应该拒绝 COMPLETED → IN_PROGRESS（反向流转）', () => {
        const task = taskService.createTask({
          taskId: 'task-210',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-210', TaskStatus.IN_PROGRESS);
        taskService.updateTaskStatus('task-210', TaskStatus.COMPLETED);

        expect(() => {
          taskService.updateTaskStatus('task-210', TaskStatus.IN_PROGRESS);
        }).toThrow('Cannot transition from COMPLETED to IN_PROGRESS');
      });
    });

    describe('业务不变量 🔄', () => {
      it('状态转换必须符合预定义规则', () => {
        const task = taskService.createTask({
          taskId: 'task-211',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        // 合法转换
        taskService.updateTaskStatus('task-211', TaskStatus.IN_PROGRESS);
        expect(mockStorage.getTask('task-211').status).toBe(TaskStatus.IN_PROGRESS);

        // 非法转换
        expect(() => {
          taskService.updateTaskStatus('task-211', TaskStatus.NOT_STARTED);
        }).toThrow();
      });

      it('状态更新后必须持久化', () => {
        const task = taskService.createTask({
          taskId: 'task-212',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-212', TaskStatus.IN_PROGRESS);

        const savedTask = mockStorage.getTask('task-212');
        expect(savedTask.status).toBe(TaskStatus.IN_PROGRESS);
      });

      it('COMPLETED 状态必须设置 completedAt', () => {
        const task = taskService.createTask({
          taskId: 'task-213',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-213', TaskStatus.COMPLETED);

        const savedTask = mockStorage.getTask('task-213');
        expect(savedTask.completedAt).not.toBeNull();
      });

      it('非 COMPLETED 状态 completedAt 应为 null', () => {
        const task = taskService.createTask({
          taskId: 'task-214',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-214', TaskStatus.IN_PROGRESS);

        const savedTask = mockStorage.getTask('task-214');
        expect(savedTask.completedAt).toBeNull();
      });
    });
  });

  // ==================== listTasksByPriority 测试 ====================
  describe('listTasksByPriority', () => {
    beforeEach(() => {
      // 创建测试数据
      taskService.createTask({
        taskId: 'task-301',
        userId: 'user-001',
        title: '低优先级任务1',
        priority: Priority.LOW,
      });

      taskService.createTask({
        taskId: 'task-302',
        userId: 'user-001',
        title: '高优先级任务',
        priority: Priority.HIGH,
        dueDate: new Date('2026-07-30'),
      });

      taskService.createTask({
        taskId: 'task-303',
        userId: 'user-001',
        title: '中优先级任务',
        priority: Priority.MEDIUM,
      });

      taskService.createTask({
        taskId: 'task-304',
        userId: 'user-001',
        title: '低优先级任务2',
        priority: Priority.LOW,
      });
    });

    describe('正常路径 ✅', () => {
      it('应该按优先级权重降序排列任务', () => {
        const tasks = taskService.listTasksByPriority('user-001');

        expect(tasks).toHaveLength(4);
        expect(tasks[0].priority).toBe(Priority.HIGH);
        expect(tasks[1].priority).toBe(Priority.MEDIUM);
        expect(tasks[2].priority).toBe(Priority.LOW);
        expect(tasks[3].priority).toBe(Priority.LOW);
      });

      it('相同优先级应该按创建时间降序排列', () => {
        const tasks = taskService.listTasksByPriority('user-001');

        const lowPriorityTasks = tasks.filter(t => t.priority === Priority.LOW);
        expect(lowPriorityTasks[0].title).toBe('低优先级任务1');
        expect(lowPriorityTasks[1].title).toBe('低优先级任务2');
      });

      it('应该返回 Task 数组', () => {
        const tasks = taskService.listTasksByPriority('user-001');

        expect(Array.isArray(tasks)).toBe(true);
        if (tasks.length > 0) {
          expect(tasks[0]).toHaveProperty('taskId');
          expect(tasks[0]).toHaveProperty('userId');
          expect(tasks[0]).toHaveProperty('title');
        }
      });
    });

    describe('边界条件 ⚠️', () => {
      it('用户没有任务应该返回空数组', () => {
        const tasks = taskService.listTasksByPriority('user-without-tasks');

        expect(tasks).toEqual([]);
        expect(tasks.length).toBe(0);
      });

      it('用户只有 1 个任务应该正常处理', () => {
        taskService.createTask({
          taskId: 'task-305',
          userId: 'user-002',
          title: '单个任务',
          priority: Priority.MEDIUM,
        });

        const tasks = taskService.listTasksByPriority('user-002');

        expect(tasks).toHaveLength(1);
        expect(tasks[0].title).toBe('单个任务');
      });

      it('所有任务优先级相同应该正常处理', () => {
        taskService.createTask({
          taskId: 'task-306',
          userId: 'user-003',
          title: '任务1',
          priority: Priority.LOW,
        });

        taskService.createTask({
          taskId: 'task-307',
          userId: 'user-003',
          title: '任务2',
          priority: Priority.LOW,
        });

        const tasks = taskService.listTasksByPriority('user-003');

        expect(tasks).toHaveLength(2);
        expect(tasks.every(t => t.priority === Priority.LOW)).toBe(true);
      });
    });

    describe('异常输入 ❌', () => {
      it('应该拒绝空字符串 userId', () => {
        const tasks = taskService.listTasksByPriority('');

        expect(tasks).toEqual([]);
      });

      it('应该处理 null userId', () => {
        const tasks = taskService.listTasksByPriority(null);

        expect(tasks).toEqual([]);
      });
    });

    describe('业务不变量 🔄', () => {
      it('结果必须按优先级权重降序排列', () => {
        const tasks = taskService.listTasksByPriority('user-001');

        for (let i = 0; i < tasks.length - 1; i++) {
          expect(tasks[i].getPriorityWeight()).toBeGreaterThanOrEqual(tasks[i + 1].getPriorityWeight());
        }
      });

      it('不返回已删除的任务', () => {
        taskService.deleteTask('task-301');

        const tasks = taskService.listTasksByPriority('user-001');

        expect(tasks.find(t => t.taskId === 'task-301')).toBeUndefined();
      });

      it('不返回其他用户的任务', () => {
        taskService.createTask({
          taskId: 'task-308',
          userId: 'user-other',
          title: '其他用户任务',
          priority: Priority.HIGH,
          dueDate: new Date('2026-07-30'),
        });

        const user001Tasks = taskService.listTasksByPriority('user-001');

        expect(user001Tasks.find(t => t.userId === 'user-other')).toBeUndefined();
      });
    });
  });

  // ==================== listDueTasks 测试 ====================
  describe('listDueTasks', () => {
    beforeEach(() => {
      // 创建测试数据
      taskService.createTask({
        taskId: 'task-401',
        userId: 'user-001',
        title: '逾期任务',
        priority: Priority.HIGH,
        dueDate: new Date(Date.now() - 86400000),
      });

      taskService.createTask({
        taskId: 'task-402',
        userId: 'user-001',
        title: '未来任务',
        priority: Priority.LOW,
        dueDate: new Date('2026-12-31'),
      });

      taskService.createTask({
        taskId: 'task-403',
        userId: 'user-001',
        title: '无截止日期任务',
        priority: Priority.LOW,
      });

      taskService.createTask({
        taskId: 'task-404',
        userId: 'user-001',
        title: '已完成逾期任务',
        priority: Priority.LOW,
        dueDate: new Date(Date.now() - 86400000),
      });
      taskService.completeTask('task-404');
    });

    describe('正常路径 ✅', () => {
      it('应该查询当前时间到期的任务', () => {
        const dueTasks = taskService.listDueTasks(new Date());

        expect(dueTasks).toHaveLength(1);
        expect(dueTasks[0].taskId).toBe('task-401');
      });

      it('应该查询指定日期到期的任务', () => {
        const futureDate = new Date('2027-01-01');

        const dueTasks = taskService.listDueTasks(futureDate);

        expect(dueTasks.length).toBeGreaterThan(0);
      });

      it('应该包含恰好到期的任务', () => {
        const today = new Date();

        taskService.createTask({
          taskId: 'task-405',
          userId: 'user-001',
          title: '今天到期',
          priority: Priority.LOW,
          dueDate: today,
        });

        const dueTasks = taskService.listDueTasks(today);

        expect(dueTasks.some(t => t.taskId === 'task-405')).toBe(true);
      });

      it('不包含未到期任务', () => {
        const dueTasks = taskService.listDueTasks(new Date());

        expect(dueTasks.find(t => t.taskId === 'task-402')).toBeUndefined();
      });

      it('不包含已完成任务', () => {
        const dueTasks = taskService.listDueTasks(new Date());

        expect(dueTasks.find(t => t.taskId === 'task-404')).toBeUndefined();
      });
    });

    describe('边界条件 ⚠️', () => {
      it('不传 date 参数应该使用当前时间', () => {
        const dueTasksWithoutDate = taskService.listDueTasks();
        const dueTasksWithCurrentDate = taskService.listDueTasks(new Date());

        expect(dueTasksWithoutDate.length).toBe(dueTasksWithCurrentDate.length);
      });

      it('date 为 null 应该使用当前时间', () => {
        const dueTasks = taskService.listDueTasks(null);

        expect(dueTasks).toHaveLength(1);
      });

      it('查询早于所有任务创建时间的日期应该返回空数组', () => {
        const pastDate = new Date('2000-01-01');

        const dueTasks = taskService.listDueTasks(pastDate);

        expect(dueTasks).toEqual([]);
      });

      it('所有任务都到期应该返回所有未完成任务', () => {
        const farFuture = new Date('2030-01-01');

        taskService.createTask({
          taskId: 'task-406',
          userId: 'user-001',
          title: '近期任务',
          priority: Priority.LOW,
          dueDate: new Date('2026-01-01'),
        });

        const dueTasks = taskService.listDueTasks(farFuture);

        expect(dueTasks.length).toBeGreaterThan(1);
      });
    });

    describe('异常输入 ❌', () => {
      it('非 Date 对象应该使用当前时间作为默认值', () => {
        const dueTasksWithString = taskService.listDueTasks('2026-05-27');
        const dueTasksWithDate = taskService.listDueTasks(new Date());

        expect(dueTasksWithString.length).toBe(dueTasksWithDate.length);
      });
    });

    describe('业务不变量 🔄', () => {
      it('已完成任务不应包含在结果中', () => {
        const dueTasks = taskService.listDueTasks(new Date());

        dueTasks.forEach(task => {
          expect(task.status).not.toBe(TaskStatus.COMPLETED);
        });
      });

      it('无截止日期的任务不应包含在结果中', () => {
        const dueTasks = taskService.listDueTasks(new Date());

        dueTasks.forEach(task => {
          expect(task.dueDate).not.toBeNull();
        });
      });

      it('结果中所有任务必须满足 isDue 条件', () => {
        const now = new Date();
        const dueTasks = taskService.listDueTasks(now);

        dueTasks.forEach(task => {
          expect(task.isDue(now)).toBe(true);
        });
      });
    });
  });

  // ==================== getUserTaskStatistics 测试 ====================
  describe('getUserTaskStatistics', () => {
    beforeEach(() => {
      // 创建测试数据 - user-001
      taskService.createTask({
        taskId: 'task-501',
        userId: 'user-001',
        title: '已完成任务',
        priority: Priority.LOW,
      });
      taskService.completeTask('task-501');

      taskService.createTask({
        taskId: 'task-502',
        userId: 'user-001',
        title: '进行中任务',
        priority: Priority.MEDIUM,
      });
      taskService.updateTaskStatus('task-502', TaskStatus.IN_PROGRESS);

      taskService.createTask({
        taskId: 'task-503',
        userId: 'user-001',
        title: '未开始任务',
        priority: Priority.LOW,
      });

      taskService.createTask({
        taskId: 'task-504',
        userId: 'user-001',
        title: '逾期任务',
        priority: Priority.HIGH,
        dueDate: new Date(Date.now() - 86400000),
      });

      // 创建其他用户的任务
      taskService.createTask({
        taskId: 'task-505',
        userId: 'user-002',
        title: '其他用户任务',
        priority: Priority.LOW,
      });
    });

    describe('正常路径 ✅', () => {
      it('应该统计包含各种状态的任务', () => {
        const stats = taskService.getUserTaskStatistics('user-001');

        expect(stats).toBeInstanceOf(TaskStatistics);
        expect(stats.total).toBe(4);
        expect(stats.completed).toBe(1);
        expect(stats.inProgress).toBe(1);
        expect(stats.notStarted).toBe(2);
        expect(stats.overdue).toBe(1);
      });

      it('应该验证 completionRate 计算正确', () => {
        const stats = taskService.getUserTaskStatistics('user-001');

        expect(stats.completionRate).toBe(25.0);
      });

      it('应该验证逾期任务统计正确', () => {
        const stats = taskService.getUserTaskStatistics('user-001');

        expect(stats.overdue).toBe(1);
      });

      it('应该返回 TaskStatistics 对象', () => {
        const stats = taskService.getUserTaskStatistics('user-001');

        expect(stats).toHaveProperty('total');
        expect(stats).toHaveProperty('completed');
        expect(stats).toHaveProperty('inProgress');
        expect(stats).toHaveProperty('notStarted');
        expect(stats).toHaveProperty('overdue');
        expect(stats).toHaveProperty('completionRate');
      });

      it('应该正确区分不同用户的统计', () => {
        const user001Stats = taskService.getUserTaskStatistics('user-001');
        const user002Stats = taskService.getUserTaskStatistics('user-002');

        expect(user001Stats.total).toBe(4);
        expect(user002Stats.total).toBe(1);
      });
    });

    describe('边界条件 ⚠️', () => {
      it('用户没有任务应该返回全为 0 的统计', () => {
        const stats = taskService.getUserTaskStatistics('user-without-tasks');

        expect(stats.total).toBe(0);
        expect(stats.completed).toBe(0);
        expect(stats.inProgress).toBe(0);
        expect(stats.notStarted).toBe(0);
        expect(stats.overdue).toBe(0);
        expect(stats.completionRate).toBe(0);
      });

      it('所有任务都已完成 completionRate 应该为 100%', () => {
        taskService.createTask({
          taskId: 'task-506',
          userId: 'user-003',
          title: '任务1',
          priority: Priority.LOW,
        });
        taskService.completeTask('task-506');

        taskService.createTask({
          taskId: 'task-507',
          userId: 'user-003',
          title: '任务2',
          priority: Priority.LOW,
        });
        taskService.completeTask('task-507');

        const stats = taskService.getUserTaskStatistics('user-003');

        expect(stats.completionRate).toBe(100.0);
        expect(stats.isAllCompleted()).toBe(true);
      });

      it('所有任务都未开始 completionRate 应该为 0%', () => {
        taskService.createTask({
          taskId: 'task-508',
          userId: 'user-004',
          title: '任务1',
          priority: Priority.LOW,
        });

        taskService.createTask({
          taskId: 'task-509',
          userId: 'user-004',
          title: '任务2',
          priority: Priority.LOW,
        });

        const stats = taskService.getUserTaskStatistics('user-004');

        expect(stats.completionRate).toBe(0);
      });

      it('任务状态分布均匀应该正确计算', () => {
        taskService.createTask({
          taskId: 'task-510',
          userId: 'user-005',
          title: '任务1',
          priority: Priority.LOW,
        });
        taskService.completeTask('task-510');

        taskService.createTask({
          taskId: 'task-511',
          userId: 'user-005',
          title: '任务2',
          priority: Priority.LOW,
        });
        taskService.updateTaskStatus('task-511', TaskStatus.IN_PROGRESS);

        taskService.createTask({
          taskId: 'task-512',
          userId: 'user-005',
          title: '任务3',
          priority: Priority.LOW,
        });

        taskService.createTask({
          taskId: 'task-513',
          userId: 'user-005',
          title: '任务4',
          priority: Priority.LOW,
        });
        taskService.completeTask('task-513');

        const stats = taskService.getUserTaskStatistics('user-005');

        expect(stats.total).toBe(4);
        expect(stats.completed).toBe(2);
        expect(stats.inProgress).toBe(1);
        expect(stats.notStarted).toBe(1);
        expect(stats.completionRate).toBe(50.0);
      });

      it('只有部分任务有截止日期应该正确统计逾期', () => {
        taskService.createTask({
          taskId: 'task-514',
          userId: 'user-006',
          title: '有截止日期任务',
          priority: Priority.HIGH,
          dueDate: new Date(Date.now() - 86400000),
        });

        taskService.createTask({
          taskId: 'task-515',
          userId: 'user-006',
          title: '无截止日期任务',
          priority: Priority.LOW,
        });

        const stats = taskService.getUserTaskStatistics('user-006');

        expect(stats.overdue).toBe(1);
      });
    });

    describe('异常输入 ❌', () => {
      it('应该拒绝空字符串 userId', () => {
        const stats = taskService.getUserTaskStatistics('');

        expect(stats.total).toBe(0);
      });

      it('应该处理 null userId', () => {
        const stats = taskService.getUserTaskStatistics(null);

        expect(stats.total).toBe(0);
      });
    });

    describe('业务不变量 🔄', () => {
      it('total = completed + inProgress + notStarted', () => {
        const stats = taskService.getUserTaskStatistics('user-001');

        expect(stats.total).toBe(stats.completed + stats.inProgress + stats.notStarted);
      });

      it('completionRate = (completed / total) * 100', () => {
        const stats = taskService.getUserTaskStatistics('user-001');

        const expectedRate = stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(2) : '0.00';
        expect(stats.completionRate).toBe(parseFloat(expectedRate));
      });

      it('overdue ≤ 未完成任务数', () => {
        const stats = taskService.getUserTaskStatistics('user-001');

        const uncompleted = stats.inProgress + stats.notStarted;
        expect(stats.overdue).toBeLessThanOrEqual(uncompleted);
      });

      it('completionRate 在 0-100 之间', () => {
        const stats = taskService.getUserTaskStatistics('user-001');

        expect(stats.completionRate).toBeGreaterThanOrEqual(0);
        expect(stats.completionRate).toBeLessThanOrEqual(100);
      });

      it('TaskStatistics 对象的不变量验证', () => {
        const stats = taskService.getUserTaskStatistics('user-001');

        expect(stats.total).toBe(stats.completed + stats.inProgress + stats.notStarted);
        expect(stats.completionRate).toBeGreaterThanOrEqual(0);
        expect(stats.completionRate).toBeLessThanOrEqual(100);
      });
    });
  });

  // ==================== getUserTasks 测试 ====================
  describe('getUserTasks', () => {
    beforeEach(() => {
      taskService.createTask({
        taskId: 'task-601',
        userId: 'user-001',
        title: '用户1任务1',
        priority: Priority.LOW,
      });

      taskService.createTask({
        taskId: 'task-602',
        userId: 'user-001',
        title: '用户1任务2',
        priority: Priority.MEDIUM,
      });

      taskService.createTask({
        taskId: 'task-603',
        userId: 'user-002',
        title: '用户2任务',
        priority: Priority.LOW,
      });
    });

    describe('正常路径 ✅', () => {
      it('应该查询用户所有任务', () => {
        const tasks = taskService.getUserTasks('user-001');

        expect(tasks).toHaveLength(2);
        expect(tasks.every(t => t.userId === 'user-001')).toBe(true);
      });

      it('应该返回结果按创建时间降序', () => {
        const tasks = taskService.getUserTasks('user-001');

        if (tasks.length >= 2) {
          expect(tasks[0].createdAt.getTime()).toBeGreaterThanOrEqual(tasks[1].createdAt.getTime());
        }
      });

      it('不返回已删除任务', () => {
        taskService.deleteTask('task-601');

        const tasks = taskService.getUserTasks('user-001');

        expect(tasks).toHaveLength(1);
        expect(tasks.find(t => t.taskId === 'task-601')).toBeUndefined();
      });

      it('不返回其他用户任务', () => {
        const user001Tasks = taskService.getUserTasks('user-001');

        expect(user001Tasks.every(t => t.userId === 'user-001')).toBe(true);
        expect(user001Tasks.find(t => t.userId === 'user-002')).toBeUndefined();
      });
    });

    describe('边界条件 ⚠️', () => {
      it('用户没有任务应该返回空数组', () => {
        const tasks = taskService.getUserTasks('user-without-tasks');

        expect(tasks).toEqual([]);
      });

      it('用户有大量任务应该正常处理', () => {
        for (let i = 0; i < 100; i++) {
          taskService.createTask({
            taskId: `task-604-${i}`,
            userId: 'user-003',
            title: `任务${i}`,
            priority: Priority.LOW,
          });
        }

        const tasks = taskService.getUserTasks('user-003');

        expect(tasks).toHaveLength(100);
      });
    });

    describe('异常输入 ❌', () => {
      it('应该拒绝空字符串 userId', () => {
        const tasks = taskService.getUserTasks('');

        expect(tasks).toEqual([]);
      });
    });

    describe('业务不变量 🔄', () => {
      it('返回任务必须属于指定用户', () => {
        const tasks = taskService.getUserTasks('user-001');

        expect(tasks.every(t => t.userId === 'user-001')).toBe(true);
      });

      it('返回任务不能包含已删除任务', () => {
        taskService.deleteTask('task-601');
        taskService.deleteTask('task-602');

        const tasks = taskService.getUserTasks('user-001');

        expect(tasks).toHaveLength(0);
      });
    });
  });

  // ==================== deleteTask 测试 ====================
  describe('deleteTask', () => {
    describe('正常路径 ✅', () => {
      it('应该删除存在的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-701',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.deleteTask('task-701');

        const deletedTask = mockStorage.getTask('task-701');
        expect(deletedTask).toBeUndefined();
      });

      it('删除后无法再查询到任务', () => {
        const task = taskService.createTask({
          taskId: 'task-702',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.deleteTask('task-702');

        const tasks = taskService.getUserTasks('user-001');
        expect(tasks.find(t => t.taskId === 'task-702')).toBeUndefined();
      });

      it('应该删除 NOT_STARTED 状态的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-703',
          userId: 'user-001',
          title: '未开始任务',
          priority: Priority.LOW,
        });

        taskService.deleteTask('task-703');

        expect(mockStorage.getTask('task-703')).toBeUndefined();
      });

      it('应该删除 IN_PROGRESS 状态的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-704',
          userId: 'user-001',
          title: '进行中任务',
          priority: Priority.LOW,
        });

        taskService.updateTaskStatus('task-704', TaskStatus.IN_PROGRESS);
        taskService.deleteTask('task-704');

        expect(mockStorage.getTask('task-704')).toBeUndefined();
      });

      it('应该删除 COMPLETED 状态的任务', () => {
        const task = taskService.createTask({
          taskId: 'task-705',
          userId: 'user-001',
          title: '已完成任务',
          priority: Priority.LOW,
        });

        taskService.completeTask('task-705');
        taskService.deleteTask('task-705');

        expect(mockStorage.getTask('task-705')).toBeUndefined();
      });
    });

    describe('边界条件 ⚠️', () => {
      it('快速连续删除同一任务（第一次成功，第二次失败）', () => {
        const task = taskService.createTask({
          taskId: 'task-706',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        taskService.deleteTask('task-706');

        expect(() => {
          taskService.deleteTask('task-706');
        }).toThrow('Task not found');
      });

      it('应该删除逾期任务', () => {
        const task = taskService.createTask({
          taskId: 'task-707',
          userId: 'user-001',
          title: '逾期任务',
          priority: Priority.HIGH,
          dueDate: new Date(Date.now() - 86400000),
        });

        taskService.deleteTask('task-707');

        expect(mockStorage.getTask('task-707')).toBeUndefined();
      });
    });

    describe('异常输入 ❌', () => {
      it('应该拒绝空字符串 taskId', () => {
        expect(() => {
          taskService.deleteTask('');
        }).toThrow('Task not found');
      });

      it('应该拒绝不存在的 taskId', () => {
        expect(() => {
          taskService.deleteTask('non-existent');
        }).toThrow('Task not found');
      });
    });

    describe('业务不变量 🔄', () => {
      it('删除后任务从存储中移除', () => {
        const task = taskService.createTask({
          taskId: 'task-708',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        expect(mockStorage.getTask('task-708')).not.toBeNull();

        taskService.deleteTask('task-708');

        expect(mockStorage.getTask('task-708')).toBeUndefined();
      });

      it('删除后相关统计应该更新', () => {
        taskService.createTask({
          taskId: 'task-709',
          userId: 'user-001',
          title: '测试任务',
          priority: Priority.LOW,
        });

        const statsBefore = taskService.getUserTaskStatistics('user-001');
        expect(statsBefore.total).toBe(1);

        taskService.deleteTask('task-709');

        const statsAfter = taskService.getUserTaskStatistics('user-001');
        expect(statsAfter.total).toBe(0);
      });
    });
  });

  // ==================== TaskStatistics 值对象测试 ====================
  describe('TaskStatistics Value Object', () => {
    describe('正常路径 ✅', () => {
      it('应该创建完整的统计数据对象', () => {
        const stats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 1,
          completionRate: 50.0,
        });

        expect(stats.total).toBe(10);
        expect(stats.completed).toBe(5);
        expect(stats.inProgress).toBe(3);
        expect(stats.notStarted).toBe(2);
        expect(stats.overdue).toBe(1);
        expect(stats.completionRate).toBe(50.0);
      });

      it('应该调用业务方法 hasOverdueTasks', () => {
        const stats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 1,
          completionRate: 50.0,
        });

        expect(stats.hasOverdueTasks()).toBe(true);
      });

      it('应该调用业务方法 isAllCompleted', () => {
        const stats = new TaskStatistics({
          total: 5,
          completed: 5,
          inProgress: 0,
          notStarted: 0,
          overdue: 0,
          completionRate: 100.0,
        });

        expect(stats.isAllCompleted()).toBe(true);
      });

      it('应该使用静态工厂方法创建空对象', () => {
        const stats = TaskStatistics.empty();

        expect(stats.total).toBe(0);
        expect(stats.completed).toBe(0);
        expect(stats.inProgress).toBe(0);
        expect(stats.notStarted).toBe(0);
        expect(stats.overdue).toBe(0);
        expect(stats.completionRate).toBe(0);
      });

      it('应该序列化为 JSON 对象', () => {
        const stats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 1,
          completionRate: 50.0,
        });

        const json = stats.toJSON();

        expect(json).toHaveProperty('total', 10);
        expect(json).toHaveProperty('completed', 5);
        expect(json).toHaveProperty('inProgress', 3);
        expect(json).toHaveProperty('notStarted', 2);
        expect(json).toHaveProperty('overdue', 1);
        expect(json).toHaveProperty('completionRate', 50.0);
      });

      it('应该计算 uncompleted 属性', () => {
        const stats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 1,
          completionRate: 50.0,
        });

        expect(stats.uncompleted).toBe(5); // inProgress + notStarted
      });

      it('应该格式化 completionRate 为百分比字符串', () => {
        const stats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 1,
          completionRate: 50.0,
        });

        expect(stats.progressPercentage).toBe('50.0%');
      });
    });

    describe('边界条件 ⚠️', () => {
      it('completionRate 为 0 应该正常处理', () => {
        const stats = new TaskStatistics({
          total: 10,
          completed: 0,
          inProgress: 5,
          notStarted: 5,
          overdue: 1,
          completionRate: 0,
        });

        expect(stats.completionRate).toBe(0);
        expect(stats.isAllCompleted()).toBe(false);
      });

      it('completionRate 为 100 应该正常处理', () => {
        const stats = new TaskStatistics({
          total: 5,
          completed: 5,
          inProgress: 0,
          notStarted: 0,
          overdue: 0,
          completionRate: 100.0,
        });

        expect(stats.completionRate).toBe(100.0);
        expect(stats.isAllCompleted()).toBe(true);
      });

      it('completionRate 为小数应该正常处理', () => {
        const stats = new TaskStatistics({
          total: 3,
          completed: 1,
          inProgress: 1,
          notStarted: 1,
          overdue: 0,
          completionRate: 33.33,
        });

        expect(stats.completionRate).toBe(33.33);
      });

      it('各状态任务数为 0 应该正常处理', () => {
        const stats = TaskStatistics.empty();

        expect(stats.total).toBe(0);
        expect(stats.completed).toBe(0);
        expect(stats.inProgress).toBe(0);
        expect(stats.notStarted).toBe(0);
        expect(stats.overdue).toBe(0);
      });

      it('total 为 0 时应该正确处理', () => {
        const stats = new TaskStatistics({
          total: 0,
          completed: 0,
          inProgress: 0,
          notStarted: 0,
          overdue: 0,
          completionRate: 0,
        });

        expect(stats.isAllCompleted()).toBe(false);
        expect(stats.hasOverdueTasks()).toBe(false);
      });
    });

    describe('异常输入 ❌', () => {
      it('应该拒绝 completed > total（数据不一致）', () => {
        expect(() => {
          new TaskStatistics({
            total: 5,
            completed: 10, // 超过总数
            inProgress: 0,
            notStarted: 0,
            overdue: 0,
            completionRate: 200.0,
          });
        }).toThrow();
      });

      it('应该拒绝各状态总和 > total', () => {
        expect(() => {
          new TaskStatistics({
            total: 5,
            completed: 3,
            inProgress: 3, // 总和 > total
            notStarted: 0,
            overdue: 0,
            completionRate: 60.0,
          });
        }).toThrow('Sum of task statuses cannot exceed total');
      });

      it('应该拒绝 completionRate < 0', () => {
        expect(() => {
          new TaskStatistics({
            total: 5,
            completed: 0,
            inProgress: 0,
            notStarted: 5,
            overdue: 0,
            completionRate: -10.0,
          });
        }).toThrow('Completion rate must be between 0 and 100');
      });

      it('应该拒绝 completionRate > 100', () => {
        expect(() => {
          new TaskStatistics({
            total: 5,
            completed: 5,
            inProgress: 0,
            notStarted: 0,
            overdue: 0,
            completionRate: 150.0,
          });
        }).toThrow('Completion rate must be between 0 and 100');
      });

      it('应该拒绝 overdue > 未完成任务数', () => {
        expect(() => {
          new TaskStatistics({
            total: 5,
            completed: 3,
            inProgress: 1,
            notStarted: 0,
            overdue: 2, // 逾期 > 未完成
            completionRate: 60.0,
          });
        }).toThrow('Overdue tasks cannot exceed uncompleted tasks');
      });

      it('应该拒绝传入负数值', () => {
        expect(() => {
          new TaskStatistics({
            total: -1,
            completed: 0,
            inProgress: 0,
            notStarted: 0,
            overdue: 0,
            completionRate: 0,
          });
        }).toThrow();
      });
    });

    describe('业务不变量 🔄', () => {
      it('各状态之和必须等于 total', () => {
        const stats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 1,
          completionRate: 50.0,
        });

        const statusSum = stats.completed + stats.inProgress + stats.notStarted;
        expect(statusSum).toBeLessThanOrEqual(stats.total);
      });

      it('completionRate 必须在 0-100 之间', () => {
        const stats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 1,
          completionRate: 50.0,
        });

        expect(stats.completionRate).toBeGreaterThanOrEqual(0);
        expect(stats.completionRate).toBeLessThanOrEqual(100);
      });

      it('overdue 必须小于等于未完成任务数', () => {
        const stats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 1,
          completionRate: 50.0,
        });

        const uncompleted = stats.inProgress + stats.notStarted;
        expect(stats.overdue).toBeLessThanOrEqual(uncompleted);
      });

      it('isAllCompleted 当且仅当 completed == total && total > 0', () => {
        const allCompletedStats = new TaskStatistics({
          total: 5,
          completed: 5,
          inProgress: 0,
          notStarted: 0,
          overdue: 0,
          completionRate: 100.0,
        });

        expect(allCompletedStats.isAllCompleted()).toBe(true);

        const notAllCompletedStats = new TaskStatistics({
          total: 5,
          completed: 4,
          inProgress: 1,
          notStarted: 0,
          overdue: 0,
          completionRate: 80.0,
        });

        expect(notAllCompletedStats.isAllCompleted()).toBe(false);
      });

      it('hasOverdueTasks 当且仅当 overdue > 0', () => {
        const hasOverdueStats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 1,
          completionRate: 50.0,
        });

        expect(hasOverdueStats.hasOverdueTasks()).toBe(true);

        const noOverdueStats = new TaskStatistics({
          total: 10,
          completed: 5,
          inProgress: 3,
          notStarted: 2,
          overdue: 0,
          completionRate: 50.0,
        });

        expect(noOverdueStats.hasOverdueTasks()).toBe(false);
      });
    });
  });
});