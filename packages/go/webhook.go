package bota

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"regexp"
	"strconv"
	"time"
)

const webhookTolerance = 300

var (
	webhookTime      = regexp.MustCompile(`^[0-9]{1,12}$`)
	webhookSignature = regexp.MustCompile(`^v1=([0-9a-fA-F]{64})$`)
)

// VerifyWebhookSignature tells whether a webhook request was signed by Bota with this secret in the last five
// minutes. Give it the body exactly as received, before JSON parsing, and the signing secret of the webhook
// endpoint with its whsec_ prefix. Answer 401 when the result is false. It is false for an empty secret.
func VerifyWebhookSignature(body []byte, header http.Header, secret string) bool {
	return verifyWebhook(body, header, secret, time.Now().Unix())
}

func verifyWebhook(body []byte, header http.Header, secret string, now int64) bool {
	single := func(name string) string {
		if values := header.Values(name); len(values) == 1 {
			return values[0]
		}
		return ""
	}
	timestamp := single("X-Bota-Timestamp")
	if secret == "" || !webhookTime.MatchString(timestamp) {
		return false
	}
	sent, err := strconv.ParseInt(timestamp, 10, 64)
	if err != nil || now-sent > webhookTolerance || sent-now > webhookTolerance {
		return false
	}
	code := hmac.New(sha256.New, []byte(secret))
	code.Write([]byte(timestamp + "."))
	code.Write(body)
	expected := code.Sum(nil)
	// The second header is present for the 24 hours in which the secret is being changed.
	for _, name := range []string{"X-Bota-Signature", "X-Bota-Signature-Next"} {
		if match := webhookSignature.FindStringSubmatch(single(name)); match != nil {
			given, _ := hex.DecodeString(match[1])
			if hmac.Equal(given, expected) {
				return true
			}
		}
	}
	return false
}
