/**
 * StudyFlow 核心功能演示
 * 展示任务管理的主要功能
 */

import { TaskService } from '../src/application/TaskService.js';
import { StatisticsService } from '../src/application/StatisticsService.js';
import { Priority, TaskStatus } from '../src/domain/constants.js';
import { storage } from '../src/infrastructure/Storage.js';

console.log('🎓 StudyFlow - 核心功能演示');
console.log('=' .repeat(50));
console.log('');

// 创建服务实例
const taskService = new TaskService(storage);
const statisticsService = new StatisticsService();

// 模拟用户
const userId = 'user-demo-001';

console.log('📋 功能 1: 创建任务');
console.log('-'.repeat(30));

try {
  // 创建高优先级任务
  const task1 = taskService.createTask({
    taskId: 'task-demo-001',
    userId: userId,
    title: '完成软件构造实验报告',
    description: '实现核心任务管理功能并完成测试',
    priority: Priority.HIGH,
    dueDate: new Date('2026-05-30'),
    reminderPolicy: 'DAILY_SUMMARY',
  });
  console.log('✅ 创建高优先级任务:', task1.title);
  console.log('   状态:', task1.status);
  console.log('   优先级:', task1.priority);
  console.log('   截止日期:', task1.dueDate?.toISOString().split('T')[0]);

  // 创建中优先级任务
  const task2 = taskService.createTask({
    taskId: 'task-demo-002',
    userId: userId,
    title: '学习 TypeScript 高级特性',
    description: '泛型、装饰器、模块系统',
    priority: Priority.MEDIUM,
    dueDate: new Date('2026-06-15'),
  });
  console.log('✅ 创建中优先级任务:', task2.title);

  // 创建低优先级任务
  const task3 = taskService.createTask({
    taskId: 'task-demo-003',
    userId: userId,
    title: '阅读设计模式书籍',
    description: 'GoF 设计模式深入学习',
    priority: Priority.LOW,
    dueDate: new Date('2026-07-01'),
  });
  console.log('✅ 创建低优先级任务:', task3.title);

  // 创建逾期任务（用于演示）
  const task4 = taskService.createTask({
    taskId: 'task-demo-004',
    userId: userId,
    title: '复习数据结构基础',
    description: '链表、树、图等基本数据结构',
    priority: Priority.HIGH,
    dueDate: new Date('2025-01-01'), // 故意设置为过去时间
  });
  console.log('✅ 创建逾期任务:', task4.title);

  console.log('');

} catch (error) {
  console.error('❌ 创建任务失败:', error.message);
}

console.log('📊 功能 2: 按优先级列出任务');
console.log('-'.repeat(30));

const tasksByPriority = taskService.listTasksByPriority(userId);
if (tasksByPriority.length === 0) {
  console.log('暂无任务');
} else {
  tasksByPriority.forEach((task, index) => {
    const priorityEmoji = {
      [Priority.HIGH]: '🔴',
      [Priority.MEDIUM]: '🟡',
      [Priority.LOW]: '🟢',
    };
    const statusEmoji = {
      [TaskStatus.NOT_STARTED]: '⏸️',
      [TaskStatus.IN_PROGRESS]: '▶️',
      [TaskStatus.COMPLETED]: '✅',
    };

    console.log(`${index + 1}. ${priorityEmoji[task.priority]} ${statusEmoji[task.status]} ${task.title}`);
    console.log(`   ID: ${task.taskId}`);
    console.log(`   优先级: ${task.priority} | 状态: ${task.status}`);
    if (task.dueDate) {
      console.log(`   截止日期: ${task.dueDate.toISOString().split('T')[0]}`);
    }
    console.log('');
  });
}

console.log('🔄 功能 3: 更新任务状态');
console.log('-'.repeat(30));

try {
  // 将第一个任务标记为进行中
  taskService.updateTaskStatus('task-demo-001', TaskStatus.IN_PROGRESS);
  console.log('✅ 任务 "完成软件构造实验报告" 状态更新为 IN_PROGRESS');

  // 将第二个任务直接标记为完成
  taskService.updateTaskStatus('task-demo-002', TaskStatus.COMPLETED);
  console.log('✅ 任务 "学习 TypeScript 高级特性" 状态更新为 COMPLETED');

  // 完成任务（使用专门的方法）
  taskService.completeTask('task-demo-003');
  console.log('✅ 任务 "阅读设计模式书籍" 已完成');

} catch (error) {
  console.error('❌ 更新状态失败:', error.message);
}

console.log('');

console.log('🔔 功能 4: 查询到期任务');
console.log('-'.repeat(30));

const dueTasks = taskService.listDueTasks(new Date());
if (dueTasks.length === 0) {
  console.log('暂无到期任务');
} else {
  console.log(`找到 ${dueTasks.length} 个到期任务:`);
  dueTasks.forEach((task, index) => {
    const isOverdue = task.dueDate && task.dueDate < new Date();
    const overdueStatus = isOverdue ? '⚠️ 已逾期' : '📅 即将到期';

    console.log(`${index + 1}. ${task.title} - ${overdueStatus}`);
    console.log(`   截止日期: ${task.dueDate?.toISOString().split('T')[0]}`);
    console.log(`   当前状态: ${task.status}`);
    console.log('');
  });
}

console.log('📈 功能 5: 查看用户统计');
console.log('-'.repeat(30));

const stats = statisticsService.getUserStatistics(userId);
console.log(`📊 任务统计信息:`);
console.log(`   总任务数: ${stats.totalTasks}`);
console.log(`   ✅ 已完成: ${stats.completedTasks}`);
console.log(`   ▶️ 进行中: ${stats.inProgressTasks}`);
console.log(`   ⏸️ 未开始: ${stats.notStartedTasks}`);
console.log(`   📊 完成率: ${stats.completionRate}`);

console.log('');

console.log('🗑️ 功能 6: 删除任务');
console.log('-'.repeat(30));

try {
  // 删除一个任务
  taskService.deleteTask('task-demo-004');
  console.log('✅ 任务 "复习数据结构基础" 已删除');

  // 再次查询任务列表
  const remainingTasks = taskService.getUserTasks(userId);
  console.log(`📝 剩余任务数: ${remainingTasks.length}`);

} catch (error) {
  console.error('❌ 删除任务失败:', error.message);
}

console.log('');

console.log('🧪 功能 7: 业务规则验证');
console.log('-'.repeat(30));

// 测试业务规则验证
try {
  // 尝试创建高优先级任务但缺少截止日期
  taskService.createTask({
    taskId: 'task-invalid-001',
    userId: userId,
    title: '无效任务',
    priority: Priority.HIGH,
    // 缺少 dueDate
  });
  console.log('❌ 应该抛出错误但没有');
} catch (error) {
  console.log('✅ 正确阻止: 高优先级任务必须有截止日期');
  console.log(`   错误信息: ${error.message}`);
}

try {
  // 尝试重复创建相同 taskId 的任务
  taskService.createTask({
    taskId: 'task-demo-001', // 已存在
    userId: userId,
    title: '重复任务',
    priority: Priority.LOW,
  });
  console.log('❌ 应该抛出错误但没有');
} catch (error) {
  console.log('✅ 正确阻止: taskId 必须唯一');
  console.log(`   错误信息: ${error.message}`);
}

try {
  // 尝试非法状态转换
  taskService.updateTaskStatus('task-demo-002', TaskStatus.NOT_STARTED);
  console.log('❌ 应该抛出错误但没有');
} catch (error) {
  console.log('✅ 正确阻止: 禁止从 COMPLETED 转换到 NOT_STARTED');
  console.log(`   错误信息: ${error.message}`);
}

console.log('');

console.log('🏁 核心功能演示完成！');
console.log('=' .repeat(50));
console.log('');
console.log('💡 所有核心功能已正常运行:');
console.log('   ✅ 创建任务');
console.log('   ✅ 更新任务状态');
console.log('   ✅ 按优先级排序查询');
console.log('   ✅ 查询到期任务');
console.log('   ✅ 按用户统计任务完成情况');
console.log('   ✅ 删除任务');
console.log('   ✅ 业务规则验证');