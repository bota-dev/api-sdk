package bota

import (
	"context"
	"net/http"
	"net/netip"
	"net/url"
	"regexp"
	"strings"
	"time"
)

const (
	defaultBaseURL     = "https://api.bota.dev/v1"
	defaultTimeout     = 30 * time.Second
	maximumTimeout     = 120 * time.Second
	defaultRetries     = 2
	maximumRetries     = 2
	defaultMaxResponse = 8 << 20
	maximumMaxResponse = 64 << 20
	maximumRequestBody = 1 << 20
	defaultMaxPages    = 100
	defaultMaxItems    = 10_000
	maximumMaxPages    = 10_000
	maximumMaxItems    = 1_000_000
)

// core is what every group of methods shares.
type core struct {
	settings
	root        string
	credentials func(context.Context) (string, error)
	http        *http.Client
	maxResponse int64
	loopback    bool
}

// settings are what a client sets for all its calls, and what one call can change.
type settings struct {
	timeout  time.Duration
	retries  int
	explicit bool // retries were set for this one call
	maxPages int
	maxItems int
}

// ClientOption changes how NewClient sets up a client.
type ClientOption interface{ applyClient(*core) }

// CallOption changes one call.
type CallOption interface {
	PageOption
	applyCall(*settings)
}

// PageOption changes one call of a method that gives pages.
type PageOption interface{ applyPage(*settings) }

// Option can be given to NewClient, for all calls, or to one call.
type Option interface {
	ClientOption
	CallOption
}

type clientOption func(*core)

func (f clientOption) applyClient(c *core) { f(c) }

type pageOption func(*settings)

func (f pageOption) applyPage(s *settings) { f(s) }

type callOption func(*settings)

func (f callOption) applyPage(s *settings) { f(s) }
func (f callOption) applyCall(s *settings) { f(s) }
func (f callOption) applyClient(c *core) {
	f(&c.settings)
	c.explicit = false
}

// Timeout limits the whole call: getting the key, every attempt, the waits between them, and every page. It is
// 30 seconds unless set, and at most 120 seconds. A shorter deadline of the context also counts.
func Timeout(limit time.Duration) Option {
	return callOption(func(s *settings) { s.timeout = limit })
}

// MaxRetries sets how often a read is sent again after a failure that may be temporary: 0 to 2, and 2 unless set.
// Only the reads that the table of operations marks as retried are ever sent again. For any other method, a value
// other than 0 on the call itself is refused.
func MaxRetries(count int) Option {
	return callOption(func(s *settings) { s.retries, s.explicit = count, true })
}

// MaxPages sets after how many pages a method that gives pages stops with an error. It is 100 unless set.
func MaxPages(count int) PageOption { return pageOption(func(s *settings) { s.maxPages = count }) }

// MaxItems sets after how many items a method that gives pages stops with an error. It is 10000 unless set.
func MaxItems(count int) PageOption { return pageOption(func(s *settings) { s.maxItems = count }) }

// WithBaseURL sends the calls to another address of the API. It must use https and end in /v1.
func WithBaseURL(address string) ClientOption {
	return clientOption(func(c *core) { c.root = address })
}

// WithLoopbackHTTP also allows an http address on this computer, for a local test server.
func WithLoopbackHTTP() ClientOption {
	return clientOption(func(c *core) { c.loopback = true })
}

// WithCredentialProvider asks for the API key before every attempt, for a key that changes while the program runs.
// Give NewClient an empty key with it.
func WithCredentialProvider(provider func(context.Context) (string, error)) ClientOption {
	return clientOption(func(c *core) { c.credentials = provider })
}

// WithHTTPClient sends the calls through your HTTP client, for example to use a proxy. The client never follows a
// redirect. Unless this is set, calls use no proxy from the environment and keep no cookies.
func WithHTTPClient(client *http.Client) ClientOption {
	return clientOption(func(c *core) { c.http = client })
}

// WithMaxResponseBytes sets the largest answer that is read. It is 8 MiB unless set, and at most 64 MiB.
func WithMaxResponseBytes(size int64) ClientOption {
	return clientOption(func(c *core) { c.maxResponse = size })
}

// NewClient makes a client that sends the API key with every call. Keep the key on a server that you control.
func NewClient(apiKey string, options ...ClientOption) (*Client, error) {
	c := &core{root: defaultBaseURL, maxResponse: defaultMaxResponse,
		settings: settings{timeout: defaultTimeout, retries: defaultRetries, maxPages: defaultMaxPages, maxItems: defaultMaxItems}}
	for _, option := range options {
		if option == nil {
			return nil, newError(KindInvalidInput)
		}
		option.applyClient(c)
	}
	root, valid := checkedRoot(c.root, c.loopback)
	if !valid || !c.settings.valid() || c.maxResponse < 1 || c.maxResponse > maximumMaxResponse || (c.credentials == nil) == (apiKey == "") {
		return nil, newError(KindInvalidInput)
	}
	c.root = root
	if c.credentials == nil {
		if !validKey(apiKey) {
			return nil, newError(KindCredentials)
		}
		c.credentials = func(context.Context) (string, error) { return apiKey, nil }
	}
	var own http.Client
	if c.http != nil {
		own = *c.http
	} else {
		transport := http.DefaultTransport.(*http.Transport).Clone()
		transport.Proxy = nil
		own.Transport = transport
	}
	own.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
	c.http = &own
	return connect(c), nil
}

func (s settings) valid() bool {
	return s.timeout > 0 && s.timeout <= maximumTimeout && s.retries >= 0 && s.retries <= maximumRetries &&
		s.maxPages >= 1 && s.maxPages <= maximumMaxPages && s.maxItems >= 1 && s.maxItems <= maximumMaxItems
}

var keyCharacters = regexp.MustCompile(`^[\x21-\x7e]+$`)

func validKey(key string) bool { return len(key) <= 8192 && keyCharacters.MatchString(key) }

var refusedInPath = regexp.MustCompile(`(?i)%2e|%2f|%5c|[^\x21-\x7e]`)

// checkedRoot accepts only an address that a key may be sent to: https, or http on this computer when allowed.
func checkedRoot(address string, loopback bool) (string, bool) {
	if strings.ContainsAny(address, "?#\\") || refusedInPath.MatchString(address) {
		return "", false
	}
	parsed, err := url.Parse(address)
	if err != nil || parsed.Host == "" || parsed.Hostname() == "" || parsed.User != nil {
		return "", false
	}
	if parsed.Scheme != "https" {
		ip, err := netip.ParseAddr(parsed.Hostname())
		local := strings.EqualFold(parsed.Hostname(), "localhost") || err == nil && ip.IsLoopback()
		if parsed.Scheme != "http" || !loopback || !local {
			return "", false
		}
	}
	path := strings.TrimSuffix(parsed.EscapedPath(), "/")
	if !strings.HasSuffix(path, "/v1") {
		return "", false
	}
	for part := range strings.SplitSeq(path, "/") {
		if part == "." || part == ".." {
			return "", false
		}
	}
	return parsed.Scheme + "://" + parsed.Host + path, true
}
