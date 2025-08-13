/**
 * 日期格式化工具函数
 */

/**
 * 格式化日期时间
 * @param dateString 日期字符串
 * @param format 格式化模式，默认为 'YYYY-MM-DD HH:mm:ss'
 * @returns 格式化后的日期字符串
 */
export function formatDateTime(dateString: string | Date, format = 'YYYY-MM-DD HH:mm:ss'): string {
  if (!dateString) return '';
  
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  
  if (isNaN(date.getTime())) return '';
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

/**
 * 格式化日期
 * @param dateString 日期字符串
 * @returns 格式化后的日期字符串 (YYYY-MM-DD)
 */
export function formatDate(dateString: string | Date): string {
  return formatDateTime(dateString, 'YYYY-MM-DD');
}

/**
 * 格式化时间
 * @param dateString 日期字符串
 * @returns 格式化后的时间字符串 (HH:mm:ss)
 */
export function formatTime(dateString: string | Date): string {
  return formatDateTime(dateString, 'HH:mm:ss');
}

/**
 * 获取相对时间描述
 * @param dateString 日期字符串
 * @returns 相对时间描述，如 "刚刚"、"5分钟前"、"2小时前" 等
 */
export function getRelativeTime(dateString: string | Date): string {
  if (!dateString) return '';
  
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  if (diff < 0) return '未来时间';
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);
  
  if (seconds < 60) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 30) return `${days}天前`;
  if (months < 12) return `${months}个月前`;
  return `${years}年前`;
}

/**
 * 判断是否为今天
 * @param dateString 日期字符串
 * @returns 是否为今天
 */
export function isToday(dateString: string | Date): boolean {
  if (!dateString) return false;
  
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  const today = new Date();
  
  return date.getFullYear() === today.getFullYear() &&
         date.getMonth() === today.getMonth() &&
         date.getDate() === today.getDate();
}

/**
 * 判断是否为昨天
 * @param dateString 日期字符串
 * @returns 是否为昨天
 */
export function isYesterday(dateString: string | Date): boolean {
  if (!dateString) return false;
  
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  return date.getFullYear() === yesterday.getFullYear() &&
         date.getMonth() === yesterday.getMonth() &&
         date.getDate() === yesterday.getDate();
}

/**
 * 获取友好的日期显示
 * @param dateString 日期字符串
 * @returns 友好的日期显示，如 "今天 14:30"、"昨天 09:15"、"2023-12-01 16:20"
 */
export function getFriendlyDate(dateString: string | Date): string {
  if (!dateString) return '';
  
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  
  if (isToday(date)) {
    return `今天 ${formatTime(date).substring(0, 5)}`;
  }
  
  if (isYesterday(date)) {
    return `昨天 ${formatTime(date).substring(0, 5)}`;
  }
  
  return formatDateTime(date, 'YYYY-MM-DD HH:mm');
}