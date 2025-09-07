#!/usr/bin/env node

/**
 * KLineChartPro 构建脚本
 *
 * 使用官方 CDN 版本构建本地组件
 */

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 路径配置
const ROOT_DIR = join(__dirname, '..');
const OUTPUT_DIR = join(ROOT_DIR, 'src', 'components', 'klinecharts-pro-v0');

console.log('🚀 开始构建 KLineChartPro...');

// 创建输出目录
if (!existsSync(OUTPUT_DIR)) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
}

try {
  console.log('📦 下载 KLineChartPro CDN 文件...');

  const version = '0.1.1';
  const baseUrl = `https://cdn.jsdelivr.net/npm/@klinecharts/pro@${version}/dist`;

  // 下载文件
  const files = [
    { name: 'klinecharts-pro.umd.js', url: `${baseUrl}/klinecharts-pro.umd.js` },
    { name: 'klinecharts-pro.js', url: `${baseUrl}/klinecharts-pro.js` },
    { name: 'klinecharts-pro.css', url: `${baseUrl}/klinecharts-pro.css` },
    { name: 'index.d.ts', url: `${baseUrl}/index.d.ts` }
  ];

  for (const file of files) {
    try {
      const outputPath = join(OUTPUT_DIR, file.name);
      execSync(`curl -o "${outputPath}" "${file.url}"`, { stdio: 'pipe' });
      console.log(`✅ 下载文件: ${file.name}`);
    } catch (error) {
      console.warn(`⚠️ 下载失败: ${file.name}`);
    }
  }

  // 修复类型定义文件中的导入路径
  console.log('🔧 修复导入路径...');
  const dtsPath = join(OUTPUT_DIR, 'index.d.ts');
  if (existsSync(dtsPath)) {
    let content = readFileSync(dtsPath, 'utf-8');
    content = content.replace(/from 'klinecharts'/g, "from '../klinecharts-v9'");
    writeFileSync(dtsPath, content);
    console.log('✅ 类型定义文件路径修复完成');
  }

  // 修复 ESM 模块文件中的导入路径
  const esmPath = join(OUTPUT_DIR, 'klinecharts-pro.js');
  if (existsSync(esmPath)) {
    let content = readFileSync(esmPath, 'utf-8');
    content = content.replace(/from "klinecharts"/g, 'from "../klinecharts-v9"');
    writeFileSync(esmPath, content);
    console.log('✅ ESM 模块文件路径修复完成');
  }

  // 创建入口文件
  console.log('📝 创建入口文件...');

  const jsEntryContent = `/**
 * KLineChartPro v${version} - ESM 入口文件
 * 
 * 基于官方 CDN 构建版本
 */

// 导入样式
import './klinecharts-pro.css';

// 导出 ESM 模块
export * from './klinecharts-pro.js';
`;

  const tsEntryContent = `/**
 * KLineChartPro v${version} - TypeScript 入口文件
 */

// 导入样式
import './klinecharts-pro.css';

// 导出所有类型和组件
export * from './index.d.ts';
`;

  writeFileSync(join(OUTPUT_DIR, 'index.js'), jsEntryContent);
  writeFileSync(join(OUTPUT_DIR, 'index.ts'), tsEntryContent);

  console.log('✅ 入口文件创建成功');

  console.log('🎉 KLineChartPro 构建完成!');
  console.log('📁 输出目录:', OUTPUT_DIR);
  console.log('');
  console.log('🔧 使用方法:');
  console.log('import { KLineChartPro } from "@/components/klinecharts-pro-v0"');
} catch (error) {
  console.error('❌ 构建过程中出现错误:');
  console.error(error.message);
  process.exit(1);
}
