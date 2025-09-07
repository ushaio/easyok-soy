#!/usr/bin/env node

/**
 * KLineChart 简化构建测试脚本
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 配置路径
const SOURCE_DIR = path.resolve(__dirname, '../KLineChart-9.8.10');
const OUTPUT_DIR = path.resolve(__dirname, '../src/components/klinecharts-v9');

console.log('🔍 检查路径...');
console.log('源码目录:', SOURCE_DIR);
console.log('输出目录:', OUTPUT_DIR);

// 检查源码目录
if (fs.existsSync(SOURCE_DIR)) {
  console.log('✅ 源码目录存在');
} else {
  console.log('❌ 源码目录不存在');
  process.exit(1);
}

// 检查输出目录
if (fs.existsSync(OUTPUT_DIR)) {
  console.log('✅ 输出目录存在');
} else {
  console.log('❌ 输出目录不存在');
  process.exit(1);
}

// 检查源码是否已经构建过
const sourceDistDir = path.join(SOURCE_DIR, 'dist');
if (fs.existsSync(sourceDistDir)) {
  console.log('✅ 源码已构建，dist目录存在');

  // 检查关键构建文件
  const esmFile = path.join(sourceDistDir, 'index.esm.js');
  const cjsFile = path.join(sourceDistDir, 'index.cjs');
  const dtsFile = path.join(sourceDistDir, 'index.d.ts');

  console.log('ESM文件:', fs.existsSync(esmFile) ? '✅存在' : '❌不存在');
  console.log('CJS文件:', fs.existsSync(cjsFile) ? '✅存在' : '❌不存在');
  console.log('类型文件:', fs.existsSync(dtsFile) ? '✅存在' : '❌不存在');
} else {
  console.log('❌ 源码未构建，需要先构建');
}

console.log('🎉 路径检查完成');
