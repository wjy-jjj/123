# 测试执行环境检查

## 当前状态
❌ Node.js 未安装
❌ 项目依赖未安装

## 安装步骤

### Windows 系统

#### 方法 1: 使用官方安装包
1. 访问 https://nodejs.org/
2. 下载 LTS 版本 (推荐 v20.x 或更高)
3. 运行安装程序，按照向导完成安装

#### 方法 2: 使用 nvm-windows (推荐)
```powershell
# 1. 下载 nvm-windows
# 访问 https://github.com/coreybutler/nvm-windows/releases
# 下载 nvm-setup.exe

# 2. 安装后运行
nvm install 20
nvm use 20
```

### 验证安装
```bash
node --version  # 应显示 v20.x.x 或更高
npm --version   # 应显示对应版本
```

### 安装项目依赖
```bash
cd c:\Users\Lenovo\Desktop\5.20\studyflow
npm install
```

### 运行测试
```bash
# 运行所有测试
npm test

# 运行特定测试文件
npm test test/Task.test.js

# 生成测试覆盖率报告
npm run test:coverage
```

## 预期测试结果

### Task.test.js (10个测试用例)
- 任务创建测试: 3个
- 状态更新测试: 3个  
- 优先级权重测试: 3个

全部应该通过 ✅