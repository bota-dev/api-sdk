package bota

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"reflect"
	"strconv"
	"strings"
	"testing"
)

const testKey = "sk_test_synthetic"

// transport answers a request without a network.
type transport func(*http.Request) (*http.Response, error)

func (f transport) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

func answer(status int, body string) *http.Response {
	header := http.Header{}
	if body != "" {
		header.Set("Content-Type", "application/json")
	}
	return &http.Response{StatusCode: status, Header: header, Body: io.NopCloser(strings.NewReader(body))}
}

func testClient(t testing.TB, send transport, options ...ClientOption) *Client {
	t.Helper()
	client, err := NewClient(testKey, append([]ClientOption{WithHTTPClient(&http.Client{Transport: send})}, options...)...)
	if err != nil {
		t.Fatal(err)
	}
	return client
}

func readContract(t testing.TB, name string, target any) {
	t.Helper()
	data, err := os.ReadFile("../../contract/" + name)
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(data, target); err != nil {
		t.Fatal(err)
	}
}

func same(t testing.TB, got, want []byte) bool {
	t.Helper()
	read := func(data []byte) (value any) {
		decoder := json.NewDecoder(bytes.NewReader(data))
		decoder.UseNumber()
		if err := decoder.Decode(&value); err != nil {
			t.Fatalf("%v in %.200s", err, data)
		}
		return value
	}
	return reflect.DeepEqual(read(got), read(want))
}

type sharedCase struct {
	OperationID string `json:"operationId"`
	Input       map[string]json.RawMessage
	Options     map[string]any
	Reply       *struct {
		Status int
		Body   string
	}
	Sends int
	Sent  *struct {
		Method, URL string
		Body        json.RawMessage
	}
	Result *struct{ Status int }
	Error  json.RawMessage
	// The cases for paging have these instead of a reply and a result.
	Replies []json.RawMessage
	URLs    []string
	Yielded int
}

type sharedCases struct {
	Bodies       map[string]json.RawMessage
	Calls, Pages []sharedCase
}

// given gives the input and options of a case, and false when Go has no way to write them.
func (c sharedCase) given() (in input, options []PageOption, possible bool) {
	in.path = map[string]any{}
	query := map[string]any{}
	_ = json.Unmarshal(c.Input["path"], &in.path)
	_ = json.Unmarshal(c.Input["query"], &query)
	in.query = query
	// A path value that is an integer is an int64 in the generated method, so text is not possible there.
	for _, parameter := range operations[c.OperationID].parameters {
		if number, ok := in.path[parameter.name].(float64); ok && parameter.in == "path" && parameter.rule.types[0] == "integer" && number == float64(int64(number)) {
			in.path[parameter.name] = int64(number)
		}
	}
	if body, ok := c.Input["body"]; ok {
		in.body = body
	}
	_, header := c.Input["header"]
	possible = !header
	for name, value := range c.Options {
		switch name {
		case "max_retries":
			options = append(options, MaxRetries(int(value.(float64))))
		case "max_pages":
			options = append(options, MaxPages(int(value.(float64))))
		case "max_items":
			options = append(options, MaxItems(int(value.(float64))))
		default:
			possible = false
		}
	}
	return in, options, possible
}

func (client *Client) shared() *core { return client.Auth.client }

func TestSharedCalls(t *testing.T) {
	var all sharedCases
	readContract(t, "cases.json", &all)
	ran, impossible := 0, 0
	for index, c := range all.Calls {
		in, options, possible := c.given()
		if !possible {
			impossible++
			continue
		}
		ran++
		name := strconv.Itoa(index) + " " + c.OperationID
		sends := 0
		var sent *http.Request
		var body []byte
		client := testClient(t, func(r *http.Request) (*http.Response, error) {
			sends, sent, body = sends+1, r, nil
			if r.Body != nil {
				body, _ = io.ReadAll(r.Body)
			}
			return answer(c.Reply.Status, string(all.Bodies[c.Reply.Body])), nil
		})
		calls := make([]CallOption, len(options))
		for position, option := range options {
			calls[position] = option.(CallOption)
		}
		result, err := call[any](context.Background(), client.shared(), c.OperationID, in, calls)
		if sends != c.Sends {
			t.Errorf("%s: sent %d times, want %d: %s", name, sends, c.Sends, c.Input)
			continue
		}
		if c.Error != nil {
			var want struct {
				Kind, Outcome string
				Status        int
			}
			if err := json.Unmarshal(c.Error, &want); err != nil {
				t.Fatal(err)
			}
			var got *Error
			if !errors.As(err, &got) || string(got.Kind) != want.Kind || got.Status != want.Status || string(got.Outcome) != want.Outcome {
				t.Errorf("%s: error %#v, want %+v", name, err, want)
			}
			if want.Kind == "http" && (got.Code != "synthetic_failure" || got.Message != "synthetic") {
				t.Errorf("%s: the code and message of the API are missing: %#v", name, got)
			}
			continue
		}
		if err != nil || result.Status != c.Result.Status || !bytes.Equal(result.Raw, all.Bodies[c.Reply.Body]) {
			t.Errorf("%s: result %+v, error %v", name, result, err)
		}
		if sent.Method != c.Sent.Method || sent.URL.String() != c.Sent.URL || (c.Sent.Body == nil) != (body == nil) ||
			body != nil && !same(t, body, c.Sent.Body) {
			t.Errorf("%s:\n got %s %s %s\nwant %s %s %s", name, sent.Method, sent.URL, body, c.Sent.Method, c.Sent.URL, c.Sent.Body)
		}
	}
	if ran < 1500 || impossible == 0 {
		t.Errorf("ran %d cases and left out %d", ran, impossible)
	}
	t.Logf("%d cases ran; Go cannot write the other %d", ran, impossible)
}

func TestSharedPages(t *testing.T) {
	var all sharedCases
	readContract(t, "cases.json", &all)
	for index, c := range all.Pages {
		in, options, _ := c.given()
		var urls []string
		client := testClient(t, func(r *http.Request) (*http.Response, error) {
			urls = append(urls, r.URL.String())
			return answer(200, string(c.Replies[len(urls)-1])), nil
		})
		yielded, kind := 0, ""
		for page, err := range pages[any](context.Background(), client.shared(), c.OperationID, in, options) {
			var failure *Error
			if errors.As(err, &failure) {
				kind = string(failure.Kind)
				continue
			}
			if !bytes.Equal(page.Raw, c.Replies[yielded]) {
				t.Errorf("%d %s: another page than was sent", index, c.OperationID)
			}
			yielded++
		}
		if yielded != c.Yielded || len(urls) != c.Sends || kind != strings.Trim(string(c.Error), `"`) || c.URLs != nil && !reflect.DeepEqual(urls, c.URLs) {
			t.Errorf("%d %s: gave %d of %d pages, sent %d of %d, kind %q of %s, %v", index, c.OperationID, yielded, c.Yielded, len(urls), c.Sends, kind, c.Error, urls)
		}
	}
	if len(all.Pages) < 80 {
		t.Errorf("only %d cases", len(all.Pages))
	}
}

// Only a real connection shows which methods, addresses and headers the default transport lets through.
func TestAcceptedCallsOverARealConnection(t *testing.T) {
	var all sharedCases
	readContract(t, "cases.json", &all)
	var current sharedCase
	var problem string
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		want := strings.TrimPrefix(current.Sent.URL, "https://api.bota.dev")
		switch {
		case r.Method != current.Sent.Method || r.RequestURI != want:
			problem = r.Method + " " + r.RequestURI + ", want " + want
		case r.Header.Get("Authorization") != "Bearer "+testKey || r.Header.Get("Accept") != "application/json" || r.Header.Get("Accept-Encoding") != "identity":
			problem = "headers"
		case (current.Sent.Body != nil) != (len(body) > 0) || len(body) > 0 && (r.Header.Get("Content-Type") != "application/json" || !same(t, body, current.Sent.Body)):
			problem = "body"
		}
		if data := all.Bodies[current.Reply.Body]; data != nil {
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			w.WriteHeader(current.Reply.Status)
			_, _ = w.Write(data)
			return
		}
		w.WriteHeader(current.Reply.Status)
	}))
	defer server.Close()
	client, err := NewClient(testKey, WithBaseURL(server.URL+"/v1"), WithLoopbackHTTP())
	if err != nil {
		t.Fatal(err)
	}
	ran := 0
	for index, c := range all.Calls {
		in, _, possible := c.given()
		if c.Result == nil || !possible {
			continue
		}
		ran++
		current, problem = c, ""
		result, err := call[any](context.Background(), client.shared(), c.OperationID, in, nil)
		if err != nil || problem != "" || result.Status != c.Result.Status || !bytes.Equal(result.Raw, all.Bodies[c.Reply.Body]) {
			t.Errorf("%d %s: %v %s", index, c.OperationID, err, problem)
		}
	}
	if ran < 250 {
		t.Errorf("only %d cases", ran)
	}
}
