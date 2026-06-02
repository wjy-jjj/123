# StudyFlow 学习任务管理系统 - 领域模型

## 1. 核心实体

### 1.1 User（用户）
**类型**: 实体（Entity）
**唯一标识**: `userId`

| 属性 | 类型 | 描述 |
|-----|------|------|
| userId | string | 用户唯一标识 |
| name | string | 用户名称 |
| createdAt | Date | 创建时间 |

### 1.2 Task（任务）
**类型**: 实体（Entity）
**唯一标识**: `taskId`

| 属性 | 类型 | 描述 |
|-----|------|------|
| taskId | string | 任务唯一标识 |
| userId | string | 所属用户 |
| title | string | 任务标题（1-100字符） |
| description | string | 任务描述（最多500字符） |
| priority | Priority | 优先级（高、中、低） |
| status | TaskStatus | 任务状态（未开始、进行中、已完成） |
| dueDate | Date? | 截止时间（可为空） |
| createdAt | Date | 创建时间 |
| completedAt | Date? | 完成时间（可为空） |
| reminderPolicy | ReminderPolicy? | 提醒策略（可为空） |

## 2. 值对象

### 2.1 Priority（优先级）
**类型**: 值对象（Value Object）

| 可选值 | 说明 | 权重 |
|-------|------|------|
| HIGH | 高优先级 | 3 |
| MEDIUM | 中优先级 | 2 |
| LOW | 低优先级 | 1 |

### 2.2 TaskStatus（任务状态）
**类型**: 值对象（Value Object）

| 可选值 | 说明 |
|-------|------|
| NOT_STARTED | 未开始 |
| IN_PROGRESS | 进行中 |
| COMPLETED | 已完成 |

### 2.3 ReminderPolicy（提醒策略）
**类型**: 值对象（Value Object）

| 可选值 | 说明 |
|-------|------|
| ONE_DAY_BEFORE | 到期前1天提醒 |
| HIGH_PRIORITY_IMMEDIATE | 高优先级任务即时提醒 |
| DAILY_SUMMARY | 当日未完成任务汇总提醒 |

## 3. 核心关系

```
User (1) ----<拥有>---- (N) Task
Task (1) ----<拥有>---- (1) Priority
Task (1) ----<拥有>---- (1) TaskStatus
Task (0..1) ----<拥有>---- (1) ReminderPolicy
```

## 4. 关键不变量（Business Invariants）

### 不变量 1: 截止时间约束
**描述**: 任务的截止时间不能早于创建时间

```javascript
invariant: task.dueDate >= task.createdAt
```

**违反处理**: 创建任务时验证，如果违反则抛出 `ValidationError`

---

### 不变量 2: 状态转换约束
**描述**: 已完成的任务不能再次被修改为未开始状态

```javascript
invariant: if (task.status === COMPLETED)
            then newStatus cannot be NOT_STARTED
```

**允许的状态转换:**
- NOT_STARTED → IN_PROGRESS
- IN_PROGRESS → COMPLETED
- NOT_STARTED → COMPLETED

**违反处理**: 更新状态时验证，如果违反则抛出 `InvalidStateTransitionError`

---

### 不变量 3: 高优先级截止时间约束
**描述**: 高优先级任务必须具有截止日期

```javascript
invariant: if (task.priority === HIGH)
            then task.dueDate !== null
```

**违反处理**: 创建或更新任务时验证，如果违反则抛出 `ValidationError`

---

## 5. 领域服务

### TaskService（任务服务）
职责: 处理任务的业务逻辑，包括创建、更新、查询等操作

主要方法:
- `createTask(command: CreateTaskCommand): Task`
- `updateTaskStatus(taskId: string, status: TaskStatus): Task`
- `listTasksByPriority(userId: string): Task[]`
- `listDueTasks(date: Date): Task[]`
- `deleteTask(taskId: string): void`

### StatisticsService（统计服务）
职责: 生成个人学习统计数据

主要方法:
- `getUserStatistics(userId: string): UserStatistics`

## 6. 聚合根

**Task** 是聚合根，其生命周期由 TaskService 管理。

**注意**: User 在当前阶段简化设计，主要用于标识任务归属，不是独立聚合。

## 7. 模块职责

| 模块 | 职责 |
|-----|------|
| domain | 定义领域模型、业务规则、不变量 |
| application | 编排业务流程，调用领域服务 |
| infrastructure | 数据持久化实现 |
| interfaces | 对外接口（CLI） |