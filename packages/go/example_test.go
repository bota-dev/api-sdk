package bota_test

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"time"

	bota "github.com/bota-dev/api-sdk/packages/go"
)

func ExampleNewClient() {
	client, err := bota.NewClient(os.Getenv("BOTA_API_KEY"))
	if err != nil {
		log.Fatal(err)
	}
	user, err := client.EndUsers.Create(context.Background(), &bota.EndUserCreateRequest{ExternalID: new("customer-42")})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(user.Data.ID)
}

func ExampleEndUsersAPI_ListPages() {
	client, err := bota.NewClient(os.Getenv("BOTA_API_KEY"))
	if err != nil {
		log.Fatal(err)
	}
	query := &bota.EndUsersListQuery{Limit: new(int64(100))}
	for page, err := range client.EndUsers.ListPages(context.Background(), query, bota.MaxPages(20)) {
		if err != nil {
			log.Fatal(err)
		}
		for _, user := range page.Data.Data {
			fmt.Println(user.ID)
		}
	}
}

func ExampleError() {
	client, err := bota.NewClient(os.Getenv("BOTA_API_KEY"), bota.Timeout(10*time.Second))
	if err != nil {
		log.Fatal(err)
	}
	_, err = client.Recordings.Get(context.Background(), "rec_123")
	var failure *bota.Error
	if errors.As(err, &failure) && failure.Status == http.StatusNotFound {
		fmt.Println("no such recording:", failure.Code)
	}
}

func ExampleVerifyWebhookSignature() {
	http.HandleFunc("POST /webhooks/bota", func(w http.ResponseWriter, r *http.Request) {
		body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20))
		if err != nil || !bota.VerifyWebhookSignature(body, r.Header, os.Getenv("BOTA_WEBHOOK_SECRET")) {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		// Store the event, then answer. The same event can arrive more than once.
		w.WriteHeader(http.StatusOK)
	})
}
