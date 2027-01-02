package bota

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"reflect"
	"strings"
	"testing"
)

type sampled struct {
	OperationID string `json:"operationId"`
	Bodies      []json.RawMessage
	Answers     []struct {
		Status int
		Body   json.RawMessage
	}
}

// method finds the generated method of an operation by the name in the readable table.
func method(t *testing.T, client *Client, path string) reflect.Value {
	t.Helper()
	parts := strings.Split(path, ".")
	holder := reflect.ValueOf(client)
	for _, part := range parts[:len(parts)-1] {
		holder = holder.Elem().FieldByName(part)
	}
	found := holder.MethodByName(parts[len(parts)-1])
	if !found.IsValid() {
		t.Fatalf("there is no method %s", path)
	}
	return found
}

// Every generated method must send each example body and return each example answer without losing or changing a
// field. The examples hold every field that the API describes, and also only the required ones.
func TestEveryMethodKeepsEveryField(t *testing.T) {
	var samples struct{ Operations []sampled }
	readContract(t, "samples.json", &samples)
	var table struct {
		Supported []struct {
			OperationID string `json:"operationId"`
			Group, Name string
			Pagination  *struct{ Style string }
		}
	}
	readContract(t, "operations.json", &table)
	var all sharedCases
	readContract(t, "cases.json", &all)
	if len(samples.Operations) != len(table.Supported) || len(samples.Operations) != len(operations) {
		t.Fatal("the tables differ")
	}
	var bodies, answers, paged int
	for index, sample := range samples.Operations {
		entry := table.Supported[index]
		title := entry.Group + "." + entry.Name
		// The first shared case of an operation has every parameter.
		first := all.Calls[slicesIndex(all.Calls, sample.OperationID)]
		in, _, _ := first.given()

		var sent []byte
		var sentURL, sentMethod string
		reply := sample.Answers[0]
		client := testClient(t, func(r *http.Request) (*http.Response, error) {
			sent, sentURL, sentMethod = nil, r.URL.String(), r.Method
			if r.Body != nil {
				sent, _ = io.ReadAll(r.Body)
			}
			return answer(reply.Status, string(reply.Body)), nil
		})
		parts := strings.Split(title, ".")
		for position, part := range parts {
			parts[position] = exported(part)
		}
		call := method(t, client, strings.Join(parts, "."))

		arguments := func(body json.RawMessage) []reflect.Value {
			values := []reflect.Value{reflect.ValueOf(context.Background())}
			position := 1
			for _, parameter := range operations[sample.OperationID].parameters {
				if parameter.in == "path" {
					values = append(values, reflect.ValueOf(in.path[parameter.name]))
					position++
				}
			}
			for ; position < call.Type().NumIn()-1; position++ {
				kind := call.Type().In(position)
				if kind.Kind() == reflect.Pointer && strings.HasSuffix(kind.Elem().Name(), "Query") {
					query := reflect.New(kind.Elem())
					for field := range kind.Elem().NumField() {
						value := in.query.(map[string]any)[kind.Elem().Field(field).Tag.Get("query")]
						holder := reflect.New(kind.Elem().Field(field).Type.Elem())
						holder.Elem().Set(reflect.ValueOf(value).Convert(holder.Elem().Type()))
						query.Elem().Field(field).Set(holder)
					}
					values = append(values, query)
					continue
				}
				holder := reflect.New(kind)
				if body != nil {
					decoder := json.NewDecoder(strings.NewReader(string(body)))
					decoder.UseNumber()
					if err := decoder.Decode(holder.Interface()); err != nil {
						t.Fatalf("%s: %v", title, err)
					}
				}
				values = append(values, holder.Elem())
			}
			return values
		}
		run := func(body json.RawMessage) reflect.Value {
			out := call.Call(arguments(body))
			if err := out[1].Interface(); err != nil {
				t.Fatalf("%s: %v", title, err)
			}
			if sentMethod != first.Sent.Method || sentURL != first.Sent.URL {
				t.Errorf("%s sent %s %s, want %s %s", title, sentMethod, sentURL, first.Sent.Method, first.Sent.URL)
			}
			return out[0].Elem()
		}

		var body json.RawMessage
		for _, body = range sample.Bodies {
			bodies++
			run(body)
			if !same(t, sent, body) {
				t.Errorf("%s sent\n%s\nwant\n%s", title, sent, body)
			}
		}
		for _, reply = range sample.Answers {
			answers++
			result := run(body)
			data, err := json.Marshal(result.FieldByName("Data").Interface())
			if err != nil {
				t.Fatalf("%s: %v", title, err)
			}
			if int(result.FieldByName("Status").Int()) != reply.Status || string(result.FieldByName("Raw").Bytes()) != string(reply.Body) ||
				reply.Body != nil && !same(t, withoutNull(t, data), withoutNull(t, reply.Body)) {
				t.Errorf("%s returned\n%s\nwant\n%s", title, data, reply.Body)
			}
		}
		if entry.Pagination != nil && entry.Pagination.Style == "cursor" {
			paged++
			reply.Status, reply.Body = 200, lastPage(t, sample.Answers[0].Body, operations[sample.OperationID].cursor)
			sequence := method(t, client, strings.Join(parts, ".")+"Pages").Call(arguments(nil))[0]
			count := 0
			sequence.Call([]reflect.Value{reflect.MakeFunc(sequence.Type().In(0), func(values []reflect.Value) []reflect.Value {
				if !values[1].IsNil() {
					t.Errorf("%s: %v", title, values[1].Interface())
				}
				count++
				return []reflect.Value{reflect.ValueOf(true)}
			})})
			if count != 1 || sentURL != first.Sent.URL {
				t.Errorf("%sPages gave %d pages from %s", title, count, sentURL)
			}
		}
	}
	if bodies < 50 || answers < 150 || paged != 8 {
		t.Errorf("only %d bodies, %d answers and %d paging methods", bodies, answers, paged)
	}
	t.Logf("%d methods, %d bodies, %d answers, %d paging methods", len(samples.Operations), bodies, answers, paged)
}

// withoutNull leaves out the fields that are null: a nil field of an answer stands for both null and missing.
func withoutNull(t *testing.T, data []byte) []byte {
	t.Helper()
	decoder := json.NewDecoder(strings.NewReader(string(data)))
	decoder.UseNumber()
	var value any
	if err := decoder.Decode(&value); err != nil {
		t.Fatal(err)
	}
	var walk func(any)
	walk = func(part any) {
		switch part := part.(type) {
		case []any:
			for _, child := range part {
				walk(child)
			}
		case map[string]any:
			for name, child := range part {
				if child == nil {
					delete(part, name)
				}
				walk(child)
			}
		}
	}
	walk(value)
	out, err := json.Marshal(value)
	if err != nil {
		t.Fatal(err)
	}
	return out
}

func slicesIndex(calls []sharedCase, id string) int {
	for index, c := range calls {
		if c.OperationID == id {
			return index
		}
	}
	return -1
}

func lastPage(t *testing.T, body json.RawMessage, mark *cursor) json.RawMessage {
	t.Helper()
	var page map[string]json.RawMessage
	if err := json.Unmarshal(body, &page); err != nil {
		t.Fatal(err)
	}
	page[mark.more] = json.RawMessage("false")
	data, err := json.Marshal(page)
	if err != nil {
		t.Fatal(err)
	}
	return data
}

// exported writes a name of the table as the generator does.
func exported(name string) string {
	var text strings.Builder
	for word := range strings.SplitSeq(name, "_") {
		switch word {
		case "id", "url", "api", "uuid", "json", "ota":
			text.WriteString(strings.ToUpper(word))
		default:
			text.WriteString(strings.ToUpper(word[:1]) + word[1:])
		}
	}
	return text.String()
}
