/**
 * 格式化日期时间
 * @param dateString 日期字符串
 * @returns 格式化后的日期字符串
 */
export function formatDateTime(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * 获取相对时间描述
 * @param dateString 日期字符串
 * @returns 相对时间描述
 */
export function getRelativeTime(dateString: string): string {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  // 转换为秒
  const diffSeconds = Math.floor(diff / 1000);
  
  // 小于1分钟
  if (diffSeconds < 60) {
    return '刚刚';
  }
  
  // 小于1小时
  if (diffSeconds < 3600) {
    return `${Math.floor(diffSeconds / 60)}分钟前`;
  }
  
  // 小于1天
  if (diffSeconds < 86400) {
    return `${Math.floor(diffSeconds / 3600)}小时前`;
  }
  
  // 小于30天
  if (diffSeconds < 2592000) {
    return `${Math.floor(diffSeconds / 86400)}天前`;
  }
  
  // 小于1年
  if (diffSeconds < 31536000) {
    return `${Math.floor(diffSeconds / 2592000)}个月前`;
  }
  
  // 大于1年
  return `${Math.floor(diffSeconds / 31536000)}年前`;
} 