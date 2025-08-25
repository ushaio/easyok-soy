import { request } from '@/service/request';

/**
 * 笔记管理API
 */

// ==================== 笔记接口 ====================

/**
 * 查询笔记列表
 */
export function getNoteList(params?: Api.Note.NoteQuery) {
  return request<Api.Note.Note[]>({
    url: '/note/list',
    method: 'get',
    params
  });
}

/**
 * 获取笔记详情
 */
export function getNoteDetail(id: number) {
  return request<Api.Note.Note>({
    url: `/note/${id}`,
    method: 'get'
  });
}

/**
 * 创建笔记
 */
export function createNote(data: Api.Note.NoteForm) {
  return request({
    url: '/note',
    method: 'post',
    data
  });
}

/**
 * 更新笔记
 */
export function updateNote(data: Api.Note.NoteForm) {
  return request({
    url: '/note',
    method: 'put',
    data
  });
}

/**
 * 删除笔记
 */
export function deleteNote(ids: number[]) {
  return request({
    url: `/note/${ids.join(',')}`,
    method: 'delete'
  });
}

/**
 * 收藏/取消收藏笔记
 */
export function toggleNoteFavorite(id: number, isFavorite: string) {
  return request({
    url: `/note/${id}/favorite`,
    method: 'put',
    data: { isFavorite }
  });
}

/**
 * 导出笔记
 */
export function exportNotes(params?: Api.Note.NoteQuery) {
  return request({
    url: '/note/export',
    method: 'post',
    data: params,
    responseType: 'blob'
  });
}

// ==================== 分类接口 ====================

/**
 * 查询笔记分类列表
 */
export function getCategoryList(params?: Api.Note.CategoryQuery) {
  return request<Api.Note.Category[]>({
    url: '/note/category/list',
    method: 'get',
    params
  });
}

/**
 * 获取分类详情
 */
export function getCategoryDetail(id: number) {
  return request<Api.Note.Category>({
    url: `/note/category/${id}`,
    method: 'get'
  });
}

/**
 * 创建分类
 */
export function createCategory(data: Api.Note.CategoryForm) {
  return request({
    url: '/note/category',
    method: 'post',
    data
  });
}

/**
 * 更新分类
 */
export function updateCategory(data: Api.Note.CategoryForm) {
  return request({
    url: '/note/category',
    method: 'put',
    data
  });
}

/**
 * 删除分类
 */
export function deleteCategory(ids: number[]) {
  return request({
    url: `/note/category/${ids.join(',')}`,
    method: 'delete'
  });
}

// ==================== 标签接口 ====================

/**
 * 查询标签列表
 */
export function getTagList(params?: Api.Note.TagQuery) {
  return request<Api.Note.Tag[]>({
    url: '/note/tag/list',
    method: 'get',
    params
  });
}

/**
 * 获取标签详情
 */
export function getTagDetail(id: number) {
  return request<Api.Note.Tag>({
    url: `/note/tag/${id}`,
    method: 'get'
  });
}

/**
 * 创建标签
 */
export function createTag(data: Api.Note.TagForm) {
  return request({
    url: '/note/tag',
    method: 'post',
    data
  });
}

/**
 * 更新标签
 */
export function updateTag(data: Api.Note.TagForm) {
  return request({
    url: '/note/tag',
    method: 'put',
    data
  });
}

/**
 * 删除标签
 */
export function deleteTag(ids: number[]) {
  return request({
    url: `/note/tag/${ids.join(',')}`,
    method: 'delete'
  });
}

/**
 * 清理无用标签
 */
export function cleanupTags() {
  return request<number>({
    url: '/note/tag/cleanup',
    method: 'delete'
  });
}

// ==================== 搜索和统计接口 ====================

/**
 * 搜索笔记
 */
export function searchNotes(params: Api.Note.SearchQuery) {
  return request<Api.Note.Note[]>({
    url: '/note/search',
    method: 'post',
    data: params
  });
}

/**
 * 获取笔记统计信息
 */
export function getNoteStatistics() {
  return request<Api.Note.Statistics>({
    url: '/note/statistics',
    method: 'get'
  });
}
