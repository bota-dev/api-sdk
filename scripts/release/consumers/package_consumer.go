// A customer's program: it uses the installed module against a server on this computer.
package main

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"

	bota "github.com/bota-dev/api-sdk/packages/go"
)

func main() {
	const key = "synthetic"
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		if r.Method != http.MethodPost || r.URL.Path != "/v1/end-users" || r.Header.Get("Authorization") != "Bearer "+key || string(body) != `{"external_id":"customer-42"}` {
			w.WriteHeader(http.StatusTeapot)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		_, _ = io.WriteString(w, `{"id":"eu_synthetic"}`)
	}))
	defer server.Close()
	client, err := bota.NewClient(key, bota.WithBaseURL(server.URL+"/v1"), bota.WithLoopbackHTTP())
	if err == nil {
		var user *bota.Result[bota.EndUserWrite]
		externalID := "customer-42"
		user, err = client.EndUsers.Create(context.Background(), &bota.EndUserCreateRequest{ExternalID: &externalID})
		if err == nil && user.Data.ID != "eu_synthetic" {
			err = fmt.Errorf("unexpected answer")
		}
	}
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
