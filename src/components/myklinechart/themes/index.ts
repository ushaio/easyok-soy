import { ChartStyles, ThemePreset, ThemeType } from '../types';

/**
 * 图表主题配置
 * @description 提供专业的金融交易界面主题样式
 */

/** 默认浅色主题 */
export const LIGHT_THEME: ChartStyles = {
  backgroundColor: '#ffffff',
  gridColor: '#f0f0f0',
  textColor: '#666666',
  borderColor: '#e6e6e6',
  upColor: '#00BF63',
  downColor: '#FF4757',
  upBorderColor: '#00BF63',
  downBorderColor: '#FF4757',
  crosshairColor: '#999999',
  lastPriceLineColor: '#FF6B35',
  volumeColor: '#E6E8EA'
};

/** 默认深色主题 */
export const DARK_THEME: ChartStyles = {
  backgroundColor: '#161a25',
  gridColor: '#2a2e39',
  textColor: '#8b9bb4',
  borderColor: '#2a2e39',
  upColor: '#00BF63',
  downColor: '#FF4757',
  upBorderColor: '#00BF63',
  downBorderColor: '#FF4757',
  crosshairColor: '#6c7293',
  lastPriceLineColor: '#FF9500',
  volumeColor: '#2a2e39'
};

/** 经典交易主题 (类似TradingView) */
export const CLASSIC_THEME: ChartStyles = {
  backgroundColor: '#131722',
  gridColor: '#363A45',
  textColor: '#d1d4dc',
  borderColor: '#434651',
  upColor: '#26a69a',
  downColor: '#ef5350',
  upBorderColor: '#26a69a',
  downBorderColor: '#ef5350',
  crosshairColor: '#758696',
  lastPriceLineColor: '#F7931A',
  volumeColor: '#363A45'
};

/** 专业蓝色主题 */
export const PROFESSIONAL_THEME: ChartStyles = {
  backgroundColor: '#0B1426',
  gridColor: '#1E2139',
  textColor: '#B2B5BE',
  borderColor: '#2A2F42',
  upColor: '#00C087',
  downColor: '#FF6B6B',
  upBorderColor: '#00C087',
  downBorderColor: '#FF6B6B',
  crosshairColor: '#6B7280',
  lastPriceLineColor: '#FFA500',
  volumeColor: '#1E2139'
};

/** 简洁白色主题 */
export const MINIMAL_THEME: ChartStyles = {
  backgroundColor: '#fafafa',
  gridColor: '#f5f5f5',
  textColor: '#525252',
  borderColor: '#e5e5e5',
  upColor: '#16A085',
  downColor: '#E74C3C',
  upBorderColor: '#16A085',
  downBorderColor: '#E74C3C',
  crosshairColor: '#9CA3AF',
  lastPriceLineColor: '#FF8C00',
  volumeColor: '#E5E7EB'
};

/** 预设主题列表 */
export const THEME_PRESETS: ThemePreset[] = [
  {
    name: 'light',
    type: 'light',
    styles: LIGHT_THEME
  },
  {
    name: 'dark',
    type: 'dark',
    styles: DARK_THEME
  },
  {
    name: 'classic',
    type: 'dark',
    styles: CLASSIC_THEME
  },
  {
    name: 'professional',
    type: 'dark',
    styles: PROFESSIONAL_THEME
  },
  {
    name: 'minimal',
    type: 'light',
    styles: MINIMAL_THEME
  }
];

/**
 * 获取主题样式
 * @param themeName 主题名称
 * @returns 主题样式
 */
export function getThemeStyles(themeName: string): ChartStyles {
  const theme = THEME_PRESETS.find(t => t.name === themeName);
  return theme ? theme.styles : LIGHT_THEME;
}

/**
 * 根据主题类型获取默认主题
 * @param type 主题类型
 * @returns 主题样式
 */
export function getDefaultTheme(type: ThemeType): ChartStyles {
  return type === 'dark' ? DARK_THEME : LIGHT_THEME;
}

/**
 * 合并主题样式
 * @param baseTheme 基础主题
 * @param customStyles 自定义样式
 * @returns 合并后的主题样式
 */
export function mergeThemeStyles(
  baseTheme: ChartStyles, 
  customStyles: Partial<ChartStyles>
): ChartStyles {
  return { ...baseTheme, ...customStyles };
}

/**
 * 生成渐变色
 * @param color1 起始颜色
 * @param color2 结束颜色
 * @param steps 渐变步数
 * @returns 渐变色数组
 */
export function generateGradientColors(
  color1: string, 
  color2: string, 
  steps: number
): string[] {
  const colors: string[] = [];
  
  // 解析颜色值
  const parseColor = (color: string): [number, number, number] => {
    const hex = color.replace('#', '');
    return [
      parseInt(hex.substr(0, 2), 16),
      parseInt(hex.substr(2, 2), 16),
      parseInt(hex.substr(4, 2), 16)
    ];
  };
  
  const [r1, g1, b1] = parseColor(color1);
  const [r2, g2, b2] = parseColor(color2);
  
  for (let i = 0; i < steps; i++) {
    const ratio = i / (steps - 1);
    const r = Math.round(r1 + (r2 - r1) * ratio);
    const g = Math.round(g1 + (g2 - g1) * ratio);
    const b = Math.round(b1 + (b2 - b1) * ratio);
    
    colors.push(`#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`);
  }
  
  return colors;
}

/**
 * 调整颜色透明度
 * @param color 原始颜色
 * @param alpha 透明度 (0-1)
 * @returns RGBA颜色字符串
 */
export function adjustColorAlpha(color: string, alpha: number): string {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 获取对比色
 * @param color 原始颜色
 * @returns 对比色
 */
export function getContrastColor(color: string): string {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  // 计算亮度
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  
  return brightness > 128 ? '#000000' : '#ffffff';
}