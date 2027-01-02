package bota

import (
	"bytes"
	"encoding/json"
	"errors"
	"strconv"
)

// Nullable is an optional request field that can also be null. Its zero value leaves the field out.
type Nullable[T any] struct {
	value *T
	set   bool
}

// Value sends the value.
func Value[T any](value T) Nullable[T] { return Nullable[T]{&value, true} }

// Null sends null, which usually clears the field.
func Null[T any]() Nullable[T] { return Nullable[T]{nil, true} }

// IsZero tells whether the field is left out.
func (n Nullable[T]) IsZero() bool { return !n.set }

// Get gives the value, and false when the field is null or left out.
func (n Nullable[T]) Get() (T, bool) {
	if n.value == nil {
		var none T
		return none, false
	}
	return *n.value, true
}

// MarshalJSON implements json.Marshaler.
func (n Nullable[T]) MarshalJSON() ([]byte, error) { return json.Marshal(n.value) }

// UnmarshalJSON implements json.Unmarshaler.
func (n *Nullable[T]) UnmarshalJSON(data []byte) error {
	n.set = true
	return json.Unmarshal(data, &n.value)
}

// ExactNumber is a number that the API sends either as a number or, to keep every digit, as text.
type ExactNumber struct {
	text   string
	quoted bool
}

// String gives the number exactly as the API sent it.
func (n ExactNumber) String() string { return n.text }

// Int64 gives the number as an integer, or an error when it is not one.
func (n ExactNumber) Int64() (int64, error) { return strconv.ParseInt(n.text, 10, 64) }

// Float64 gives the nearest float64. It can be NaN when the API sent "NaN".
func (n ExactNumber) Float64() (float64, error) { return strconv.ParseFloat(n.text, 64) }

// MarshalJSON implements json.Marshaler.
func (n ExactNumber) MarshalJSON() ([]byte, error) {
	if n.quoted {
		return json.Marshal(n.text)
	}
	return []byte(n.text), nil
}

// UnmarshalJSON implements json.Unmarshaler.
func (n *ExactNumber) UnmarshalJSON(data []byte) error {
	if bytes.HasPrefix(data, []byte(`"`)) {
		n.quoted = true
		return json.Unmarshal(data, &n.text)
	}
	if !bytes.ContainsAny(data[:1], "-0123456789") {
		return errors.New("bota: not a number")
	}
	n.text, n.quoted = string(data), false
	return nil
}
