# StudyFlow 核心任务管理接口定义与契约

## 1. 接口定义

### 1.1 TaskService 接口

```typescript
interface TaskService {
  /**
   * 创建新任务
   */
  createTask(input: CreateTaskCommand): Task;

  /**
   * 完成任务
   */
  completeTask(taskId: string): Task;

  /**
   * 更新任务状态
   */
  updateTaskStatus(taskId: string, newStatus: TaskStatus): Task;

  /**
   * 按优先级排序查询用户任务
   */
  listTasksByPriority(userId: string): Task[];

  /**
   * 查询到期任务
   */
  listDueTasks(date?: Date): Task[];

  /**
   * 获取用户所有任务
   */
  getUserTasks(userId: string): Task[];

  /**
   * 按用户统计任务完成情况
   */
  getUserTaskStatistics(userId: string): TaskStatistics;

  /**
   * 删除任务
   */
  deleteTask(taskId: string): void;
}
```

### 1.2 数据类型定义

```typescript
interface CreateTaskCommand {
  taskId: string;           // 任务唯一标识
  userId: string;           // 用户唯一标识
  title: string;            // 任务标题
  description?: string;     // 任务描述（可选）
  priority: Priority;       // 任务优先级
  dueDate?: Date | null;    // 截止日期（可选）
  reminderPolicy?: ReminderPolicy; // 提醒策略（可选）
}

interface Task {
  taskId: string;
  userId: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  createdAt: Date;
  dueDate: Date | null;
  reminderPolicy: ReminderPolicy;
  completedAt: Date | null;

  // 实体方法
  updateStatus(newStatus: TaskStatus): void;
  getPriorityWeight(): number;
  isDue(date: Date): boolean;
}

interface TaskStatistics {
  total: number;           // 总任务数
  completed: number;       // 已完成任务数
  inProgress: number;      // 进行中任务数
  notStarted: number;      // 未开始任务数
  overdue: number;         // 逾期任务数
  completionRate: number;  // 完成率（百分比）
}

enum TaskStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

enum ReminderPolicy {
  NONE = 'NONE',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  CUSTOM = 'CUSTOM'
}
```

---

## 2. 方法契约详解

### 2.1 createTask

创建新的任务实体并持久化存储。

#### 接口签名
```typescript
createTask(input: CreateTaskCommand): Task
```

#### 前置条件
- `taskId` 必须唯一且不为空
- `userId` 必须有效且存在
- `title` 必须非空且长度 ≤ 100 字符
- `priority` 必须为有效的 Priority 枚举值
- `dueDate`（如果提供）必须 ≥ 当前时间

#### 后置条件
- 返回新创建的 Task 对象
- Task 对象被持久化到存储系统
- Task 的 `status` 初始值为 `NOT_STARTED`
- Task 的 `createdAt` 为当前时间
- Task 的 `completedAt` 为 `null`

#### 异常条件
| 异常类型 | 触发条件 | 错误消息 |
|---------|---------|---------|
| InvalidInputError | taskId 为空或无效 | "Task ID is required and must be unique" |
| InvalidInputError | userId 为空或无效 | "User ID is required" |
| InvalidInputError | title 为空或超过长度限制 | "Title is required and must be ≤ 100 characters" |
| InvalidInputError | priority 不是有效枚举值 | "Invalid priority value" |
| ValidationError | dueDate 早于当前时间 | "Due date cannot be earlier than creation date" |
| ValidationError | HIGH 优先级任务缺少 dueDate | "High priority tasks must have a due date" |
| DuplicateError | taskId 已存在 | "Task with given ID already exists" |

#### 边界情况
- `title` 长度刚好为 100 字符：应允许
- `description` 为空或 null：应允许
- `dueDate` 恰好为当前时间：应允许
- `reminderPolicy` 未指定：应使用默认值 `NONE`
- 同一用户同时创建多个任务：应正常处理

#### 示例
```javascript
// 正常情况
const task = taskService.createTask({
  taskId: 'task-001',
  userId: 'user-001',
  title: '完成实验报告',
  description: '软件构造实验报告',
  priority: Priority.HIGH,
  dueDate: new Date('2026-05-30')
});

// 异常情况
taskService.createTask({
  taskId: 'task-001',  // 重复ID
  userId: 'user-001',
  title: '测试任务',
  priority: Priority.MEDIUM
});
// 抛出: DuplicateError: "Task with given ID already exists"
```

---

### 2.2 completeTask

将指定任务标记为已完成。

#### 接口签名
```typescript
completeTask(taskId: string): Task
```

#### 前置条件
- `taskId` 必须有效且任务存在
- 任务当前状态不能为 `COMPLETED`

#### 后置条件
- 返回更新后的 Task 对象
- Task 的 `status` 更新为 `COMPLETED`
- Task 的 `completedAt` 设置为当前时间
- 更新后的 Task 被持久化到存储系统

#### 异常条件
| 异常类型 | 触发条件 | 错误消息 |
|---------|---------|---------|
| NotFoundError | taskId 不存在 | "Task not found" |
| InvalidStateError | 任务状态为 COMPLETED | "Task is already completed" |
| InvalidStateError | 任务状态无法流转到 COMPLETED | "Cannot complete task from current state" |

#### 边界情况
- 任务恰好到完成时间：应允许完成
- 任务已逾期：仍允许完成
- 同一任务被多个请求同时完成：应使用乐观锁或事务处理

#### 示例
```javascript
// 正常情况
const completedTask = taskService.completeTask('task-001');
// completedTask.status === TaskStatus.COMPLETED
// completedTask.completedAt 不为 null

// 异常情况 - 任务已完成
taskService.completeTask('task-001');
// 抛出: InvalidStateError: "Task is already completed"

// 异常情况 - 任务不存在
taskService.completeTask('non-existent-task');
// 抛出: NotFoundError: "Task not found"
```

---

### 2.3 updateTaskStatus

更新任务状态到指定的新状态。

#### 接口签名
```typescript
updateTaskStatus(taskId: string, newStatus: TaskStatus): Task
```

#### 前置条件
- `taskId` 必须有效且任务存在
- `newStatus` 必须为有效的 TaskStatus 枚举值
- 状态流转必须符合业务规则

#### 后置条件
- 返回更新后的 Task 对象
- Task 的 `status` 更新为 `newStatus`
- 如果新状态为 `COMPLETED`，`completedAt` 设置为当前时间
- 更新后的 Task 被持久化到存储系统

#### 异常条件
| 异常类型 | 触发条件 | 错误消息 |
|---------|---------|---------|
| NotFoundError | taskId 不存在 | "Task not found" |
| InvalidStateError | 状态流转不符合规则 | "Cannot transition from [old] to [new]" |

#### 边界情况
- 状态从 `NOT_STARTED` 直接到 `COMPLETED`：应允许
- 快速连续状态更新：应正常处理
- 并发状态更新：应使用乐观锁处理冲突

#### 示例
```javascript
// 正常状态流转
const task = taskService.updateTaskStatus('task-001', TaskStatus.IN_PROGRESS);
taskService.updateTaskStatus('task-001', TaskStatus.COMPLETED);

// 异常情况 - 反向流转
taskService.updateTaskStatus('task-001', TaskStatus.NOT_STARTED);
// 抛出: InvalidStateError: "Cannot transition from COMPLETED to NOT_STARTED"
```

---

### 2.4 listTasksByPriority

按优先级降序查询指定用户的所有任务。

#### 接口签名
```typescript
listTasksByPriority(userId: string): Task[]
```

#### 前置条件
- `userId` 必须有效

#### 后置条件
- 返回 Task 数组，按优先级权重降序排列
- HIGH 优先级任务在前，MEDIUM 次之，LOW 最后
- 相同优先级的任务按创建时间降序排列
- 不返回已删除的任务

#### 异常条件
| 异常类型 | 触发条件 | 错误消息 |
|---------|---------|---------|
| InvalidInputError | userId 为空或无效 | "User ID is required" |

#### 边界情况
- 用户没有任何任务：返回空数组 `[]`
- 用户有大量任务（>1000）：应支持分页或限制返回数量
- 优先级相同的任务：按创建时间排序

#### 示例
```javascript
// 正常情况
const tasks = taskService.listTasksByPriority('user-001');
// 返回: [HIGH任务, MEDIUM任务, LOW任务]

// 空结果
const emptyTasks = taskService.listTasksByPriority('new-user');
// 返回: []
```

---

### 2.5 listDueTasks

查询指定日期之前或当天到期的所有任务。

#### 接口签名
```typescript
listDueTasks(date?: Date): Task[]
```

#### 前置条件
- `date`（如果提供）必须为有效的 Date 对象

#### 后置条件
- 返回 Task 数组，包含所有到期任务
- 如果 `date` 未提供，使用当前时间作为默认值
- 不包括已完成但未到期的任务
- 不返回已删除的任务

#### 异常条件
| 异常类型 | 触发条件 | 错误消息 |
|---------|---------|---------|
| InvalidInputError | date 不是有效的 Date 对象 | "Invalid date provided" |

#### 边界情况
- `date` 为 null：使用当前时间
- 没有任务到期：返回空数组 `[]`
- 截止日期恰好等于查询日期：应包含在结果中
- 无截止日期的任务：不包含在结果中

#### 示例
```javascript
// 查询今天到期的任务
const todayDue = taskService.listDueTasks(new Date());

// 查询指定日期到期的任务
const tomorrowDue = taskService.listDueTasks(
  new Date('2026-05-28T00:00:00')
);

// 查询当前时间到期（默认参数）
const currentDue = taskService.listDueTasks();
```

---

### 2.6 getUserTasks

获取指定用户的所有任务（不排序）。

#### 接口签名
```typescript
getUserTasks(userId: string): Task[]
```

#### 前置条件
- `userId` 必须有效

#### 后置条件
- 返回 Task 数组，包含用户所有任务
- 任务按创建时间降序排列
- 不返回已删除的任务

#### 异常条件
| 异常类型 | 触发条件 | 错误消息 |
|---------|---------|---------|
| InvalidInputError | userId 为空或无效 | "User ID is required" |

#### 边界情况
- 用户没有任何任务：返回空数组 `[]`
- 用户有大量任务：应支持分页

#### 示例
```javascript
const userTasks = taskService.getUserTasks('user-001');
```

---

### 2.7 getUserTaskStatistics

统计指定用户的任务完成情况。

#### 接口签名
```typescript
getUserTaskStatistics(userId: string): TaskStatistics
```

#### 前置条件
- `userId` 必须有效

#### 后置条件
- 返回 TaskStatistics 对象
- `total` = 用户所有任务总数
- `completed` = 状态为 COMPLETED 的任务数
- `inProgress` = 状态为 IN_PROGRESS 的任务数
- `notStarted` = 状态为 NOT_STARTED 的任务数
- `overdue` = 截止日期 < 当前时间且未完成的任务数
- `completionRate` = (completed / total) * 100，保留2位小数

#### 异常条件
| 异常类型 | 触发条件 | 错误消息 |
|---------|---------|---------|
| InvalidInputError | userId 为空或无效 | "User ID is required" |

#### 边界情况
- 用户没有任何任务：返回统计对象，所有数值为 0，completionRate 为 0
- 所有任务都已完成：completionRate 为 100.00
- 无截止日期的任务：不计入逾期统计

#### 示例
```javascript
const stats = taskService.getUserTaskStatistics('user-001');
// {
//   total: 10,
//   completed: 5,
//   inProgress: 3,
//   notStarted: 2,
//   overdue: 1,
//   completionRate: 50.00
// }
```

---

### 2.8 deleteTask

删除指定任务。

#### 接口签名
```typescript
deleteTask(taskId: string): void
```

#### 前置条件
- `taskId` 必须有效且任务存在

#### 后置条件
- 任务从存储系统中移除
- 后续查询无法找到该任务
- 不返回任何值

#### 异常条件
| 异常类型 | 触发条件 | 错误消息 |
|---------|---------|---------|
| NotFoundError | taskId 不存在 | "Task not found" |

#### 边界情况
- 任务已完成：仍允许删除
- 任务已逾期：仍允许删除
- 重复删除同一任务：第一次成功，后续抛出 NotFoundError

#### 示例
```javascript
// 正常情况
taskService.deleteTask('task-001');

// 异常情况 - 任务不存在
taskService.deleteTask('non-existent-task');
// 抛出: NotFoundError: "Task not found"
```

---

## 3. 状态流转规则

### 3.1 合法状态转换

| 当前状态 | 可转换到状态 | 说明 |
|---------|-------------|------|
| NOT_STARTED | IN_PROGRESS | 开始任务 |
| NOT_STARTED | COMPLETED | 直接完成任务 |
| IN_PROGRESS | COMPLETED | 完成进行中的任务 |
| COMPLETED | - | 终态，不可转换 |

### 3.2 非法状态转换

| 当前状态 | 目标状态 | 说明 |
|---------|---------|------|
| IN_PROGRESS | NOT_STARTED | 不能回退到未开始 |
| COMPLETED | NOT_STARTED | 不能回退到未开始 |
| COMPLETED | IN_PROGRESS | 不能从完成回到进行中 |

---

## 4. 优先级权重规则

| 优先级 | 权重值 | 描述 |
|-------|--------|------|
| HIGH | 3 | 高优先级，需要立即处理 |
| MEDIUM | 2 | 中等优先级，正常处理 |
| LOW | 1 | 低优先级，可以延后处理 |

---

## 5. 业务约束总结

### 5.1 任务创建约束
- taskId 必须唯一
- HIGH 优先级任务必须设置截止日期
- 截止日期不能早于创建时间

### 5.2 状态管理约束
- 只能向前流转或直达完成状态
- 完成状态为终态
- 状态转换必须符合预定义规则

### 5.3 数据一致性约束
- 任务状态变更必须持久化
- 并发操作需要适当的锁机制
- 统计数据必须实时准确

---

## 6. 性能要求

### 6.1 响应时间要求
- 单次 CRUD 操作：< 100ms
- 列表查询（< 1000 条记录）：< 200ms
- 统计查询：< 150ms

### 6.2 并发要求
- 支持 100+ 并发请求
- 并发创建任务时保证 taskId 唯一性
- 并发状态更新使用乐观锁

---

## 7. 测试用例建议

### 7.1 单元测试覆盖
- ✅ 所有公开接口方法
- ✅ 所有异常情况
- ✅ 所有边界情况
- ✅ 状态流转规则
- ✅ 业务规则验证

### 7.2 集成测试覆盖
- ✅ 服务与存储层集成
- ✅ 并发操作处理
- ✅ 事务回滚场景

### 7.3 性能测试覆盖
- ✅ 大数据量查询性能
- ✅ 并发创建压力测试
- ✅ 统计查询性能