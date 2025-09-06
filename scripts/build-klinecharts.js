#!/usr/bin/env node

/**
 * KLineChart 构建脚本
 * 
 * 用于从源码构建 KLineChart，生成可在项目中使用的构建文件
 * 
 * 使用方法：
 * 1. 确保源码目录存在: KLineChart-9.8.10-source-backup/
 * 2. 运行构建: node scripts/build-klinecharts.js
 * 3. 构建结果将输出到: src/components/klinecharts-v9/
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 配置路径
const CONFIG = {
  // 源码目录
  SOURCE_DIR: path.resolve(__dirname, '../KLineChart-9.8.10'),
  // 构建输出目录
  OUTPUT_DIR: path.resolve(__dirname, '../src/components/klinecharts-v9'),
  // 临时构建目录
  TEMP_DIR: path.resolve(__dirname, '../temp-klinecharts-build')
};

console.log('🚀 开始构建 KLineChart...');

// 检查源码目录是否存在
function checkSourceDir() {
  if (!fs.existsSync(CONFIG.SOURCE_DIR)) {
    console.error(`❌ 源码目录不存在: ${CONFIG.SOURCE_DIR}`);
    console.log('请确保源码目录存在，或修改构建脚本中的 SOURCE_DIR 配置');
    process.exit(1);
  }
  console.log('✅ 源码目录检查通过');
}

// 复制源码到临时目录
function copySourceToTemp() {
  console.log('📁 复制源码到临时构建目录...');
  
  // 清理临时目录
  if (fs.existsSync(CONFIG.TEMP_DIR)) {
    fs.rmSync(CONFIG.TEMP_DIR, { recursive: true, force: true });
  }
  
  // 复制源码
  fs.cpSync(CONFIG.SOURCE_DIR, CONFIG.TEMP_DIR, { recursive: true });
  console.log('✅ 源码复制完成');
}

// 安装依赖并构建
function buildInTemp() {
  console.log('📦 安装依赖并构建...');
  
  process.chdir(CONFIG.TEMP_DIR);
  
  try {
    // 安装依赖
    console.log('⏳ 安装 npm 依赖...');
    execSync('npm install', { stdio: 'inherit' });
    
    // 执行构建
    console.log('🔧 执行构建命令...');
    execSync('npm run build', { stdio: 'inherit' });
    
    console.log('✅ 构建完成');
  } catch (error) {
    console.error('❌ 构建失败:', error.message);
    process.exit(1);
  }
}

// 复制构建结果到输出目录
function copyBuiltFiles() {
  console.log('📋 复制构建结果...');
  
  const distDir = path.join(CONFIG.TEMP_DIR, 'dist');
  
  if (!fs.existsSync(distDir)) {
    console.error('❌ 构建结果不存在:', distDir);
    process.exit(1);
  }
  
  // 清理输出目录
  if (fs.existsSync(CONFIG.OUTPUT_DIR)) {
    fs.rmSync(CONFIG.OUTPUT_DIR, { recursive: true, force: true });
  }
  
  // 创建输出目录
  fs.mkdirSync(CONFIG.OUTPUT_DIR, { recursive: true });
  
  // 复制构建文件
  fs.cpSync(distDir, CONFIG.OUTPUT_DIR, { recursive: true });
  
  // 创建入口文件
  const entryContent = `/**
 * KLineCharts v9.8.10 构建版本导出
 * 
 * 使用构建后的 ESM 模块，确保兼容性和稳定性
 */

// 从构建后的 ESM 文件导入
export * from './index.esm.js'

// 默认导出整个模块
import * as KLineCharts from './index.esm.js'
export default KLineCharts
`;
  
  fs.writeFileSync(path.join(CONFIG.OUTPUT_DIR, 'index.ts'), entryContent);
  
  console.log('✅ 构建结果复制完成');
}

// 清理临时目录
function cleanup() {
  console.log('🧹 清理临时文件...');
  
  if (fs.existsSync(CONFIG.TEMP_DIR)) {
    fs.rmSync(CONFIG.TEMP_DIR, { recursive: true, force: true });
  }
  
  console.log('✅ 清理完成');
}

// 主函数
function main() {
  try {
    checkSourceDir();
    copySourceToTemp();
    buildInTemp();
    copyBuiltFiles();
    cleanup();
    
    console.log('🎉 KLineChart 构建成功！');
    console.log(`📍 输出目录: ${CONFIG.OUTPUT_DIR}`);
    console.log('');
    console.log('💡 现在你可以在项目中使用:');
    console.log("   import { init, dispose } from '@/components/klinecharts-v9'");
    
  } catch (error) {
    console.error('❌ 构建过程发生错误:', error.message);
    cleanup();
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { main, CONFIG };