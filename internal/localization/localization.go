// Package localization provides request-scoped language negotiation and
// translations for user-facing management API messages.
package localization

import (
	"net/http"
	"strconv"
	"strings"
)

type Locale string

const (
	English           Locale = "en"
	SimplifiedChinese Locale = "zh-CN"
)

// FromRequest resolves the preferred language without using implicit browser
// defaults on the server. The console and API clients should send an explicit
// Accept-Language header; requests without one remain English by default.
func FromRequest(r *http.Request) Locale {
	if r == nil {
		return English
	}
	if value := strings.TrimSpace(r.Header.Get("X-CRProxy-Locale")); value != "" {
		if locale, ok := parseLocale(value); ok {
			return locale
		}
	}
	return FromAcceptLanguage(r.Header.Get("Accept-Language"))
}

func FromAcceptLanguage(value string) Locale {
	type candidate struct {
		locale Locale
		q      float64
		order  int
	}
	var candidates []candidate
	for index, part := range strings.Split(value, ",") {
		fields := strings.Split(strings.TrimSpace(part), ";")
		locale, ok := parseLocale(strings.TrimSpace(fields[0]))
		if !ok {
			continue
		}
		q := 1.0
		for _, parameter := range fields[1:] {
			key, raw, found := strings.Cut(strings.TrimSpace(parameter), "=")
			if !found || !strings.EqualFold(strings.TrimSpace(key), "q") {
				continue
			}
			parsed, err := strconv.ParseFloat(strings.TrimSpace(raw), 64)
			if err == nil {
				q = parsed
			}
		}
		if q > 0 {
			candidates = append(candidates, candidate{locale: locale, q: q, order: index})
		}
	}
	if len(candidates) == 0 {
		return English
	}
	best := candidates[0]
	for _, item := range candidates[1:] {
		if item.q > best.q || (item.q == best.q && item.order < best.order) {
			best = item
		}
	}
	return best.locale
}

func parseLocale(value string) (Locale, bool) {
	value = strings.ToLower(strings.TrimSpace(value))
	switch {
	case value == "zh", strings.HasPrefix(value, "zh-"), strings.HasPrefix(value, "zh_"):
		return SimplifiedChinese, true
	case value == "en", strings.HasPrefix(value, "en-"), strings.HasPrefix(value, "en_"):
		return English, true
	default:
		return "", false
	}
}

func TranslateAPIError(locale Locale, code, message string) string {
	if locale != SimplifiedChinese {
		return message
	}
	if translated, ok := zhMessages[message]; ok {
		return translated
	}
	if translated, ok := zhCodeMessages[code]; ok {
		return translated
	}
	return "请求失败"
}

var zhMessages = map[string]string{
	"active token limit reached":                                          "活动访问令牌数量已达上限",
	"administrator permission is required for this configuration section": "此配置分区需要管理员权限",
	"an active token with this name already exists":                       "同名活动访问令牌已存在",
	"at least one field must be provided":                                 "至少需要提供一个字段",
	"at least one scope is required":                                      "至少需要选择一个权限范围",
	"authentication required":                                             "需要登录",
	"before must be a non-negative integer":                               "before 参数必须是非负整数",
	"cache repositories must be removed through cache eviction":           "代理缓存仓库必须通过缓存清理移除",
	"configuration was changed by another administrator":                  "配置已被其他管理员修改",
	"CSRF token is missing or invalid":                                    "CSRF 令牌缺失或无效",
	"current password is incorrect":                                       "当前密码不正确",
	"digest is invalid":                                                   "镜像摘要无效",
	"expiresInDays must be between 0 and 3650":                            "有效期天数必须在 0 到 3650 之间",
	"group_by must be upstream or repository":                             "group_by 必须为 upstream 或 repository",
	"hours must be between 1 and 168":                                     "小时数必须在 1 到 168 之间",
	"insufficient permissions":                                            "权限不足",
	"internal server error":                                               "服务器内部错误",
	"internal server failed":                                              "服务器内部错误",
	"invalid JSON request body":                                           "JSON 请求体无效",
	"invalid role":                                                        "角色无效",
	"invalid test URL":                                                    "测试地址无效",
	"job not found":                                                       "任务不存在",
	"kind must be blob or manifest":                                       "类型必须为 blob 或 manifest",
	"manifest not found":                                                  "镜像清单不存在",
	"mode must be quick or full":                                          "检查模式必须为 quick 或 full",
	"only administrators can list other users' tokens":                    "只有管理员可以查看其他用户的访问令牌",
	"password change is required before using the management API":         "使用管理 API 前必须修改密码",
	"password is too long":                                                "密码过长",
	"password must be at least 12 characters":                             "密码至少需要 12 个字符",
	"password must not equal username":                                    "密码不能与用户名相同",
	"provide either repositoryId or digests, not both":                    "repositoryId 和 digests 只能提供其中一个",
	"repository id is invalid":                                            "仓库 ID 无效",
	"repository not found":                                                "仓库不存在",
	"repositoryId or digests is required":                                 "必须提供 repositoryId 或 digests",
	"request origin is not allowed":                                       "请求来源不被允许",
	"runtime configuration is not initialized":                            "运行时配置尚未初始化",
	"runtime configuration is unavailable":                                "运行时配置不可用",
	"tag is invalid":                                                      "标签无效",
	"tag not found":                                                       "标签不存在",
	"the last active administrator cannot be deleted":                     "不能删除最后一个活动管理员",
	"the last active administrator cannot be disabled or demoted":         "不能停用或降级最后一个活动管理员",
	"token name must be between 1 and 100 characters":                     "访问令牌名称长度必须为 1 到 100 个字符",
	"token not found":                                                     "访问令牌不存在",
	"token scope exceeds your permissions":                                "访问令牌权限超出当前账号权限",
	"too many login attempts":                                             "登录尝试过于频繁",
	"unknown runtime configuration section":                               "未知的运行时配置分区",
	"upstream already exists or was changed concurrently":                 "上游仓库已存在或已被并发修改",
	"upstream id cannot be changed":                                       "上游仓库 ID 不可修改",
	"upstream id, name, route host or route prefix already exists":        "上游仓库 ID、名称、访问域名或路径前缀已存在",
	"upstream not found":                                                  "上游仓库不存在",
	"upload not found":                                                    "上传会话不存在",
	"url must be an absolute HTTP(S) URL":                                 "URL 必须是完整的 HTTP(S) 地址",
	"user not found":                                                      "用户不存在",
	"username already exists":                                             "用户名已存在",
	"username must be 1-64 characters and use only letters, numbers, dot, underscore or hyphen": "用户名长度必须为 1 到 64 个字符，且只能包含字母、数字、点、下划线或连字符",
	"username or password is incorrect":          "用户名或密码错误",
	"you cannot delete your own account":         "不能删除当前登录账号",
	"you cannot disable or change your own role": "不能停用当前登录账号或修改自己的角色",
}

var zhCodeMessages = map[string]string{
	"invalid_kind":             "类型无效",
	"invalid_limit":            "分页参数无效",
	"invalid_offset":           "偏移量无效",
	"invalid_query":            "查询参数无效",
	"invalid_role":             "角色无效",
	"invalid_runtime_config":   "运行时配置无效",
	"invalid_scopes":           "权限范围无效",
	"invalid_storage_settings": "存储设置无效",
	"invalid_upstream":         "上游仓库配置无效",
	"invalid_username":         "用户名格式无效",
	"proxy_config_invalid":     "出站代理配置无效",
	"proxy_test_failed":        "出站代理连接测试失败",
	"upstream_unreachable":     "无法连接上游仓库",
	"weak_password":            "密码不符合安全要求",
}
