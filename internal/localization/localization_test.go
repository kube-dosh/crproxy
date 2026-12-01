package localization

import (
	"net/http"
	"testing"
)

func TestFromRequestDefaultsToEnglish(t *testing.T) {
	request := httptestRequest(t, "")
	if got := FromRequest(request); got != English {
		t.Fatalf("expected English, got %q", got)
	}
}

func TestFromRequestHonorsExplicitLocale(t *testing.T) {
	request := httptestRequest(t, "")
	request.Header.Set("X-CRProxy-Locale", "zh-CN")
	if got := FromRequest(request); got != SimplifiedChinese {
		t.Fatalf("expected SimplifiedChinese, got %q", got)
	}
}

func TestFromAcceptLanguageHonorsQualityAndOrder(t *testing.T) {
	tests := []struct {
		header string
		want   Locale
	}{
		{"zh-CN,zh;q=0.9,en;q=0.5", SimplifiedChinese},
		{"en-US,en;q=0.9,zh;q=0.4", English},
		{"zh;q=0.2,en;q=0.8", English},
		{"zh;q=0,en;q=0.5", English},
		{"fr-FR", English},
	}
	for _, test := range tests {
		if got := FromAcceptLanguage(test.header); got != test.want {
			t.Errorf("FromAcceptLanguage(%q) = %q, want %q", test.header, got, test.want)
		}
	}
}

func TestTranslateAPIError(t *testing.T) {
	if got := TranslateAPIError(English, "invalid_credentials", "username or password is incorrect"); got != "username or password is incorrect" {
		t.Fatalf("English message changed: %q", got)
	}
	if got := TranslateAPIError(SimplifiedChinese, "invalid_credentials", "username or password is incorrect"); got != "用户名或密码错误" {
		t.Fatalf("unexpected Chinese translation: %q", got)
	}
	if got := TranslateAPIError(SimplifiedChinese, "weak_password", "password must contain a symbol"); got != "密码不符合安全要求" {
		t.Fatalf("unexpected code fallback: %q", got)
	}
	if got := TranslateAPIError(SimplifiedChinese, "unknown_code", "unmapped English"); got != "请求失败" {
		t.Fatalf("unexpected default translation: %q", got)
	}
}

func httptestRequest(t *testing.T, acceptLanguage string) *http.Request {
	t.Helper()
	request, err := http.NewRequest(http.MethodGet, "/api/v1/test", nil)
	if err != nil {
		t.Fatal(err)
	}
	if acceptLanguage != "" {
		request.Header.Set("Accept-Language", acceptLanguage)
	}
	return request
}
