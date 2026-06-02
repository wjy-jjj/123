#!/usr/bin/env node

/**
 * 环境检查脚本
 * 用于验证测试运行环境
 */

const fs = require('fs');
const path = require('path');

const checks = {
  nodejs: {
    name: 'Node.js',
    check: () => {
      try {
        const version = process.version;
        const majorVersion = parseInt(version.slice(1).split('.')[0]);
        return {
          passed: majorVersion >= 20,
          message: `版本: ${version} ${majorVersion >= 20 ? '✅' : '❌ 需要v20+'}`
        };
      } catch {
        return { passed: false, message: '❌ 未安装' };
      }
    }
  },
  npm: {
    name: 'npm',
    check: () => {
      try {
        const { execSync } = require('child_process');
        const version = execSync('npm --version', { encoding: 'utf8' }).trim();
        return { passed: true, message: `✅ 版本: ${version}` };
      } catch {
        return { passed: false, message: '❌ 未安装' };
      }
    }
  },
  nodeModules: {
    name: '项目依赖',
    check: () => {
      const nodeModulesPath = path.join(process.cwd(), 'node_modules');
      const exists = fs.existsSync(nodeModulesPath);
      return {
        passed: exists,
        message: exists ? '✅ 已安装' : '❌ 需要运行 npm install'
      };
    }
  },
  vitest: {
    name: 'Vitest',
    check: () => {
      const vitestPath = path.join(process.cwd(), 'node_modules', '.bin', 'vitest');
      const exists = fs.existsSync(vitestPath) || fs.existsSync(vitestPath + '.cmd');
      return {
        passed: exists,
        message: exists ? '✅ 已安装' : '❌ 需要运行 npm install'
      };
    }
  },
  testFiles: {
    name: '测试文件',
    check: () => {
      const testPath = path.join(process.cwd(), 'test', 'Task.test.js');
      const exists = fs.existsSync(testPath);
      return {
        passed: exists,
        message: exists ? '✅ Task.test.js 存在' : '❌ 测试文件缺失'
      };
    }
  }
};

console.log('🔍 测试环境检查\n');

let allPassed = true;

Object.entries(checks).forEach(([key, { name, check }]) => {
  const result = check();
  console.log(`${name}: ${result.message}`);
  if (!result.passed) allPassed = false;
});

console.log('\n' + '='.repeat(40));

if (allPassed) {
  console.log('✅ 环境检查通过，可以运行测试');
  console.log('运行命令: npm test');
} else {
  console.log('❌ 环境检查失败，请按照 SETUP_TEST.md 配置环境');
}

process.exit(allPassed ? 0 : 1);