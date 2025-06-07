import { request } from '../request';

/** Get tenant list */
export function fetchTenantList() {
  return request<Api.Auth.LoginTenant>({
    url: '/auth/tenant/list',
    method: 'get'
  });
}

/** Get image code */
export function fetchCaptchaCode() {
  return request<Api.Auth.CaptchaCode>({
    url: '/auth/code',
    method: 'get'
  });
}

/**
 * Login
 *
 * @param username User name
 * @param password Password
 */
export function fetchLogin(data: Api.Auth.PwdLoginForm) {
  return request<Api.Auth.LoginToken>({
    url: '/auth/login',
    method: 'post',
    headers: {
      isToken: false,
      isEncrypt: true,
      repeatSubmit: false
    },
    data
  });
}

/** social login callback */
export function fetchSocialLoginCallback(data: Api.Auth.SocialLoginForm) {
  return request({
    url: '/auth/social/callback',
    method: 'post',
    data
  });
}

/** Register */
export function fetchRegister(data: Api.Auth.RegisterForm) {
  return request<Api.Auth.LoginToken>({
    url: '/auth/register',
    method: 'post',
    headers: {
      isToken: false,
      isEncrypt: true,
      repeatSubmit: false
    },
    data
  });
}

/** Get user info */
export function fetchGetUserInfo() {
  return request<Api.Auth.UserInfo>({ url: '/system/user/getInfo' });
}

/** Logout */
export function fetchLogout() {
  if (import.meta.env.VITE_APP_SSE === 'Y') {
    request({
      url: '/resource/sse/close',
      method: 'get'
    });
  }
  return request({
    url: '/auth/logout',
    method: 'post'
  });
}

/** Web3 wallet login */
export function fetchWeb3Login(data: Api.Auth.Web3LoginForm) {
  return request<Api.Auth.LoginToken>({
    url: '/auth/web3/login',
    method: 'post',
    headers: {
      isToken: false,
      repeatSubmit: false
    },
    data
  });
}

/** Bind wallet address to user account */
export function fetchBindWallet(data: Api.Auth.BindWalletForm) {
  return request({
    url: '/auth/web3/bind',
    method: 'post',
    data
  });
}

/** Get wallet login nonce */
export function fetchWalletNonce(walletAddress: string) {
  return request<Api.Auth.WalletNonce>({
    url: `/auth/web3/nonce/${walletAddress}`,
    method: 'get',
    headers: {
      isToken: false
    }
  });
}

/** Check if wallet address is registered */
export function fetchCheckWalletRegistered(walletAddress: string) {
  return request<boolean>({
    url: `/auth/web3/check/${walletAddress}`,
    method: 'get',
    headers: {
      isToken: false
    }
  });
}

/** Unbind wallet from current user */
export function fetchUnbindWallet() {
  return request({
    url: '/auth/web3/unbind',
    method: 'delete'
  });
}

/** Get current user's wallet info */
export function fetchWalletInfo() {
  return request<string>({
    url: '/auth/web3/wallet-info',
    method: 'get'
  });
}
