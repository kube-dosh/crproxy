# 国际化与本地化策略

CRProxy 的管理台和管理 API 支持英文（`en`）与简体中文（`zh-CN`），默认使用英文。

## 运行行为

- 首次打开控制台时使用英文，不根据浏览器语言自动切换。
- 登录页和后台顶部均提供语言切换；选择结果保存在浏览器的 `crproxy-locale` 中。
- 切换语言会同步更新页面标题、导航、表单、表格、提示、错误信息、日期时间格式以及 `<html lang>` 和页面描述。
- 管理 API 使用前端当前语言发送 `Accept-Language`。错误消息和 `Content-Language` 响应头随请求语言变化；未携带语言偏好时返回英文。
- 日期使用 `en-US` 或 `zh-CN` 区域格式；容量单位、摘要、HTTP 状态码和镜像标识保持技术原值。

## 边界

- OCI Distribution API 的协议错误消息保持标准英文。容器客户端、代理和日志工具依赖稳定的协议语义，不应把协议响应视为本地化界面。
- 服务日志、命令行输出、配置键、环境变量和 Prometheus 指标保持英文；这些内容面向运维工具和自动化系统。
- README 提供英文与简体中文版本；设计文档的维护语言不受管理台语言设置影响。

## 开发约定

- 所有新增用户可见文案必须通过 `web/src/lib/i18n.tsx` 的 `t()` 或 `tf`，并在 `web/src/lib/i18n/messages.ts` 中提供英文词条。
- 动态枚举、后端状态和审计消息必须通过 `web/src/lib/labels.ts` 的映射函数输出，不得直接把后端英文状态拼入中文界面。
- 管理 API 新增用户可见错误时，应使用稳定的 `code` 和默认英文 `message`，并在 `internal/localization/localization.go` 中补充中文翻译或代码级回退。
- 前端测试会检查英文词条中是否残留中文、静态 `t()`/`tf` 文案是否缺少英文词条，以及动态标签在英文界面是否泄漏中文。

## English summary

The console and management API support English and Simplified Chinese, defaulting to English without browser-language auto-detection. The selected locale is persisted in the browser, and management API errors negotiate through `Accept-Language`. OCI Distribution protocol errors, service logs, CLI output, configuration keys, and metrics remain English by design for interoperability.
