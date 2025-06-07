import { request } from '../../request';

/**
 * 笔记列表项
 */
export interface NoteItem {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createTime: string;
  updateTime?: string;
}

/**
 * 笔记详情
 */
export interface NoteDetail extends NoteItem {}

/**
 * 笔记创建参数
 */
export interface NoteCreateParams {
  title: string;
  content: string;
  tags: string[];
}

/**
 * 笔记更新参数
 */
export interface NoteUpdateParams extends NoteCreateParams {
  id: string;
}

/**
 * 获取笔记列表
 */
export function getNoteList() {
  return request<NoteItem[]>({
    url: '/feature/note/list',
    method: 'get'
  });
}

/**
 * 获取笔记详情
 * @param id 笔记ID
 */
export function getNoteDetail(id: string) {
  return request<NoteDetail>({
    url: `/feature/note/${id}`,
    method: 'get'
  });
}

/**
 * 创建笔记
 * @param params 创建参数
 */
export function createNote(params: NoteCreateParams) {
  return request({
    url: '/feature/note',
    method: 'post',
    data: params
  });
}

/**
 * 更新笔记
 * @param params 更新参数
 */
export function updateNote(params: NoteUpdateParams) {
  return request({
    url: `/feature/note/${params.id}`,
    method: 'put',
    data: params
  });
}

/**
 * 删除笔记
 * @param id 笔记ID
 */
export function deleteNote(id: string) {
  return request({
    url: `/feature/note/${id}`,
    method: 'delete'
  });
} 