/**
 * 交易所相关工具函数
 */

/**
 * 格式化数字，去除末尾的0
 * @param value 数字值
 * @param maxDecimals 最大小数位数，默认为8
 * @returns 格式化后的字符串
 */
export function formatNumber(value: number | string | null | undefined, maxDecimals = 8): string {
  if (value === null || value === undefined || value === '') return '--';

  const num = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (isNaN(num)) return '--';

  // 处理大数值的简化显示
  if (Math.abs(num) >= 1000000) {
    return `${Number.parseFloat((num / 1000000).toFixed(2))}M`;
  }
  if (Math.abs(num) >= 1000) {
    return `${Number.parseFloat((num / 1000).toFixed(2))}K`;
  }

  // 使用parseFloat去除末尾的0
  return Number.parseFloat(num.toFixed(maxDecimals)).toString();
}

/**
 * 格式化百分比，去除末尾的0
 * @param value 百分比值（小数形式，如0.1234表示12.34%）
 * @param maxDecimals 最大小数位数，默认为4
 * @returns 格式化后的百分比字符串
 */
export function formatPercent(value: number | string | null | undefined, maxDecimals = 4): string {
  if (value === null || value === undefined || value === '') return '--';

  const num = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (isNaN(num)) return '--';

  const percent = num * 100;
  const formatted = Number.parseFloat(percent.toFixed(maxDecimals));
  return `${percent >= 0 ? '+' : ''}${formatted}%`;
}

/**
 * 格式化杠杆倍数，去除末尾的0
 * @param value 杠杆值
 * @returns 格式化后的杠杆字符串
 */
export function formatLeverage(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return '--';

  const num = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (isNaN(num)) return '--';

  return `${Number.parseFloat(num.toString())}x`;
}

/**
 * 获取盈亏颜色
 * @param value 盈亏值
 * @returns 颜色值
 */
export function getPnlColor(value: number | null | undefined): string {
  if (value === null || value === undefined || value === 0) return '#8c8c8c';
  return value > 0 ? '#52c41a' : '#ff4d4f';
}

/**
 * 获取风险等级信息
 * @param ratio 保证金率（小数形式，如0.8表示80%）
 * @param liquidationPrice 强平价格
 * @param markPrice 标记价格
 * @returns 风险信息对象
 */
export function getRiskInfo(
  ratio: number | null | undefined,
  liquidationPrice?: number | null,
  markPrice?: number | null
) {
  if (!ratio) return { color: '#8c8c8c', level: '安全', percentage: 0 };

  const r = Number(ratio);

  // 如果保证金率异常高（超过10倍，即1000%），可能是数据异常，按最高风险处理但不显示极危险
  if (r > 10) {
    return { color: '#ff4d4f', level: '数据异常', percentage: Math.min(r * 100, 999) };
  }

  let riskLevel = '安全';
  let color = '#52c41a';

  // 基于保证金率的风险评估 - 优化阈值，避免异常高值
  if (r >= 0.95) {
    riskLevel = '极危险';
    color = '#ff1744';
  } else if (r >= 0.85) {
    riskLevel = '极高风险';
    color = '#ff4d4f';
  } else if (r >= 0.75) {
    riskLevel = '高风险';
    color = '#ff7875';
  } else if (r >= 0.6) {
    riskLevel = '中高风险';
    color = '#fa8c16';
  } else if (r >= 0.4) {
    riskLevel = '中风险';
    color = '#fadb14';
  } else if (r >= 0.2) {
    riskLevel = '低风险';
    color = '#52c41a';
  }

  // 如果有强平价格，进一步评估风险
  if (liquidationPrice && markPrice && liquidationPrice > 0 && markPrice > 0) {
    const liqPrice = Number(liquidationPrice);
    const currentPrice = Number(markPrice);
    const priceDistance = Math.abs(currentPrice - liqPrice) / currentPrice;

    // 只有在合理的保证金率范围内才考虑强平距离
    if (r <= 1) {
      // 如果距离强平价格很近（小于5%），提升风险等级
      if (priceDistance < 0.05 && r >= 0.7) {
        riskLevel = '极危险';
        color = '#ff1744';
      } else if (priceDistance < 0.1 && r >= 0.6) {
        riskLevel = '极高风险';
        color = '#ff4d4f';
      }
    }
  }

  return { color, level: riskLevel, percentage: Math.min(r * 100, 999) };
}

/**
 * 交易所代码映射
 */
export const EXCHANGE_CODE_MAP: Record<string, string> = {
  okx: 'okx',
  binance: 'Binance',
  huobi: 'Huobi',
  bybit: 'Bybit'
};

/**
 * 产品类型映射
 */
export const INST_TYPE_MAP: Record<string, { label: string; color: string; bgColor: string; icon: string }> = {
  MARGIN: { label: '杠杆', color: '#1890ff', bgColor: '#e6f7ff', icon: '⚡' },
  SWAP: { label: '永续', color: '#52c41a', bgColor: '#f6ffed', icon: '∞' },
  FUTURES: { label: '交割', color: '#fa8c16', bgColor: '#fff7e6', icon: '📅' },
  OPTION: { label: '期权', color: '#722ed1', bgColor: '#f9f0ff', icon: '🎯' }
};

/**
 * 保证金模式映射
 */
export const MARGIN_MODE_MAP: Record<string, { label: string; color: string; icon: string }> = {
  cross: { label: '全仓', color: '#52c41a', icon: '🔗' },
  isolated: { label: '逐仓', color: '#1890ff', icon: '🔒' }
};

/**
 * 持仓方向映射
 */
export const POSITION_SIDE_MAP: Record<string, { label: string; color: string; icon: string; bgColor: string }> = {
  long: { label: '做多', color: '#52c41a', icon: '📈', bgColor: 'rgba(82, 196, 26, 0.1)' },
  short: { label: '做空', color: '#ff4d4f', icon: '📉', bgColor: 'rgba(255, 77, 79, 0.1)' },
  net: { label: '净持仓', color: '#1890ff', icon: '⚖️', bgColor: 'rgba(24, 144, 255, 0.1)' }
};

/**
 * 获取持仓方向显示文本
 */
export function getPositionSideText(side: string): string {
  const sideMap: Record<string, string> = {
    long: '多头',
    short: '空头',
    net: '净持仓'
  };
  return sideMap[side] || side;
}

/**
 * 获取持仓方向颜色
 */
export function getPositionSideColor(side: string): string {
  const colorMap: Record<string, string> = {
    long: 'text-green-500',
    short: 'text-red-500',
    net: 'text-blue-500'
  };
  return colorMap[side] || 'text-gray-500';
}

/**
 * 计算持仓盈亏
 */
export function calculatePnl(
  position: any,
  currentPrice?: number
): {
  unrealizedPnl: number;
  unrealizedPnlRatio: number;
  realizedPnl: number;
} {
  const avgPx = Number.parseFloat(position.averagePrice || position.avgPx || '0');
  const pos = Number.parseFloat(position.positionAmount || position.pos || '0');
  const markPx = currentPrice || Number.parseFloat(position.markPrice || position.markPx || '0');
  const lever = Number.parseFloat(position.leverage || position.lever || '1');

  let unrealizedPnl = 0;
  let unrealizedPnlRatio = 0;

  if (pos !== 0 && avgPx > 0 && markPx > 0) {
    if (position.positionSide === 'long' || position.posSide === 'long') {
      unrealizedPnl = pos * (markPx - avgPx);
    } else if (position.positionSide === 'short' || position.posSide === 'short') {
      unrealizedPnl = pos * (avgPx - markPx);
    }

    // 计算收益率
    const margin = (Math.abs(pos) * avgPx) / lever;
    if (margin > 0) {
      unrealizedPnlRatio = unrealizedPnl / margin;
    }
  }

  const realizedPnl = Number.parseFloat(position.realizedProfitLoss || position.realizedPnl || '0');

  return {
    unrealizedPnl,
    unrealizedPnlRatio,
    realizedPnl
  };
}

/**
 * 获取持仓提示信息
 */
export function getPositionTooltip(position: any): string {
  const pos = Number.parseFloat(position.positionAmount || position.pos || '0');
  const avgPx = Number.parseFloat(position.averagePrice || position.avgPx || '0');
  const notionalUsd = Number.parseFloat(position.positionNotionalUsd || position.notionalUsd || '0');

  const contractAmount = Math.abs(pos);
  const coinAmount = contractAmount * avgPx;

  return `合约数量: ${formatNumber(contractAmount, 0)} 张\n币种数量: ${formatNumber(coinAmount, 4)} ${position.instId?.split('-')[0] || ''}\nUSDT价值: ${formatNumber(notionalUsd, 2)} USDT`;
}

/**
 * 获取保证金信息
 */
export function getMarginInfo(position: any): {
  margin: number;
  marginRatio: number;
  availableMargin: number;
} {
  const pos = Number.parseFloat(position.positionAmount || position.pos || '0');
  const avgPx = Number.parseFloat(position.averagePrice || position.avgPx || '0');
  const lever = Number.parseFloat(position.leverage || position.lever || '1');
  const imr = Number.parseFloat(position.imr || '0');
  const mmr = Number.parseFloat(position.mmr || '0');
  const marginRatio = Number.parseFloat(position.marginRatio || '0');

  const margin = (Math.abs(pos) * avgPx) / lever;
  const ratio = marginRatio || (margin > 0 ? mmr / margin : 0);
  const availableMargin = margin - imr;

  return {
    margin,
    marginRatio: ratio,
    availableMargin
  };
}
