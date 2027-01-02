# Bota API SDK for Go

**Beta.** Names and behavior can change between versions, so install an exact version. Public versions are on the
[releases page](https://github.com/bota-dev/api-sdk/releases).

```sh
go get github.com/bota-dev/api-sdk/packages/go@v0.1.0-beta.4
```

This MIT-licensed package, `bota`, calls the [Bota backend API](https://docs.bota.dev) from a server. It needs Go 1.26
or later and no other module. Package checks do not establish that it works with the live API.

```go
client, err := bota.NewClient(os.Getenv("BOTA_API_KEY"))
if err != nil {
	log.Fatal(err)
}
user, err := client.EndUsers.Create(ctx, &bota.EndUserCreateRequest{ExternalID: new("customer-42")})
if err != nil {
	log.Fatal(err)
}
fmt.Println(user.Data.ID)
```

## Methods

The client has one method for each of 121 customer operations, grouped by resource. They are generated from the
customer API description pinned in this repository. The
[table of customer operations](https://github.com/bota-dev/api-sdk/blob/main/contract/OPERATIONS.md) lists every
operation with its method name, and the 11 operations that have none.

- Path values are arguments. Query values and the body are structs, and a nil field is left out. Write
  `new(int64(20))` or `new("text")` for a pointer to a value.
- A field that can be left out, null or a value has the type `Nullable`: use `bota.Value("x")` or `bota.Null[string]()`.
- A method returns a `*Result` with `Status`, `Header`, `Data` and `Raw`. `Data` has the fields that this version knows;
  a nil field is null or missing. `Raw` is the whole answer as JSON, with fields that the API adds later.
- A field with a list of known values is a `string` with constants, such as `bota.RecordingStatusCompleted`. The API can
  add values, so handle an unknown one.
- A count that the API can send as text, such as `FileSizeBytes`, is an `ExactNumber`, which keeps every digit. A number
  in free-form JSON, such as metadata, is a `json.Number`.
- Path and query values are checked against the pinned description before anything is sent. Body fields are checked by
  the API.

## Pages

Eight lists follow a cursor and have a method that gives every page:

```go
for page, err := range client.EndUsers.ListPages(ctx, &bota.EndUsersListQuery{Limit: new(int64(100))}) {
	if err != nil {
		log.Fatal(err)
	}
	for _, user := range page.Data.Data {
		fmt.Println(user.ID)
	}
}
```

It stops with a `pagination` error after 100 pages or 10000 items unless `bota.MaxPages` or `bota.MaxItems` says
otherwise, and when a cursor is missing or repeats. One time limit covers all pages and your own work between them.

## Errors, time limits and retries

Every failed call returns a `*bota.Error`:

```go
var failure *bota.Error
if errors.As(err, &failure) && failure.Status == http.StatusNotFound {
	fmt.Println("no such recording:", failure.Code)
}
```

- `Kind` tells what went wrong. `Status`, `Code`, `Param`, `Message`, `RequestID` and `Body` come from the API. The text
  of the error never holds the API key, the address or the message of the API.
- A call takes at most 30 seconds, with every attempt and wait. Change it with `bota.Timeout`, for the client or for one
  call, up to 120 seconds. Cancelling the context stops the call.
- Only the eleven reads marked "yes" in the table are sent again, at most twice, after a failure that may be temporary.
  Set it with `bota.MaxRetries`. Every other method makes one attempt. Go's own HTTP transport can still repeat a
  request that never reached the server, or a read on a connection that the server had closed.
- When a write fails, `Outcome` is `not_submitted` or `unknown`. After `unknown`, look at the current state before you
  send it again: the write may have taken effect.
- When an answer has a field of another type than described, the method returns the error together with a `Result` that
  has the rest. The write, if it was one, has succeeded.

## Webhook signatures

`VerifyWebhookSignature` tells whether a webhook request was sent by Bota in the last five minutes. Give it the body
exactly as received:

```go
body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20))
if err != nil || !bota.VerifyWebhookSignature(body, r.Header, secret) {
	w.WriteHeader(http.StatusUnauthorized)
	return
}
// Store the event, then answer. The same event can arrive more than once.
```

## Keys and connections

Keep the API key on a server that you control. The client reads no key from the environment or from files by itself. It
sends the key only to the configured address, which must use https, and never follows a redirect. It uses no proxy from
the environment; give your own client with `bota.WithHTTPClient` for one. `bota.WithCredentialProvider` asks for the key
before every attempt.

## Maintain

`client.go`, `call.go`, `request.go`, `errors.go`, `values.go` and `webhook.go` are written by hand. The `generated_*.go`
files are not: change the generator and run, from the root of the repository:

```sh
node packages/go/generate.mjs
gofmt -w packages/go
cd packages/go && go vet ./... && go test -race ./...
```

The tests run every shared case in `contract/` that Go can write, and call every method with the example bodies and
answers in `contract/samples.json`, which hold every described field.
