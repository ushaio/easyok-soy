/**
 * 笔记分类
 */
declare namespace Api {
  namespace Note {
    /** 笔记分类 */
    interface Category {
      /** 分类ID */
      id: number;
      /** 用户ID */
      userId: number;
      /** 分类名称 */
      categoryName: string;
      /** 分类编码 */
      categoryCode: string;
      /** 分类描述 */
      description?: string;
      /** 排序 */
      sortOrder: number;
      /** 删除标志 */
      delFlag: string;
      /** 创建时间 */
      createTime: string;
      /** 更新时间 */
      updateTime: string;
    }

    /** 笔记标签 */
    interface Tag {
      /** 标签ID */
      id: number;
      /** 用户ID */
      userId: number;
      /** 标签名称 */
      tagName: string;
      /** 标签颜色 */
      tagColor: string;
      /** 使用次数 */
      useCount: number;
      /** 删除标志 */
      delFlag: string;
      /** 创建时间 */
      createTime: string;
      /** 更新时间 */
      updateTime: string;
    }

    /** 笔记 */
    interface Note {
      /** 笔记ID */
      id: number;
      /** 用户ID */
      userId: number;
      /** 分类ID */
      categoryId?: number;
      /** 笔记标题 */
      title: string;
      /** 笔记内容 */
      content: string;
      /** 笔记类型 */
      noteType: 'personal' | 'trading' | 'market';
      /** 查看次数 */
      viewCount: number;
      /** 是否收藏 */
      isFavorite: string;
      /** 备注 */
      remark?: string;
      /** 删除标志 */
      delFlag: string;
      /** 创建者 */
      createBy: string;
      /** 创建时间 */
      createTime: string;
      /** 更新者 */
      updateBy: string;
      /** 更新时间 */
      updateTime: string;
      /** 分类名称 */
      categoryName?: string;
      /** 关联标签 */
      tags?: Tag[];
      /** 标签名称数组 */
      tagNames?: string[];
    }

    /** 笔记查询参数 */
    interface NoteQuery {
      /** 笔记标题 */
      title?: string;
      /** 分类ID */
      categoryId?: number;
      /** 笔记类型 */
      noteType?: string;
      /** 是否收藏 */
      isFavorite?: string;
      /** 标签名称 */
      tagNames?: string[];
      /** 开始时间 */
      beginTime?: string;
      /** 结束时间 */
      endTime?: string;
    }

    /** 笔记创建/更新参数 */
    interface NoteForm {
      /** 笔记ID */
      id?: number;
      /** 分类ID */
      categoryId?: number;
      /** 笔记标题 */
      title: string;
      /** 笔记内容 */
      content: string;
      /** 笔记类型 */
      noteType: 'personal' | 'trading' | 'market';
      /** 是否收藏 */
      isFavorite?: string;
      /** 备注 */
      remark?: string;
      /** 标签名称数组 */
      tagNames?: string[];
    }

    /** 分类查询参数 */
    interface CategoryQuery {
      /** 分类名称 */
      categoryName?: string;
      /** 分类编码 */
      categoryCode?: string;
    }

    /** 分类创建/更新参数 */
    interface CategoryForm {
      /** 分类ID */
      id?: number;
      /** 分类名称 */
      categoryName: string;
      /** 分类编码 */
      categoryCode: string;
      /** 分类描述 */
      description?: string;
      /** 排序 */
      sortOrder: number;
    }

    /** 标签查询参数 */
    interface TagQuery {
      /** 标签名称 */
      tagName?: string;
    }

    /** 标签创建/更新参数 */
    interface TagForm {
      /** 标签ID */
      id?: number;
      /** 标签名称 */
      tagName: string;
      /** 标签颜色 */
      tagColor: string;
    }

    /** 搜索参数 */
    interface SearchQuery {
      /** 搜索关键词 */
      keyword: string;
      /** 分类ID */
      categoryId?: number;
      /** 笔记类型 */
      noteType?: string;
      /** 标签名称 */
      tagNames?: string[];
    }

    /** 统计信息 */
    interface Statistics {
      /** 总笔记数 */
      totalNotes: number;
      /** 个人笔记数 */
      personalNotes: number;
      /** 交易复盘数 */
      tradingNotes: number;
      /** 市场分析数 */
      marketNotes: number;
      /** 收藏笔记数 */
      favoriteNotes: number;
      /** 分类统计 */
      categoryStats: Array<{
        categoryName: string;
        count: number;
      }>;
      /** 标签统计 */
      tagStats: Array<{
        tagName: string;
        count: number;
      }>;
    }
  }
}
