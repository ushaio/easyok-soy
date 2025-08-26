import type { CustomRoute, ElegantConstRoute, ElegantRoute } from '@elegant-router/types';
import { generatedRoutes } from '../elegant/routes';
import { layouts, views } from '../elegant/imports';
import { transformElegantRoutesToVueRoutes } from '../elegant/transform';

/**
 * custom routes
 *
 * @link https://github.com/soybeanjs/elegant-router?tab=readme-ov-file#custom-route
 */
const customRoutes: CustomRoute[] = [];

/** create routes when the auth route mode is static */
export function createStaticRoutes() {
  const constantRoutes: ElegantRoute[] = [];

  const authRoutes: ElegantRoute[] = [];

  [...customRoutes, ...generatedRoutes].forEach(item => {
    if (item.meta?.constant) {
      constantRoutes.push(item);
    } else {
      authRoutes.push(item);
    }
  });

  return {
    constantRoutes,
    authRoutes
  };
}

const dynamicConstantRoutes: ElegantRoute[] = [
  {
    name: 'home',
    path: '/home',
    component: 'layout.base$view.home',
    meta: {
      title: 'home',
      i18nKey: 'route.home',
      icon: 'mdi:monitor-dashboard',
      order: -1
    }
  },
  // 非数据库配置：
  {
    name: 'dashboard',
    path: '/dashboard',
    component: 'layout.base$view.dashboard',
    meta: {
      title: '工作台',
      icon: 'mdi:monitor-dashboard',
      order: -1
    }
  },
  {
    name: 'okx',
    path: '/okx',
    component: 'layout.base',
    meta: {
      title: 'okx',
      icon: 'token-branded:okx',
    },
    children: [
      {
        name: 'okx_instrument',
        path: '/okx/instrument',
        component: 'view.okx_instrument',
        meta: {
          title: '行情',
          icon: 'hugeicons:market-analysis'
        }
      },
      {
        name: 'okx_position',
        path: '/okx/position',
        component: 'view.okx_position',
        meta: {
          title: '持仓',
          icon: 'stash:hand-holding-dollar-light'
        }
      },
      {
        name: 'okx_history',
        path: '/okx/history',
        component: 'view.okx_history',
        meta: {
          title: '历史交易',
        }
      },
      {
        name: 'okx_trade',
        path: '/okx/trade',
        component: 'view.okx_trade',
        meta: {
          title: '交易',
          icon: 'hugeicons:bitcoin-transaction',
          multiTab: true,
          hideInMenu: true
        }
      }
    ]
  },
  {
    name: 'feature',
    path: '/feature',
    component: 'layout.base',
    meta: {
      title: '特色功能'
    },
    children: [
      {
        name: 'feature_note_add',
        path: '/feature/note/add',
        component: 'view.feature_note_add',
        meta: {
          title: '新增笔记',
          hideInMenu: true,
          multiTab: true,
          activeMenu: 'feature_note'
        }
      },
      {
        name: 'feature_note_edit',
        path: '/feature/note/edit',
        component: 'view.feature_note_edit',
        meta: {
          title: '编辑笔记',
          hideInMenu: true,
          multiTab: true,
          activeMenu: 'feature_note'
        }
      },
      {
        name: 'feature_note_detail',
        path: '/feature/note/detail',
        component: 'view.feature_note_detail',
        meta: {
          title: '笔记详情',
          hideInMenu: true,
          multiTab: true,
          activeMenu: 'feature_note'
        }
      }
    ]
  },
  {
    name: '403',
    path: '/403',
    component: 'layout.blank$view.403',
    meta: {
      title: '403',
      i18nKey: 'route.403',
      constant: true,
      hideInMenu: true
    }
  },
  {
    name: '404',
    path: '/404',
    component: 'layout.blank$view.404',
    meta: {
      title: '404',
      i18nKey: 'route.404',
      constant: true,
      hideInMenu: true
    }
  },
  {
    name: '500',
    path: '/500',
    component: 'layout.blank$view.500',
    meta: {
      title: '500',
      i18nKey: 'route.500',
      constant: true,
      hideInMenu: true
    }
  },
  {
    name: 'login',
    path: '/login/:module(pwd-login|code-login|register|reset-pwd|bind-wechat)?',
    component: 'layout.blank$view.login',
    props: true,
    meta: {
      title: 'login',
      i18nKey: 'route.login',
      constant: true,
      hideInMenu: true
    }
  },
  {
    name: 'iframe-page',
    path: '/iframe-page/:url',
    component: 'layout.base$view.iframe-page',
    props: true,
    meta: {
      title: 'iframe-page',
      i18nKey: 'route.iframe-page',
      constant: true,
      hideInMenu: true,
      keepAlive: true,
      icon: 'material-symbols:iframe-outline'
    }
  },
  {
    name: 'social-callback',
    path: '/social-callback',
    component: 'layout.blank$view.social-callback',
    meta: {
      title: 'social-callback',
      i18nKey: 'route.social-callback',
      constant: true,
      hideInMenu: true,
      icon: 'simple-icons:authy'
    }
  },
  {
    name: 'user-center',
    path: '/user-center',
    component: 'layout.base$view.user-center',
    meta: {
      title: 'user-center',
      i18nKey: 'route.user-center',
      icon: 'material-symbols:account-circle-full',
      hideInMenu: true
    }
  }
];

/** create routes when the auth route mode is static */
export function createDynamicRoutes() {
  const constantRoutes: ElegantConstRoute[] = [];

  const authRoutes: ElegantConstRoute[] = [];

  [...customRoutes, ...dynamicConstantRoutes].forEach(item => {
    if (item.meta?.constant) {
      constantRoutes.push(item);
    } else {
      authRoutes.push(item);
    }
  });

  return {
    constantRoutes,
    authRoutes
  };
}

/**
 * Get auth vue routes
 *
 * @param routes Elegant routes
 */
export function getAuthVueRoutes(routes: ElegantConstRoute[]) {
  return transformElegantRoutesToVueRoutes(routes, layouts, views);
}
