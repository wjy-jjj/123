/**
 * 基础测试配置文件
 * 用于 Vitest 测试框架
 */

import { describe, it, expect } from 'vitest';
import { Task } from '../src/domain/Task.js';
import { Priority, TaskStatus } from '../src/domain/constants.js';

describe('Task Entity Tests', () => {
  describe('Task Creation', () => {
    it('should create a task with valid inputs', () => {
      const task = new Task({
        taskId: 'task-1',
        userId: 'user-1',
        title: 'Learn TypeScript',
        description: 'Study basics',
        priority: Priority.MEDIUM,
        dueDate: new Date('2026-05-25'),
      });

      expect(task.taskId).toBe('task-1');
      expect(task.title).toBe('Learn TypeScript');
      expect(task.priority).toBe(Priority.MEDIUM);
      expect(task.status).toBe(TaskStatus.NOT_STARTED);
    });

    it('should allow due date earlier than creation date (overdue task)', () => {
      const task = new Task({
        taskId: 'task-1',
        userId: 'user-1',
        title: 'Test',
        description: '',
        priority: Priority.LOW,
        dueDate: new Date(Date.now() - 86400000), // Past date
      });
      expect(task.dueDate).not.toBeNull();
      expect(task.isDue(new Date())).toBe(true);
    });

    it('should throw error if high priority task has no due date', () => {
      expect(() => {
        new Task({
          taskId: 'task-1',
          userId: 'user-1',
          title: 'Test',
          description: '',
          priority: Priority.HIGH,
          dueDate: null,
        });
      }).toThrow('High priority tasks must have a due date');
    });
  });

  describe('Task Status Update', () => {
    it('should update status from NOT_STARTED to IN_PROGRESS', () => {
      const task = new Task({
        taskId: 'task-1',
        userId: 'user-1',
        title: 'Test',
        description: '',
        priority: Priority.LOW,
      });

      task.updateStatus(TaskStatus.IN_PROGRESS);
      expect(task.status).toBe(TaskStatus.IN_PROGRESS);
    });

    it('should update status from IN_PROGRESS to COMPLETED', () => {
      const task = new Task({
        taskId: 'task-1',
        userId: 'user-1',
        title: 'Test',
        description: '',
        priority: Priority.LOW,
      });

      task.updateStatus(TaskStatus.IN_PROGRESS);
      task.updateStatus(TaskStatus.COMPLETED);

      expect(task.status).toBe(TaskStatus.COMPLETED);
      expect(task.completedAt).not.toBeNull();
    });

    it('should throw error when transitioning from COMPLETED to NOT_STARTED', () => {
      const task = new Task({
        taskId: 'task-1',
        userId: 'user-1',
        title: 'Test',
        description: '',
        priority: Priority.LOW,
      });

      task.updateStatus(TaskStatus.IN_PROGRESS);
      task.updateStatus(TaskStatus.COMPLETED);

      expect(() => {
        task.updateStatus(TaskStatus.NOT_STARTED);
      }).toThrow('Cannot transition from COMPLETED to NOT_STARTED');
    });
  });

  describe('Task Priority Weight', () => {
    it('should return correct weight for HIGH priority', () => {
      const task = new Task({
        taskId: 'task-1',
        userId: 'user-1',
        title: 'Test',
        description: '',
        priority: Priority.HIGH,
        dueDate: new Date('2026-05-25'),
      });

      expect(task.getPriorityWeight()).toBe(3);
    });

    it('should return correct weight for MEDIUM priority', () => {
      const task = new Task({
        taskId: 'task-1',
        userId: 'user-1',
        title: 'Test',
        description: '',
        priority: Priority.MEDIUM,
      });

      expect(task.getPriorityWeight()).toBe(2);
    });

    it('should return correct weight for LOW priority', () => {
      const task = new Task({
        taskId: 'task-1',
        userId: 'user-1',
        title: 'Test',
        description: '',
        priority: Priority.LOW,
      });

      expect(task.getPriorityWeight()).toBe(1);
    });
  });
});