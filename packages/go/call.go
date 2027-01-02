package bota

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"io"
	"iter"
	"net/http"
	"net/url"
	"regexp"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"
)

// Result is a successful answer of the API.
type Result[T any] struct {
	Status int
	Header http.Header
	// Data holds the fields that this version of the client knows.
	Data T
	// Raw is the whole answer as JSON, with fields that a later version of the API may add.
	Raw json.RawMessage
}

// request is one checked call.
type request struct {
	operation *operation
	target    string
	body      []byte
	retries   int
	sent      bool
}

// prepare checks everything about a call that can be checked before anything is sent.
func (c *core) prepare(id string, in input, s settings) (*request, *Error) {
	r := &request{operation: operations[id]}
	body, validBody := bodyBytes(in.body)
	target, validTarget := r.operation.target(in.path, queryValues(in.query), body)
	if !validBody || !validTarget || !s.valid() || s.explicit && s.retries > 0 && !r.operation.retry {
		return r, newError(KindInvalidInput)
	}
	r.target, r.body = target, body
	if r.operation.retry {
		r.retries = s.retries
	}
	return r, nil
}

// failed adds to the error of a write whether the write may have taken effect.
func (r *request) failed(e *Error) *Error {
	if r.operation.method != http.MethodGet {
		e.Outcome = OutcomeNotSubmitted
		if r.sent {
			e.Outcome = OutcomeUnknown
		}
	}
	return e
}

// ended gives the error of a context that is over, or nil.
func ended(ctx context.Context) *Error {
	if ctx.Err() == nil {
		return nil
	}
	e := newError(KindAborted)
	if errors.Is(ctx.Err(), context.DeadlineExceeded) {
		e.Kind = KindDeadline
	}
	e.cause = ctx.Err()
	return e
}

// send makes the attempts of one call. The context already has the time limit.
func (c *core) send(ctx context.Context, r *request) (*Result[json.RawMessage], *Error) {
	for attempt := 0; ; attempt++ {
		if e := ended(ctx); e != nil {
			return nil, r.failed(e)
		}
		result, e, after := c.attempt(ctx, r)
		if e == nil {
			return result, nil
		}
		if over := ended(ctx); over != nil {
			over.Status, over.Header = e.Status, e.Header
			return nil, r.failed(over)
		}
		wait, again := retryDelay(e, after, attempt)
		limit, _ := ctx.Deadline()
		if attempt >= r.retries || !again || wait >= time.Until(limit) {
			return nil, r.failed(e)
		}
		timer := time.NewTimer(wait)
		select {
		case <-ctx.Done():
			timer.Stop()
		case <-timer.C:
		}
	}
}

// blocked is a Retry-After value that rules out another attempt.
const blocked = "blocked"

// attempt sends the request once. The last value is the Retry-After header of a failure.
func (c *core) attempt(ctx context.Context, r *request) (*Result[json.RawMessage], *Error, string) {
	key, err := c.credentials(ctx)
	if err != nil || !validKey(key) {
		e := newError(KindCredentials)
		e.cause = err
		return nil, e, ""
	}
	if e := ended(ctx); e != nil {
		return nil, e, ""
	}
	var body io.Reader
	if r.body != nil {
		body = bytes.NewReader(r.body)
	}
	outgoing, err := http.NewRequestWithContext(ctx, r.operation.method, c.root+r.target, body)
	if err != nil {
		return nil, newError(KindInvalidInput), ""
	}
	outgoing.Header.Set("Authorization", "Bearer "+key)
	outgoing.Header.Set("Accept", "application/json")
	outgoing.Header.Set("Accept-Encoding", "identity")
	if r.body != nil {
		outgoing.Header.Set("Content-Type", "application/json")
	}
	r.sent = true
	response, err := c.http.Do(outgoing)
	if err != nil {
		e := newError(KindTransport)
		// The outer error holds the whole address, which can have customer values in it.
		if address, ok := errors.AsType[*url.Error](err); ok {
			err = address.Err
		}
		e.cause = err
		return nil, e, ""
	}
	defer response.Body.Close()

	status, header := response.StatusCode, scrubHeader(response.Header, key)
	after := strings.Join(response.Header.Values("Retry-After"), ", ")
	fail := func(kind ErrorKind, answer []byte) (*Result[json.RawMessage], *Error, string) {
		return nil, newError(kind).answered(status, header, answer, key), after
	}
	if status >= 300 && status < 400 {
		return fail(KindRedirect, nil)
	}
	if coding := strings.ToLower(strings.TrimSpace(response.Header.Get("Content-Encoding"))); coding != "" && coding != "identity" {
		after = blocked
		return fail(KindInvalidResponse, nil)
	}
	if r.operation.success[status] == "empty" {
		return &Result[json.RawMessage]{Status: status, Header: header}, nil, ""
	}
	kind, _, _ := strings.Cut(response.Header.Get("Content-Type"), ";")
	if kind = strings.ToLower(strings.TrimSpace(kind)); kind != "application/json" && !strings.HasSuffix(kind, "+json") {
		return fail(KindInvalidResponse, nil)
	}
	answer, err := io.ReadAll(io.LimitReader(response.Body, c.maxResponse+1))
	if err != nil {
		_, e, _ := fail(KindTransport, nil)
		e.cause = err
		return nil, e, after
	}
	if int64(len(answer)) > c.maxResponse {
		return fail(KindResponseTooLarge, nil)
	}
	answer = bytes.TrimPrefix(answer, []byte("\xef\xbb\xbf"))
	if !utf8.Valid(answer) || !json.Valid(answer) {
		return fail(KindInvalidResponse, nil)
	}
	if status < 200 || status > 299 {
		return fail(KindHTTP, answer)
	}
	if r.operation.success[status] != "json" {
		return fail(KindInvalidResponse, answer)
	}
	return &Result[json.RawMessage]{Status: status, Header: header, Raw: answer}, nil, ""
}

// retryDelay tells how long to wait before a read is sent again, and whether the failure may be temporary at all.
func retryDelay(e *Error, after string, attempt int) (time.Duration, bool) {
	advised, known := retryAfter(after)
	switch {
	case after == blocked || advised > 10*time.Second:
		return 0, false
	case e.Kind != KindHTTP && e.Kind != KindTransport && e.Kind != KindInvalidResponse:
		return 0, false
	// A gateway can answer with a page that is not JSON.
	case e.Status == 502 || e.Status == 503 || e.Status == 504:
	case e.Status == 429 && e.Code != "RATE_LIMIT_EXCEEDED" && known:
	case e.Kind == KindTransport && (e.Status == 0 || e.Status == 200):
	default:
		return 0, false
	}
	// Half of the wait is random, so that clients that fail together do not all come back together.
	var random [1]byte
	_, _ = rand.Read(random[:])
	half := 100 * time.Millisecond << attempt
	return max(half+half*time.Duration(random[0])/256, advised), true
}

var digits = regexp.MustCompile(`^[0-9]+$`)

// retryAfter reads a number of seconds or an HTTP date. Any time over ten seconds only has to stay over ten.
func retryAfter(text string) (time.Duration, bool) {
	if digits.MatchString(text) {
		seconds, err := strconv.ParseInt(text, 10, 32)
		if err != nil {
			seconds = 3600
		}
		return time.Duration(seconds) * time.Second, true
	}
	at, err := time.Parse(http.TimeFormat, text)
	if err != nil || at.Format(http.TimeFormat) != text {
		return 0, false
	}
	return max(0, time.Until(at)), true
}

// typed reads the known fields of an answer. When one of them has another type than described, the result still
// has the whole answer and every other field, next to the error.
func typed[T any](result *Result[json.RawMessage], r *request) (*Result[T], error) {
	out := &Result[T]{Status: result.Status, Header: result.Header, Raw: result.Raw}
	if len(result.Raw) == 0 {
		return out, nil
	}
	decoder := json.NewDecoder(bytes.NewReader(result.Raw))
	decoder.UseNumber()
	if err := decoder.Decode(&out.Data); err != nil {
		e := newError(KindInvalidResponse)
		e.Status, e.Header, e.Body, e.cause = result.Status, result.Header, result.Raw, err
		return out, r.failed(e)
	}
	return out, nil
}

func call[T any](ctx context.Context, c *core, id string, in input, options []CallOption) (*Result[T], error) {
	s := c.settings
	for _, option := range options {
		option.applyCall(&s)
	}
	r, e := c.prepare(id, in, s)
	if e != nil {
		return nil, r.failed(e)
	}
	ctx, cancel := context.WithTimeout(ctx, s.timeout)
	defer cancel()
	result, e := c.send(ctx, r)
	if e != nil {
		return nil, e
	}
	return typed[T](result, r)
}

// pages follows the cursor of a list. One time limit covers all pages.
func pages[T any](ctx context.Context, c *core, id string, in input, options []PageOption) iter.Seq2[*Result[T], error] {
	return func(yield func(*Result[T], error) bool) {
		s := c.settings
		for _, option := range options {
			option.applyPage(&s)
		}
		ctx, cancel := context.WithTimeout(ctx, s.timeout)
		defer cancel()
		mark := operations[id].cursor
		query := map[string]any{}
		for name, value := range queryValues(in.query) {
			query[name] = value
		}
		seen := map[any]bool{query[mark.parameter]: true}
		count := 0
		for number := 1; ; number++ {
			r, e := c.prepare(id, input{path: in.path, query: query}, s)
			if e != nil {
				yield(nil, r.failed(e))
				return
			}
			result, e := c.send(ctx, r)
			if e != nil {
				yield(nil, e)
				return
			}
			items, next, more, valid := mark.read(result.Raw)
			count += items
			if !valid || count > s.maxItems || more && seen[next] {
				yield(nil, newError(KindPagination))
				return
			}
			page, err := typed[T](result, r)
			if !yield(page, err) || err != nil || !more {
				return
			}
			if number >= s.maxPages || count >= s.maxItems {
				yield(nil, newError(KindPagination))
				return
			}
			seen[next] = true
			query[mark.parameter] = next
		}
	}
}

// read gives the number of items, the next cursor and whether there are more pages.
func (m *cursor) read(answer []byte) (count int, next string, more, valid bool) {
	var page map[string]json.RawMessage
	var items []json.RawMessage
	var flag *bool
	if json.Unmarshal(answer, &page) != nil || json.Unmarshal(page[m.items], &items) != nil || items == nil ||
		json.Unmarshal(page[m.more], &flag) != nil || flag == nil {
		return 0, "", false, false
	}
	if *flag && (json.Unmarshal(page[m.next], &next) != nil || next == "") {
		return 0, "", false, false
	}
	return len(items), next, *flag, true
}
