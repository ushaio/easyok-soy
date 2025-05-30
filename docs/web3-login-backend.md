# Web3钱包登录后端实现方案

## 1. 功能说明

为easyok-server后端系统添加Web3钱包登录功能，支持用户通过OKX钱包等Web3钱包进行登录验证。

## 2. 接口说明

### 2.1 获取钱包登录随机数
- **接口路径**: `GET /auth/web3/nonce/{walletAddress}`
- **功能**: 为指定钱包地址生成登录用的随机数nonce
- **参数**: 
  - `walletAddress`: 钱包地址 (路径参数)

### 2.2 Web3钱包登录
- **接口路径**: `POST /auth/web3/login`
- **功能**: 验证钱包签名并完成登录
- **请求体**: Web3LoginForm

### 2.3 绑定钱包地址
- **接口路径**: `POST /auth/web3/bind`
- **功能**: 将钱包地址绑定到现有用户账户
- **请求体**: BindWalletForm

## 3. 请求/响应参数

### 3.1 获取nonce接口

**响应参数 (WalletNonce)**
| 字段名 | 类型 | 说明 |
|-------|------|------|
| nonce | String | 随机数字符串 |
| message | String | 签名消息模板 |

**响应示例**:
```json
{
  "code": 200,
  "msg": "操作成功",
  "data": {
    "nonce": "abc123def456",
    "message": "欢迎登录EasyOK系统\n钱包地址: {address}\n随机数: {nonce}\n时间: 2024-01-01T10:00:00Z"
  }
}
```

### 3.2 Web3登录接口

**请求参数 (Web3LoginForm)**
| 字段名 | 类型 | 必填 | 说明 |
|-------|------|------|------|
| walletAddress | String | 是 | 钱包地址 |
| signature | String | 是 | 签名数据 |
| message | String | 是 | 签名消息 |
| nonce | String | 是 | 随机数 |
| tenantId | String | 否 | 租户ID，默认000000 |
| clientId | String | 否 | 客户端ID |
| grantType | String | 否 | 授权类型，固定web3 |

**响应参数 (LoginToken)**
| 字段名 | 类型 | 说明 |
|-------|------|------|
| access_token | String | 访问令牌 |
| refresh_token | String | 刷新令牌 |
| expire_in | Number | 令牌有效期(秒) |
| refresh_expire_in | Number | 刷新令牌有效期(秒) |

### 3.3 绑定钱包接口

**请求参数 (BindWalletForm)**
| 字段名 | 类型 | 必填 | 说明 |
|-------|------|------|------|
| walletAddress | String | 是 | 钱包地址 |
| signature | String | 是 | 签名数据 |
| message | String | 是 | 签名消息 |
| nonce | String | 是 | 随机数 |

## 4. 功能逻辑说明

### 4.1 登录流程
1. **生成nonce**: 前端调用`/auth/web3/nonce/{address}`获取随机数
2. **用户签名**: 前端使用钱包对包含nonce的消息进行签名
3. **验证签名**: 后端验证签名的有效性
4. **用户匹配**: 根据钱包地址查找对应的用户账户
5. **生成令牌**: 验证通过后生成JWT令牌
6. **返回结果**: 返回登录成功信息和令牌

### 4.2 签名验证逻辑
- 使用椭圆曲线数字签名算法(ECDSA)验证签名
- 验证签名是否由对应私钥签署
- 检查nonce是否有效(未使用且未过期)
- 验证消息格式是否正确

### 4.3 安全机制
- **Nonce防重放**: 每个nonce只能使用一次
- **时间窗口**: nonce设置5分钟有效期
- **钱包绑定**: 钱包地址必须预先绑定到用户账户
- **签名验证**: 严格验证ECDSA签名

## 5. 数据库设计

### 5.1 用户表扩展字段
```sql
-- 在sys_user表中添加钱包相关字段
ALTER TABLE sys_user 
ADD COLUMN wallet_address VARCHAR(42) COMMENT '钱包地址',
ADD COLUMN wallet_type VARCHAR(20) DEFAULT 'okx' COMMENT '钱包类型',
ADD COLUMN wallet_bind_time DATETIME COMMENT '钱包绑定时间';

-- 添加钱包地址唯一索引
CREATE UNIQUE INDEX idx_wallet_address ON sys_user(wallet_address) WHERE wallet_address IS NOT NULL;
```

### 5.2 钱包登录nonce表
```sql
-- 创建钱包登录nonce记录表
CREATE TABLE sys_wallet_nonce (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    wallet_address VARCHAR(42) NOT NULL COMMENT '钱包地址',
    nonce VARCHAR(64) NOT NULL COMMENT '随机数',
    message TEXT NOT NULL COMMENT '签名消息',
    used_flag CHAR(1) DEFAULT 'N' COMMENT '是否已使用 Y-已使用 N-未使用',
    expire_time DATETIME NOT NULL COMMENT '过期时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_wallet_address (wallet_address),
    INDEX idx_nonce (nonce),
    INDEX idx_expire_time (expire_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='钱包登录nonce表';
```

### 5.3 钱包登录日志表
```sql
-- 创建钱包登录记录表
CREATE TABLE sys_wallet_login_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT COMMENT '用户ID',
    wallet_address VARCHAR(42) NOT NULL COMMENT '钱包地址',
    signature TEXT NOT NULL COMMENT '签名数据',
    login_status CHAR(1) DEFAULT '1' COMMENT '登录状态 1-成功 0-失败',
    error_msg VARCHAR(500) COMMENT '错误信息',
    login_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '登录时间',
    ip_address VARCHAR(50) COMMENT '登录IP',
    user_agent VARCHAR(500) COMMENT '用户代理',
    INDEX idx_wallet_address (wallet_address),
    INDEX idx_user_id (user_id),
    INDEX idx_login_time (login_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='钱包登录记录表';
```

## 6. 后端实现示例

### 6.1 Controller层
```java
@RestController
@RequestMapping("/auth/web3")
public class Web3AuthController {
    
    @GetMapping("/nonce/{walletAddress}")
    public R<WalletNonce> getNonce(@PathVariable String walletAddress) {
        return R.ok(web3AuthService.generateNonce(walletAddress));
    }
    
    @PostMapping("/login")
    public R<LoginToken> login(@RequestBody Web3LoginForm form) {
        return R.ok(web3AuthService.login(form));
    }
    
    @PostMapping("/bind")
    public R<Void> bindWallet(@RequestBody BindWalletForm form) {
        web3AuthService.bindWallet(form);
        return R.ok();
    }
}
```

### 6.2 Service层核心逻辑
```java
@Service
public class Web3AuthServiceImpl implements Web3AuthService {
    
    public WalletNonce generateNonce(String walletAddress) {
        // 1. 生成随机nonce
        String nonce = generateRandomString(32);
        
        // 2. 构造签名消息
        String message = buildSignMessage(walletAddress, nonce);
        
        // 3. 保存nonce到数据库
        saveNonce(walletAddress, nonce, message);
        
        return new WalletNonce(nonce, message);
    }
    
    public LoginToken login(Web3LoginForm form) {
        // 1. 验证nonce有效性
        validateNonce(form.getWalletAddress(), form.getNonce());
        
        // 2. 验证签名
        boolean validSignature = verifySignature(
            form.getMessage(), 
            form.getSignature(), 
            form.getWalletAddress()
        );
        
        if (!validSignature) {
            throw new ServiceException("签名验证失败");
        }
        
        // 3. 查找用户
        SysUser user = userService.selectByWalletAddress(form.getWalletAddress());
        if (user == null) {
            throw new ServiceException("钱包地址未绑定用户");
        }
        
        // 4. 标记nonce已使用
        markNonceUsed(form.getNonce());
        
        // 5. 生成JWT令牌
        return tokenService.createToken(user);
    }
    
    private boolean verifySignature(String message, String signature, String address) {
        // 使用Web3j或其他库验证ECDSA签名
        // 实现椭圆曲线数字签名验证逻辑
        return ECDSASignatureVerifier.verify(message, signature, address);
    }
}
```

## 7. 其他建议

### 7.1 安全建议
1. **HTTPS强制**: 所有Web3登录接口必须使用HTTPS
2. **速率限制**: 对nonce生成和登录接口进行速率限制
3. **IP白名单**: 可配置钱包登录的IP白名单功能
4. **审计日志**: 记录所有钱包登录尝试和结果

### 7.2 用户体验优化
1. **钱包绑定流程**: 提供便捷的钱包绑定界面
2. **多钱包支持**: 支持一个用户绑定多个钱包地址
3. **登录提示**: 清晰的签名提示和错误信息
4. **备用登录**: 保留传统密码登录作为备用方式

### 7.3 监控和运维
1. **登录统计**: 统计Web3登录成功率和使用情况
2. **异常告警**: 对异常登录行为进行告警
3. **性能监控**: 监控签名验证的性能表现
4. **日志分析**: 建立完善的日志分析体系

### 7.4 扩展功能
1. **多链支持**: 未来可扩展支持多个区块链网络
2. **NFT权限**: 基于NFT持有情况的访问权限控制
3. **DeFi集成**: 与DeFi协议的深度集成
4. **Web3身份**: 支持DID等去中心化身份标准 