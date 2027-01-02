package bota

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"regexp"
	"strings"
)

// ErrorKind tells what went wrong.
type ErrorKind string

const (
	// KindInvalidInput: a value or option is not allowed. Nothing was sent.
	KindInvalidInput ErrorKind = "invalid_input"
	// KindCredentials: there is no usable API key, or the credential provider failed.
	KindCredentials ErrorKind = "credentials"
	// KindAborted: the context was cancelled.
	KindAborted ErrorKind = "aborted"
	// KindDeadline: the time limit of the call or the context passed.
	KindDeadline ErrorKind = "deadline"
	// KindTransport: the connection failed.
	KindTransport ErrorKind = "transport"
	// KindRedirect: the answer was a redirect, which is never followed.
	KindRedirect ErrorKind = "redirect"
	// KindInvalidResponse: the answer is not one that the API describes.
	KindInvalidResponse ErrorKind = "invalid_response"
	// KindResponseTooLarge: the answer is larger than the client may read.
	KindResponseTooLarge ErrorKind = "response_too_large"
	// KindHTTP: the API answered with an error. See Status, Code and Message.
	KindHTTP ErrorKind = "http"
	// KindPagination: paging stopped at a limit, or the next cursor is missing or repeated.
	KindPagination ErrorKind = "pagination"
)

var descriptions = map[ErrorKind]string{
	KindInvalidInput:     "the input is not valid",
	KindCredentials:      "a valid API key is required",
	KindAborted:          "the call was cancelled",
	KindDeadline:         "the time limit of the call passed",
	KindTransport:        "the connection to the API failed",
	KindRedirect:         "the API answered with a redirect",
	KindInvalidResponse:  "the API answer is not valid",
	KindResponseTooLarge: "the API answer is too large",
	KindHTTP:             "the API answered with an error",
	KindPagination:       "paging stopped at a limit or at an unusable cursor",
}

// Outcome tells whether a failed write may have taken effect.
type Outcome string

const (
	// OutcomeNotSubmitted: the write was not sent.
	OutcomeNotSubmitted Outcome = "not_submitted"
	// OutcomeUnknown: the write was sent, so it may have taken effect. Look at the current state before you
	// send it again.
	OutcomeUnknown Outcome = "unknown"
)

// Error is the error of every failed call. Use errors.As to read it.
type Error struct {
	Kind ErrorKind
	// Status is the HTTP status, or 0 when there was no answer.
	Status int
	// Code, Param and Message come from the error answer of the API.
	Code    string
	Param   string
	Message string
	// RequestID names the request when you ask Bota for help.
	RequestID string
	// Outcome is set for a write, and empty for a read.
	Outcome Outcome
	Header  http.Header
	// Body is the answer of the API as JSON, when there was one.
	Body  json.RawMessage
	cause error
}

func newError(kind ErrorKind) *Error { return &Error{Kind: kind} }

var shownCode = regexp.MustCompile(`^[A-Za-z0-9_.-]{1,64}$`)

// Error describes the failure without the text of the answer, which can hold customer data.
func (e *Error) Error() string {
	text := "bota: " + descriptions[e.Kind]
	if e.Status != 0 {
		text += fmt.Sprintf(" (status %d", e.Status)
		if shownCode.MatchString(e.Code) {
			text += ", code " + e.Code
		}
		text += ")"
	}
	return text
}

// Unwrap gives the cause, such as context.Canceled or a network error, when there is one.
func (e *Error) Unwrap() error { return e.cause }

// answered adds what the API said to the error, with the key removed in case an answer repeats it.
func (e *Error) answered(status int, header http.Header, body []byte, key string) *Error {
	e.Status, e.Header = status, header
	if len(body) > 0 {
		e.Body = scrubBody(body, key)
	}
	var described struct{ Error map[string]any }
	if json.Unmarshal(e.Body, &described) == nil {
		text := func(name string) string { value, _ := described.Error[name].(string); return value }
		e.Code, e.Param, e.Message, e.RequestID = text("code"), text("param"), text("message"), text("request_id")
	}
	if e.RequestID == "" {
		e.RequestID = header.Get("X-Request-Id")
	}
	return e
}

const redacted = "[REDACTED]"

func scrub(text, key string) string {
	return strings.ReplaceAll(strings.ReplaceAll(text, key, redacted), url.QueryEscape(key), redacted)
}

func scrubHeader(header http.Header, key string) http.Header {
	clean := make(http.Header, len(header))
	for name, values := range header {
		for _, value := range values {
			clean.Add(scrub(name, key), scrub(value, key))
		}
	}
	return clean
}

// scrubBody leaves a body alone unless a text in it holds the key, however the JSON writes that text.
func scrubBody(body []byte, key string) json.RawMessage {
	decoder := json.NewDecoder(bytes.NewReader(body))
	decoder.UseNumber()
	var value any
	if decoder.Decode(&value) != nil {
		return nil
	}
	changed := false
	clean := func(text string) string {
		next := scrub(text, key)
		changed = changed || next != text
		return next
	}
	var walk func(any) any
	walk = func(part any) any {
		switch part := part.(type) {
		case string:
			return clean(part)
		case []any:
			for index := range part {
				part[index] = walk(part[index])
			}
		case map[string]any:
			next := make(map[string]any, len(part))
			for name, child := range part {
				next[clean(name)] = walk(child)
			}
			return next
		}
		return part
	}
	value = walk(value)
	if !changed {
		return body
	}
	safe, err := json.Marshal(value)
	if err != nil {
		return nil
	}
	return safe
}
