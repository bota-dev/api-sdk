package bota

import (
	"bytes"
	"encoding/json"
	"math"
	"net/url"
	"reflect"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"unicode/utf16"
	"unicode/utf8"
)

// operation is one line of the generated table.
type operation struct {
	method, path, body string
	retry              bool
	success            map[int]string
	parameters         []parameter
	cursor             *cursor
}

type parameter struct {
	in, name string
	required bool
	rule     rule
}

type cursor struct{ parameter, next, more, items string }

// rule is what the description allows as a path or query value.
type rule struct {
	types                []string
	allowed              []any
	minimum, maximum     *float64
	minLength, maxLength *int
	pattern              *regexp.Regexp
	all, any             []rule
}

const safeInteger = 1<<53 - 1

// allows checks a string, bool or float64.
func (r rule) allows(value any) bool {
	types := []string{}
	switch value := value.(type) {
	case string:
		types = append(types, "string")
		length := len(utf16.Encode([]rune(value)))
		if !utf8.ValidString(value) || r.minLength != nil && length < *r.minLength || r.maxLength != nil && length > *r.maxLength ||
			r.pattern != nil && !r.pattern.MatchString(value) {
			return false
		}
	case bool:
		types = append(types, "boolean")
	case float64:
		types = append(types, "number")
		if value == math.Trunc(value) {
			types = append(types, "integer")
		}
		if math.IsNaN(value) || math.Abs(value) > safeInteger || r.minimum != nil && value < *r.minimum || r.maximum != nil && value > *r.maximum {
			return false
		}
	}
	if r.types != nil && !slices.ContainsFunc(r.types, func(name string) bool { return slices.Contains(types, name) }) {
		return false
	}
	return (r.allowed == nil || slices.Contains(r.allowed, value)) &&
		!slices.ContainsFunc(r.all, func(part rule) bool { return !part.allows(value) }) &&
		(r.any == nil || slices.ContainsFunc(r.any, func(part rule) bool { return part.allows(value) }))
}

// input is what one call is given: path values by name, a generated query struct or values by name, and the body.
type input struct {
	path  map[string]any
	query any
	body  any
}

// queryValues reads the fields that are set in a generated query struct.
func queryValues(query any) map[string]any {
	values := map[string]any{}
	if given, ok := query.(map[string]any); ok {
		return given
	}
	holder := reflect.ValueOf(query)
	if !holder.IsValid() || holder.IsNil() {
		return values
	}
	holder = holder.Elem()
	for index := range holder.NumField() {
		if field := holder.Field(index); !field.IsNil() {
			values[holder.Type().Field(index).Tag.Get("query")] = field.Elem().Interface()
		}
	}
	return values
}

// bodyBytes writes the body as JSON, and gives nil when there is none.
func bodyBytes(body any) ([]byte, bool) {
	holder := reflect.ValueOf(body)
	if !holder.IsValid() || holder.Kind() != reflect.Struct && holder.IsNil() {
		return nil, true
	}
	data, err := json.Marshal(body)
	return data, err == nil && len(data) <= maximumRequestBody && bytes.HasPrefix(data, []byte("{"))
}

// numberText writes a number as JavaScript and the shared cases do.
func numberText(value float64) string {
	if size := math.Abs(value); size != 0 && (size < 1e-6 || size >= 1e21) {
		mantissa, exponent, _ := strings.Cut(strconv.FormatFloat(value, 'e', -1, 64), "e")
		return mantissa + "e" + exponent[:1] + strings.TrimLeft(exponent[1:], "0")
	}
	return strconv.FormatFloat(value, 'f', -1, 64)
}

// scalar gives the value that a rule checks and its text in an address.
func scalar(value any) (any, string, bool) {
	switch value := value.(type) {
	case string:
		return value, value, true
	case bool:
		return value, strconv.FormatBool(value), true
	case int64:
		return float64(value), strconv.FormatInt(value, 10), true
	case float64:
		return value, numberText(value), true
	}
	return nil, "", false
}

var (
	pathEscapes  = strings.NewReplacer("+", "%20", "%21", "!", "%27", "'", "%28", "(", "%29", ")", "%2A", "*")
	queryEscapes = strings.NewReplacer("%2A", "*", "~", "%7E")
)

// target gives the path and query of a call, and false when the description does not allow the input.
func (o *operation) target(path, query map[string]any, body []byte) (string, bool) {
	if o.body == "none" && body != nil || o.body == "required" && body == nil {
		return "", false
	}
	route, search, used := o.path, []string{}, 0
	for _, parameter := range o.parameters {
		values := path
		if parameter.in == "query" {
			values = query
		}
		given, present := values[parameter.name]
		if !present {
			if parameter.required {
				return "", false
			}
			continue
		}
		used++
		value, text, known := scalar(given)
		if !known || !parameter.rule.allows(value) {
			return "", false
		}
		if parameter.in == "query" {
			search = append(search, url.QueryEscape(parameter.name)+"="+queryEscapes.Replace(url.QueryEscape(text)))
			continue
		}
		if text == "" || text == "." || text == ".." {
			return "", false
		}
		route = strings.Replace(route, "{"+parameter.name+"}", pathEscapes.Replace(url.QueryEscape(text)), 1)
	}
	if used != len(path)+len(query) {
		return "", false
	}
	if len(search) > 0 {
		route += "?" + strings.Join(search, "&")
	}
	return route, true
}
