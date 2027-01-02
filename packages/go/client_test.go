package bota

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/synctest"
	"time"
)

func failure(t testing.TB, err error, kind ErrorKind) *Error {
	t.Helper()
	var found *Error
	if !errors.As(err, &found) || found.Kind != kind {
		t.Fatalf("error %#v, want the kind %s", err, kind)
	}
	return found
}

func unused(*http.Request) (*http.Response, error) { panic("nothing may be sent") }

func TestClientSettings(t *testing.T) {
	for name, options := range map[string][]ClientOption{
		"no option":    {nil},
		"timeout":      {Timeout(0)},
		"long timeout": {Timeout(121 * time.Second)},
		"retries":      {MaxRetries(3)},
		"few retries":  {MaxRetries(-1)},
		"no answer":    {WithMaxResponseBytes(0)},
		"large answer": {WithMaxResponseBytes(64<<20 + 1)},
		"two keys":     {WithCredentialProvider(func(context.Context) (string, error) { return testKey, nil })},
	} {
		if _, err := NewClient(testKey, options...); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
	_, err := NewClient("")
	failure(t, err, KindInvalidInput)
	for _, key := range []string{"with space", "with\nline", "é", strings.Repeat("k", 8193)} {
		_, err := NewClient(key)
		failure(t, err, KindCredentials)
	}
	if _, err := NewClient(testKey, Timeout(120*time.Second), MaxRetries(0), WithMaxResponseBytes(64<<20)); err != nil {
		t.Error(err)
	}
}

func TestTheKeyGoesOnlyToACheckedAddress(t *testing.T) {
	for address, want := range map[string]string{
		"https://api.bota.dev/v1":          "https://api.bota.dev/v1",
		"https://api.bota.dev/v1/":         "https://api.bota.dev/v1",
		"https://proxy.example:8443/a/v1/": "https://proxy.example:8443/a/v1",
		"http://localhost:3000/v1":         "http://localhost:3000/v1",
		"http://127.0.0.1:3000/v1":         "http://127.0.0.1:3000/v1",
		"http://[::1]:3000/v1":             "http://[::1]:3000/v1",
	} {
		if got, ok := checkedRoot(address, true); !ok || got != want {
			t.Errorf("%s gave %q, %v", address, got, ok)
		}
		if _, ok := checkedRoot(address, false); ok != strings.HasPrefix(address, "https:") {
			t.Errorf("%s without loopback gave %v", address, ok)
		}
	}
	for _, address := range []string{"", "api.bota.dev/v1", "https://api.bota.dev", "https://api.bota.dev/v2", "https:///v1", "https://:443/v1",
		"https://user:pass@api.bota.dev/v1", "https://api.bota.dev/v1?x=1", "https://api.bota.dev/v1#x", "https://api.bota.dev/v1?", "https://api.bota.dev/../v1",
		"https://api.bota.dev/%2e%2E/v1", "https://api.bota.dev/a%2Fb/v1", "https://api.bota.dev/a%5cb/v1", "https://api.bota.dev\\@other.example/v1",
		"https://api.bota.dev/é/v1", "https://api.bota.dev/a b/v1", "http://api.bota.dev/v1", "http://localhost.example/v1", "http://127.0.0.1.example/v1",
		"http://10.0.0.1/v1", "ftp://localhost/v1", "https://api.bota.dev/v1\n"} {
		if got, ok := checkedRoot(address, true); ok {
			t.Errorf("%q was accepted as %s", address, got)
		}
	}
}

func TestRetries(t *testing.T) {
	type reply struct {
		status      int
		after, body string
		fails       bool
	}
	failed := `{"error":{"code":"x"}}`
	for name, c := range map[string]struct {
		reply reply
		sends int
		wait  time.Duration // the shortest time that the attempts may take
	}{
		"502":                          {reply{status: 502, body: failed}, 3, 300 * time.Millisecond},
		"503 with a time":              {reply{status: 503, body: failed, after: "3"}, 3, 6 * time.Second},
		"503 with a long time":         {reply{status: 503, body: failed, after: "11"}, 1, 0},
		"503 with a very long time":    {reply{status: 503, body: failed, after: "99999999999999999999"}, 1, 0},
		"503 with an unreadable time":  {reply{status: 503, body: failed, after: "soon"}, 3, 300 * time.Millisecond},
		"504":                          {reply{status: 504, body: failed}, 3, 300 * time.Millisecond},
		"500":                          {reply{status: 500, body: failed}, 1, 0},
		"429 without a time":           {reply{status: 429, body: failed}, 1, 0},
		"429 with a time":              {reply{status: 429, body: failed, after: "2"}, 3, 4 * time.Second},
		"429 for the quota":            {reply{status: 429, body: `{"error":{"code":"RATE_LIMIT_EXCEEDED"}}`, after: "2"}, 1, 0},
		"a lost connection":            {reply{fails: true}, 3, 300 * time.Millisecond},
		"an answer that is not JSON":   {reply{status: 200, body: "{"}, 1, 0},
		"a 503 page that is not JSON":  {reply{status: 503, body: "<html>"}, 3, 300 * time.Millisecond},
		"an answer that is redirected": {reply{status: 307, body: "{}"}, 1, 0},
	} {
		t.Run(name, func(t *testing.T) {
			synctest.Test(t, func(t *testing.T) {
				sends, start := 0, time.Now()
				client := testClient(t, func(*http.Request) (*http.Response, error) {
					sends++
					if c.reply.fails {
						return nil, errors.New("synthetic")
					}
					response := answer(c.reply.status, c.reply.body)
					if c.reply.after != "" {
						response.Header.Set("Retry-After", c.reply.after)
					}
					return response, nil
				})
				_, err := client.Recordings.Get(context.Background(), "rec_1")
				took := time.Since(start)
				if err == nil || sends != c.sends || took < c.wait || took > c.wait*2+time.Millisecond {
					t.Errorf("sent %d times in %s: %v", sends, took, err)
				}
			})
		})
	}
}

func TestARetryCanSucceed(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		sends, keys := 0, 0
		client, err := NewClient("", WithCredentialProvider(func(context.Context) (string, error) {
			keys++
			return fmt.Sprintf("key_%d", keys), nil
		}), WithHTTPClient(&http.Client{Transport: transport(func(r *http.Request) (*http.Response, error) {
			sends++
			if r.Header.Get("Authorization") != fmt.Sprintf("Bearer key_%d", sends) {
				t.Errorf("attempt %d has the header %s", sends, r.Header.Get("Authorization"))
			}
			if sends == 1 {
				return answer(503, `{}`), nil
			}
			return answer(200, `{"id":"rec_1"}`), nil
		})}))
		if err != nil {
			t.Fatal(err)
		}
		result, err := client.Recordings.Get(context.Background(), "rec_1")
		if err != nil || result.Data.ID != "rec_1" || sends != 2 {
			t.Errorf("%v after %d attempts", err, sends)
		}
	})
}

func TestTheDateFormOfRetryAfter(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		date := time.Now().UTC().Add(4 * time.Second).Format(http.TimeFormat)
		if wait, ok := retryAfter(date); !ok || wait != 4*time.Second {
			t.Errorf("%s gave %s, %v", date, wait, ok)
		}
		if wait, ok := retryAfter("Thu, 01 Jan 1970 00:00:00 GMT"); !ok || wait != 0 {
			t.Errorf("a time in the past gave %s, %v", wait, ok)
		}
		for _, text := range []string{"", "-1", "1.5", "+1", "Thu, 1 Jan 1970 00:00:00 GMT", "Fri, 01 Jan 1970 00:00:00 GMT"} {
			if _, ok := retryAfter(text); ok {
				t.Errorf("%q was accepted", text)
			}
		}
	})
}

func TestTimeLimits(t *testing.T) {
	hang := func(r *http.Request) (*http.Response, error) {
		<-r.Context().Done()
		return nil, r.Context().Err()
	}
	synctest.Test(t, func(t *testing.T) {
		client := testClient(t, hang)
		start := time.Now()
		_, err := client.Recordings.Get(context.Background(), "rec_1")
		failure(t, err, KindDeadline)
		if took := time.Since(start); took != 30*time.Second {
			t.Errorf("took %s", took)
		}
		start = time.Now()
		_, err = client.EndUsers.Create(context.Background(), nil)
		failure(t, err, KindInvalidInput)
		_, err = client.EndUsers.Create(context.Background(), &EndUserCreateRequest{}, Timeout(time.Second))
		if e := failure(t, err, KindDeadline); e.Outcome != OutcomeUnknown || !errors.Is(err, context.DeadlineExceeded) || time.Since(start) != time.Second {
			t.Errorf("%#v after %s", e, time.Since(start))
		}
		// The time limit covers the waits too, so an attempt that cannot fit is not made.
		sends := 0
		client = testClient(t, func(*http.Request) (*http.Response, error) {
			sends++
			response := answer(503, `{}`)
			response.Header.Set("Retry-After", "5")
			return response, nil
		})
		_, err = client.Recordings.Get(context.Background(), "rec_1", Timeout(4*time.Second))
		if e := failure(t, err, KindHTTP); e.Status != 503 || sends != 1 {
			t.Errorf("%v after %d attempts", err, sends)
		}
		// One limit covers every page.
		client = testClient(t, func(r *http.Request) (*http.Response, error) {
			select {
			case <-r.Context().Done():
				return nil, r.Context().Err()
			case <-time.After(3 * time.Second):
			}
			return answer(200, fmt.Sprintf(`{"data":[],"has_more":true,"next_cursor":"%d"}`, time.Now().UnixNano())), nil
		})
		count := 0
		for _, err := range client.EndUsers.ListPages(context.Background(), nil, Timeout(10*time.Second)) {
			if err != nil {
				failure(t, err, KindDeadline)
				break
			}
			count++
		}
		if count != 3 {
			t.Errorf("%d pages", count)
		}
	})
}

func TestCancelling(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		ctx, cancel := context.WithCancel(context.Background())
		client := testClient(t, func(r *http.Request) (*http.Response, error) {
			cancel()
			<-r.Context().Done()
			return nil, r.Context().Err()
		})
		_, err := client.EndUsers.Create(ctx, &EndUserCreateRequest{})
		if e := failure(t, err, KindAborted); e.Outcome != OutcomeUnknown || !errors.Is(err, context.Canceled) {
			t.Errorf("%#v", e)
		}
		// Nothing is sent with a context that is already over.
		_, err = testClient(t, unused).EndUsers.Create(ctx, &EndUserCreateRequest{})
		if e := failure(t, err, KindAborted); e.Outcome != OutcomeNotSubmitted {
			t.Errorf("%#v", e)
		}
		// A wait before the next attempt ends at once.
		ctx, cancel = context.WithCancel(context.Background())
		client = testClient(t, func(*http.Request) (*http.Response, error) {
			response := answer(503, `{}`)
			response.Header.Set("Retry-After", "9")
			time.AfterFunc(time.Second, cancel)
			return response, nil
		})
		start := time.Now()
		_, err = client.Recordings.Get(ctx, "rec_1")
		failure(t, err, KindAborted)
		if took := time.Since(start); took != time.Second {
			t.Errorf("took %s", took)
		}
	})
}

func TestErrorsDoNotShowTheKeyOrTheAddress(t *testing.T) {
	const key = `sk_"<&/é`
	_, err := NewClient(key)
	failure(t, err, KindCredentials)
	special := `sk_"<&/+=`
	sent := answer(400, `{"error":{"code":"bad","param":"p","message":"got sk_\"\u003c&\/+= and sk\u005f\"<&/+=","request_id":"req_1","list":[{"sk_\"<&/+=":1.50}]}}`)
	sent.Header.Set("X-Echo", "Bearer "+special)
	client, err := NewClient("", WithCredentialProvider(func(context.Context) (string, error) { return special, nil }),
		WithHTTPClient(&http.Client{Transport: transport(func(*http.Request) (*http.Response, error) { return sent, nil })}))
	if err != nil {
		t.Fatal(err)
	}
	_, err = client.EndUsers.Create(context.Background(), &EndUserCreateRequest{})
	e := failure(t, err, KindHTTP)
	var body any
	if json.Unmarshal(e.Body, &body) != nil {
		t.Fatalf("the body is not JSON: %s", e.Body)
	}
	shown := fmt.Sprintf("%v %+v %v %v %s", err, *e, body, e.Header, e.Message)
	if strings.Contains(shown, "sk_") || e.Message != "got [REDACTED] and [REDACTED]" || !strings.Contains(string(e.Body), "1.50") {
		t.Errorf("the key or another value is wrong in %s", shown)
	}
	if e.Code != "bad" || e.Param != "p" || e.RequestID != "req_1" || err.Error() != "bota: the API answered with an error (status 400, code bad)" {
		t.Errorf("%#v", e)
	}

	client = testClient(t, func(*http.Request) (*http.Response, error) {
		return nil, &net.OpError{Op: "dial", Err: errors.New("refused")}
	})
	_, err = client.Recordings.Get(context.Background(), "rec_private", MaxRetries(0))
	e = failure(t, err, KindTransport)
	var cause *net.OpError
	if !errors.As(err, &cause) || strings.Contains(fmt.Sprintf("%v %v", err, errors.Unwrap(err)), "rec_private") || e.Outcome != "" {
		t.Errorf("%v from %v", err, errors.Unwrap(err))
	}
}

func TestCredentialProviderFailure(t *testing.T) {
	own := errors.New("no key today")
	for _, provider := range []func(context.Context) (string, error){
		func(context.Context) (string, error) { return "", own },
		func(context.Context) (string, error) { return "two\nlines", nil },
		func(context.Context) (string, error) { return "", nil },
	} {
		client, err := NewClient("", WithCredentialProvider(provider), WithHTTPClient(&http.Client{Transport: transport(unused)}))
		if err != nil {
			t.Fatal(err)
		}
		_, err = client.EndUsers.Create(context.Background(), &EndUserCreateRequest{})
		if e := failure(t, err, KindCredentials); e.Outcome != OutcomeNotSubmitted {
			t.Errorf("%#v", e)
		}
	}
}

func TestUnusableAnswers(t *testing.T) {
	change := func(name, value string) func(*http.Response) {
		return func(r *http.Response) { r.Header.Set(name, value) }
	}
	for name, c := range map[string]struct {
		body   string
		change func(*http.Response)
		kind   ErrorKind
	}{
		"another type":          {`{}`, change("Content-Type", "text/html"), KindInvalidResponse},
		"no type":               {`{}`, func(r *http.Response) { r.Header.Del("Content-Type") }, KindInvalidResponse},
		"compressed":            {`{}`, change("Content-Encoding", "gzip"), KindInvalidResponse},
		"not UTF-8":             {"{\"id\":\"\xff\"}", change("X", "y"), KindInvalidResponse},
		"two values":            {`{}{}`, change("X", "y"), KindInvalidResponse},
		"too large":             {`{"id":"` + strings.Repeat("x", 100) + `"}`, change("X", "y"), KindResponseTooLarge},
		"cut off":               {`{"id":`, func(r *http.Response) { r.Body = io.NopCloser(&brokenReader{}) }, KindTransport},
		"another type of field": {`{"id":7,"status":"new"}`, change("X", "y"), KindInvalidResponse},
	} {
		client := testClient(t, func(*http.Request) (*http.Response, error) {
			response := answer(200, c.body)
			c.change(response)
			return response, nil
		}, WithMaxResponseBytes(100))
		result, err := client.Recordings.Get(context.Background(), "rec_1", MaxRetries(0))
		if e := failure(t, err, c.kind); e.Status != 200 {
			t.Errorf("%s: %#v", name, e)
		}
		if name == "another type of field" && (result == nil || result.Data.Status != "new" || string(result.Raw) != c.body) {
			t.Errorf("%s: the rest of the answer is lost: %+v", name, result)
		}
	}
	for _, kind := range []string{"application/json", "Application/JSON ; charset=utf-8", "application/problem+json"} {
		client := testClient(t, func(*http.Request) (*http.Response, error) {
			response := answer(200, "\xef\xbb\xbf{\"id\":\"rec_1\"}")
			response.Header.Set("Content-Type", kind)
			return response, nil
		})
		if result, err := client.Recordings.Get(context.Background(), "rec_1"); err != nil || result.Data.ID != "rec_1" {
			t.Errorf("%s: %v", kind, err)
		}
	}
}

type brokenReader struct{}

func (*brokenReader) Read([]byte) (int, error) { return 0, io.ErrUnexpectedEOF }

func TestARedirectIsNotFollowed(t *testing.T) {
	followed := false
	other := httptest.NewServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { followed = true }))
	defer other.Close()
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, other.URL+"/v1/recordings/rec_1", http.StatusTemporaryRedirect)
	}))
	defer server.Close()
	own := &http.Client{}
	for _, options := range [][]ClientOption{nil, {WithHTTPClient(own)}} {
		client, err := NewClient(testKey, append(options, WithBaseURL(server.URL+"/v1"), WithLoopbackHTTP())...)
		if err != nil {
			t.Fatal(err)
		}
		_, err = client.Recordings.Get(context.Background(), "rec_1")
		if e := failure(t, err, KindRedirect); e.Status != 307 || followed {
			t.Errorf("%#v, followed %v", e, followed)
		}
	}
	if own.CheckRedirect != nil {
		t.Error("the given HTTP client was changed")
	}
}

func TestTheEnvironmentProxyIsNotUsed(t *testing.T) {
	client, err := NewClient(testKey)
	if err != nil {
		t.Fatal(err)
	}
	if client.shared().http.Transport.(*http.Transport).Proxy != nil || client.shared().http.Jar != nil {
		t.Error("the default transport uses a proxy or cookies")
	}
}

func TestValues(t *testing.T) {
	type body struct {
		Name Nullable[string] `json:"name,omitzero"`
	}
	for want, given := range map[string]body{`{}`: {}, `{"name":null}`: {Null[string]()}, `{"name":""}`: {Value("")}} {
		data, err := json.Marshal(given)
		if err != nil || string(data) != want {
			t.Errorf("%s: %s, %v", want, data, err)
		}
		var back body
		if err := json.Unmarshal(data, &back); err != nil {
			t.Error(err)
		}
		first, set := given.Name.Get()
		second, kept := back.Name.Get()
		if first != second || set != kept || given.Name.IsZero() != back.Name.IsZero() {
			t.Errorf("%s changed to %+v", want, back)
		}
	}
	for text, want := range map[string]string{`9223372036854775807`: "9223372036854775807", `"9223372036854775807"`: "9223372036854775807", `"0.900"`: "0.900", `0.9`: "0.9", `"NaN"`: "NaN"} {
		var number ExactNumber
		if err := json.Unmarshal([]byte(text), &number); err != nil || number.String() != want {
			t.Errorf("%s gave %s, %v", text, number, err)
		}
		if data, err := json.Marshal(number); err != nil || string(data) != text {
			t.Errorf("%s became %s, %v", text, data, err)
		}
	}
	large, nan, wrong := ExactNumber{text: "9223372036854775807"}, ExactNumber{text: "NaN"}, ExactNumber{}
	if value, err := large.Int64(); err != nil || value != math.MaxInt64 {
		t.Error(value, err)
	}
	if value, err := nan.Float64(); err != nil || !math.IsNaN(value) {
		t.Error(value, err)
	}
	if json.Unmarshal([]byte(`true`), &wrong) == nil {
		t.Error("true was accepted as a number")
	}
}

func TestBodiesThatCannotBeSent(t *testing.T) {
	client := testClient(t, unused)
	for name, metadata := range map[string]any{"too large": strings.Repeat("x", 1<<20), "not JSON": func() {}, "no number": math.NaN()} {
		_, err := client.EndUsers.Create(context.Background(), &EndUserCreateRequest{Metadata: map[string]any{"x": metadata}})
		if e := failure(t, err, KindInvalidInput); e.Outcome != OutcomeNotSubmitted {
			t.Errorf("%s: %#v", name, e)
		}
	}
	// An empty list or map is sent, because it is not the same as leaving the field out.
	client = testClient(t, func(r *http.Request) (*http.Response, error) {
		body, _ := io.ReadAll(r.Body)
		if string(body) != `{"metadata":{}}` {
			t.Errorf("sent %s", body)
		}
		return answer(201, `{}`), nil
	})
	if _, err := client.EndUsers.Create(context.Background(), &EndUserCreateRequest{Metadata: map[string]any{}}); err != nil {
		t.Error(err)
	}
}

func TestConcurrentCalls(t *testing.T) {
	client := testClient(t, func(r *http.Request) (*http.Response, error) {
		return answer(200, `{"id":"`+r.URL.Path[strings.LastIndex(r.URL.Path, "/")+1:]+`"}`), nil
	})
	done := make(chan error)
	for number := range 50 {
		go func() {
			id := fmt.Sprintf("rec_%d", number)
			result, err := client.Recordings.Get(context.Background(), id, Timeout(time.Duration(number+1)*time.Second))
			if err == nil && result.Data.ID != id {
				err = errors.New("another answer")
			}
			done <- err
		}()
	}
	for range 50 {
		if err := <-done; err != nil {
			t.Error(err)
		}
	}
}

func TestSharedWebhookCases(t *testing.T) {
	var shared struct {
		Now   int64
		Cases []struct {
			Name, Body, Secret string
			Headers            map[string]string
			Valid              bool
		}
	}
	readContract(t, "webhook-cases.json", &shared)
	for _, c := range shared.Cases {
		header := http.Header{}
		for name, value := range c.Headers {
			header.Add(name, value)
		}
		if got := verifyWebhook([]byte(c.Body), header, c.Secret, shared.Now); got != c.Valid {
			t.Errorf("%s: %v", c.Name, got)
		}
		if VerifyWebhookSignature([]byte(c.Body), header, c.Secret) {
			t.Errorf("%s: an old request is accepted now", c.Name)
		}
		header.Add("X-Bota-Timestamp", header.Get("X-Bota-Timestamp"))
		if verifyWebhook([]byte(c.Body), header, c.Secret, shared.Now) {
			t.Errorf("%s: two timestamps are accepted", c.Name)
		}
		if verifyWebhook([]byte(c.Body), http.Header{}, "", shared.Now) {
			t.Error("an empty secret is accepted")
		}
	}
	if len(shared.Cases) < 10 {
		t.Errorf("only %d cases", len(shared.Cases))
	}
}

func TestTheYearOfADate(t *testing.T) {
	sends := 0
	client := testClient(t, func(*http.Request) (*http.Response, error) {
		sends++
		return answer(200, `{"data":[],"has_more":false}`), nil
	})
	for date, accepted := range map[string]bool{"0000-01-01T00:00:00Z": false, "0001-01-01T00:00:00Z": true, "0010-01-01T00:00:00Z": true,
		"0100-01-01T00:00:00Z": true, "1000-01-01T00:00:00Z": true, "2027-01-02T03:04:05.123456+05:30": true, "2027-13-01T00:00:00Z": false} {
		before := sends
		if _, err := client.Recordings.List(context.Background(), &RecordingsListQuery{StartDate: &date}); (err == nil) != accepted || (sends > before) != accepted {
			t.Errorf("%s: %v", date, err)
		}
	}
}
