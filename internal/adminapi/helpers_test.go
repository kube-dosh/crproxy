package adminapi

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestWriteAPIErrorUsesRequestLocale(t *testing.T) {
	tests := []struct {
		name       string
		header     string
		wantStatus int
		wantCode   string
		wantText   string
	}{
		{name: "default English", wantStatus: http.StatusBadRequest, wantCode: "invalid_credentials", wantText: "username or password is incorrect"},
		{name: "explicit Chinese", header: "zh-CN,zh;q=0.9", wantStatus: http.StatusBadRequest, wantCode: "invalid_credentials", wantText: "用户名或密码错误"},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodPost, "/api/v1/auth/login", nil)
			if test.header != "" {
				request.Header.Set("Accept-Language", test.header)
			}
			recorder := httptest.NewRecorder()
			writeAPIError(recorder, request, test.wantStatus, test.wantCode, "username or password is incorrect")

			if recorder.Code != test.wantStatus {
				t.Fatalf("status = %d, want %d", recorder.Code, test.wantStatus)
			}
			wantLanguage := "en"
			if test.header != "" {
				wantLanguage = "zh-CN"
			}
			if got := recorder.Header().Get("Content-Language"); got != "" && got != wantLanguage {
				t.Fatalf("Content-Language = %q, want %q", got, wantLanguage)
			}
			var body apiErrorBody
			if err := json.NewDecoder(recorder.Body).Decode(&body); err != nil {
				t.Fatal(err)
			}
			if body.Code != test.wantCode || body.Message != test.wantText {
				t.Fatalf("response = %#v, want code %q message %q", body, test.wantCode, test.wantText)
			}
		})
	}
}
