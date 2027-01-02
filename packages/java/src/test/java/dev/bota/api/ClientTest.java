package dev.bota.api;

import static dev.bota.api.Support.KEY;
import static dev.bota.api.Support.check;
import static dev.bota.api.Support.client;
import static dev.bota.api.Support.fails;
import static dev.bota.api.Support.same;

import com.sun.net.httpserver.HttpServer;
import dev.bota.api.Support.Answer;
import dev.bota.api.model.EndUser;
import dev.bota.api.model.EndUserCreateRequest;
import dev.bota.api.model.EndUserUpdateRequest;
import dev.bota.api.model.RecordingsListQuery;
import java.io.EOFException;
import java.io.IOException;
import java.net.ConnectException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ProxySelector;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.UnaryOperator;
import java.util.stream.IntStream;

/** What the shared cases cannot say: settings, time limits, retries, cancelling, keys and connections. */
public final class ClientTest {
  private static final Answer FAILED = new Answer(503, "{\"error\":{\"code\":\"x\"}}");
  private static final EndUserCreateRequest EMPTY = new EndUserCreateRequest();

  private static Duration took(Runnable call) {
    long start = System.nanoTime();
    call.run();
    return Duration.ofNanos(System.nanoTime() - start);
  }

  private static void between(Duration time, int least, int most, Object name) {
    check(time.toMillis() >= least && time.toMillis() < most, name + " took " + time);
  }

  public void testSettings() {
    Map<String, UnaryOperator<BotaApiClientBuilder>> refused = new LinkedHashMap<>();
    refused.put("no time", builder -> builder.timeout(Duration.ZERO));
    refused.put("null time", builder -> builder.timeout(null));
    refused.put("long time", builder -> builder.timeout(Duration.ofSeconds(121)));
    refused.put("retries", builder -> builder.maxRetries(3));
    refused.put("few retries", builder -> builder.maxRetries(-1));
    refused.put("no answer", builder -> builder.maxResponseBytes(0));
    refused.put("large answer", builder -> builder.maxResponseBytes((64 << 20) + 1));
    refused.put("two keys", builder -> builder.credentialProvider(() -> KEY));
    refused.put("an HTTP client that follows redirects", builder -> builder.httpClient(HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).build()));
    refused.forEach((name, change) -> fails(ErrorKind.INVALID_INPUT, () -> change.apply(BotaApiClient.builder().apiKey(KEY)).build()));
    fails(ErrorKind.INVALID_INPUT, () -> new BotaApiClient((String) null));
    fails(ErrorKind.INVALID_INPUT, () -> new BotaApiClient(""));
    for (String key : List.of("with space", "with\nline", "line\n", "é", "k".repeat(8193))) fails(ErrorKind.CREDENTIALS, () -> new BotaApiClient(key));
    BotaApiClient.builder().apiKey(KEY).timeout(Duration.ofSeconds(120)).maxRetries(0).maxResponseBytes(64 << 20).build();
  }

  public void testTheKeyGoesOnlyToACheckedAddress() {
    Map.of("https://api.bota.dev/v1", "https://api.bota.dev/v1", "https://api.bota.dev/v1/", "https://api.bota.dev/v1",
        "https://proxy.example:8443/a/v1/", "https://proxy.example:8443/a/v1", "http://localhost:3000/v1", "http://localhost:3000/v1",
        "http://127.0.0.1:3000/v1", "http://127.0.0.1:3000/v1", "http://[::1]:3000/v1", "http://[::1]:3000/v1").forEach((address, want) -> {
          same(BotaApiClientBuilder.checkedRoot(address, true), want, address);
          same(BotaApiClientBuilder.checkedRoot(address, false), address.startsWith("https:") ? want : null, address);
        });
    for (String address : List.of("", "api.bota.dev/v1", "/v1", "https://api.bota.dev", "https://api.bota.dev/v2", "https:///v1", "https://:443/v1",
        "https://user:pass@api.bota.dev/v1", "https://api.bota.dev/v1?x=1", "https://api.bota.dev/v1#x", "https://api.bota.dev/v1?",
        "https://api.bota.dev/../v1", "https://api.bota.dev/%2e%2E/v1", "https://api.bota.dev/a%2Fb/v1", "https://api.bota.dev/a%5cb/v1",
        "https://api.bota.dev\\@other.example/v1", "https://api.bota.dev/é/v1", "https://api.bota.dev/a b/v1", "http://api.bota.dev/v1",
        "http://localhost.example/v1", "http://127.0.0.1.example/v1", "http://10.0.0.1/v1", "ftp://localhost/v1", "https://api.bota.dev/v1\n")) {
      same(BotaApiClientBuilder.checkedRoot(address, true), null, address);
    }
    same(BotaApiClientBuilder.checkedRoot(null, true), null, "null");
  }

  public void testRetries() throws Exception {
    record Case(String name, Object reply, int sends, int least) {}
    List<Case> cases = List.of(
        new Case("502", new Answer(502, "{}"), 3, 300),
        new Case("503 with a time", FAILED.with("Retry-After", "1"), 3, 2000),
        new Case("503 with a long time", FAILED.with("Retry-After", "11"), 1, 0),
        new Case("503 with a very long time", FAILED.with("Retry-After", "99999999999999999999"), 1, 0),
        new Case("503 with an unreadable time", FAILED.with("Retry-After", "soon"), 3, 300),
        new Case("504", new Answer(504, "{}"), 3, 300),
        new Case("500", new Answer(500, "{}"), 1, 0),
        new Case("429 without a time", new Answer(429, "{}"), 1, 0),
        new Case("429 with a time", new Answer(429, "{}").with("Retry-After", "1"), 3, 2000),
        new Case("429 for the quota", new Answer(429, "{\"error\":{\"code\":\"RATE_LIMIT_EXCEEDED\"}}").with("Retry-After", "1"), 1, 0),
        new Case("a lost connection", new IOException("synthetic"), 3, 300),
        new Case("an answer that is cut off", new Answer(200, "{\"id\":").cutOff(new EOFException()), 3, 300),
        new Case("an answer that is not JSON", new Answer(200, "{"), 1, 0),
        new Case("a 503 page that is not JSON", new Answer(503, "<html>").with("Content-Type", "text/html"), 3, 300),
        new Case("a 503 that is compressed", FAILED.with("Content-Encoding", "gzip"), 1, 0),
        new Case("a redirect", new Answer(307, "{}"), 1, 0));
    // Every case waits for real, so they run at the same time.
    var threads = Executors.newCachedThreadPool();
    try {
      List<Future<?>> running = cases.stream().<Future<?>>map(item -> threads.submit(() -> {
        AtomicInteger sends = new AtomicInteger();
        BotaApiClient client = client(request -> {
          sends.incrementAndGet();
          return item.reply;
        });
        Duration time = took(() -> {
          try {
            client.recordings().get("rec_1");
            throw new AssertionError(item.name + " gave an answer");
          } catch (BotaApiException e) {
            same(e.outcome(), null, item.name);
          }
        });
        same(sends.get(), item.sends, item.name);
        between(time, item.least, item.least * 2 + 900, item.name);
      })).toList();
      for (Future<?> one : running) one.get();
    } finally {
      threads.shutdown();
    }
  }

  public void testARetryCanSucceedWithAnotherKey() {
    AtomicInteger keys = new AtomicInteger();
    AtomicInteger sends = new AtomicInteger();
    BotaApiClient client = client(BotaApiClient.builder().credentialProvider(() -> "key_" + keys.incrementAndGet()), request -> {
      same(request.headers().firstValue("Authorization").orElse(""), "Bearer key_" + sends.incrementAndGet(), "the key");
      return sends.get() == 1 ? FAILED : new Answer(200, "{\"id\":\"rec_1\"}");
    });
    same(client.recordings().get("rec_1").data().id(), "rec_1", "the answer");
    same(sends.get(), 2, "attempts");
  }

  public void testRetryAfter() {
    ZonedDateTime now = ZonedDateTime.of(2027, 1, 2, 3, 4, 5, 0, ZoneOffset.UTC);
    same(Core.retryAfter("Sat, 02 Jan 2027 03:04:09 GMT", now), Duration.ofSeconds(4), "a date");
    same(Core.retryAfter("Thu, 01 Jan 1970 00:00:00 GMT", now), Duration.ZERO, "a date in the past");
    same(Core.retryAfter("0", now), Duration.ZERO, "no time");
    for (String text : List.of("", "-1", "1.5", "+1", "Thu, 1 Jan 1970 00:00:00 GMT", "Fri, 01 Jan 1970 00:00:00 GMT")) same(Core.retryAfter(text, now), null, text);
  }

  public void testTimeLimits() {
    BotaApiClient silent = client(request -> new CompletableFuture<>());
    RequestOptions short_ = RequestOptions.create().withTimeout(Duration.ofMillis(300));
    between(took(() -> same(fails(ErrorKind.DEADLINE, () -> silent.recordings().get("rec_1", short_)).outcome(), null, "a read")), 300, 1200, "a read");
    between(took(() -> same(fails(ErrorKind.DEADLINE, () -> silent.endUsers().create(EMPTY, short_)).outcome(), Outcome.UNKNOWN, "a write")), 300, 1200, "a write");
    BotaApiClient own = client(BotaApiClient.builder().apiKey(KEY).timeout(Duration.ofMillis(300)), request -> new CompletableFuture<>());
    between(took(() -> fails(ErrorKind.DEADLINE, () -> own.recordings().get("rec_1"))), 300, 1200, "the limit of the client");

    // The time limit covers the waits too, so an attempt that cannot fit is not made.
    AtomicInteger sends = new AtomicInteger();
    BotaApiClient busy = client(request -> {
      sends.incrementAndGet();
      return FAILED.with("Retry-After", "5");
    });
    between(took(() -> same(fails(ErrorKind.HTTP, () -> busy.recordings().get("rec_1", RequestOptions.create().withTimeout(Duration.ofSeconds(4)))).status(), 503, "status")), 0, 900, "a wait that does not fit");
    same(sends.get(), 1, "attempts");

    // One limit covers every page and the work between them.
    AtomicInteger pages = new AtomicInteger();
    BotaApiClient endless = client(request -> new Answer(200, "{\"data\":[],\"has_more\":true,\"next_cursor\":\"" + pages.incrementAndGet() + "\"}"));
    fails(ErrorKind.DEADLINE, () -> {
      for (Result<?> page : endless.endUsers().listPages(null, RequestOptions.create().withTimeout(Duration.ofMillis(500)))) {
        same(page.status(), 200, "status");
        sleep(200);
      }
    });
    check(pages.get() >= 2 && pages.get() <= 3, pages + " pages");
  }

  private static void sleep(int time) {
    try {
      Thread.sleep(time);
    } catch (InterruptedException e) {
      throw new AssertionError(e);
    }
  }

  public void testCancelling() {
    Thread caller = Thread.currentThread();
    BotaApiClient client = client(request -> {
      caller.interrupt();
      return new CompletableFuture<>();
    });
    BotaApiException stopped = fails(ErrorKind.ABORTED, () -> client.endUsers().create(EMPTY));
    check(stopped.outcome() == Outcome.UNKNOWN && stopped.getCause() instanceof InterruptedException, stopped);
    // The thread stays interrupted, so nothing more is sent.
    same(fails(ErrorKind.ABORTED, () -> client(Support::unused).endUsers().create(EMPTY)).outcome(), Outcome.NOT_SUBMITTED, "outcome");
    check(Thread.interrupted(), "the thread is not interrupted any more");

    // A wait before the next attempt ends at once.
    BotaApiClient busy = client(request -> {
      CompletableFuture.delayedExecutor(300, TimeUnit.MILLISECONDS).execute(caller::interrupt);
      return FAILED.with("Retry-After", "9");
    });
    between(took(() -> fails(ErrorKind.ABORTED, () -> busy.recordings().get("rec_1"))), 250, 1500, "a stopped wait");
    check(Thread.interrupted(), "the thread is not interrupted any more");
  }

  public void testExceptionsDoNotShowTheKey() {
    String special = "sk_\"<&/+=";
    Answer echo = new Answer(400, "{\"error\":{\"code\":\"bad\",\"param\":\"p\",\"message\":\"got sk_\\\"\\u003c&\\/+= and sk\\u005f\\\"<&/+=\",\"request_id\":\"req_1\",\"list\":[{\"sk_\\\"<&/+=\":1.50}]}}")
        .with("X-Echo", "Bearer " + special);
    BotaApiException e = fails(ErrorKind.HTTP, () -> client(BotaApiClient.builder().apiKey(special), request -> echo).endUsers().create(EMPTY));
    String shown = e + " " + e.body() + " " + e.headers() + " " + e.apiMessage();
    check(!shown.contains("sk_") && shown.contains("1.50"), shown);
    same(e.apiMessage(), "got [REDACTED] and [REDACTED]", "message");
    same(e.code() + " " + e.param() + " " + e.requestId() + " " + e.status(), "bad p req_1 400", "details");
    same(e.getMessage(), "bota: the API answered with an error (status 400, code bad)", "text");
    same(fails(ErrorKind.HTTP, () -> client(request -> new Answer(400, "{}").with("X-Request-Id", "req_2")).endUsers().create(EMPTY)).requestId(), "req_2", "request id");

    BotaApiException lost = fails(ErrorKind.TRANSPORT, () -> client(request -> new ConnectException("refused")).recordings().get("rec_private", RequestOptions.create().withMaxRetries(0)));
    check(lost.getCause() instanceof ConnectException && !(lost + " " + lost.getCause()).contains("rec_private") && lost.headers() == null && lost.body() == null, lost);
  }

  public void testCredentialProviderFailure() {
    IllegalStateException own = new IllegalStateException("no key today");
    List<CredentialProvider> providers = List.of(() -> {
      throw own;
    }, () -> "two\nlines", () -> "", () -> null);
    for (CredentialProvider provider : providers) {
      BotaApiException e = fails(ErrorKind.CREDENTIALS, () -> client(BotaApiClient.builder().credentialProvider(provider), Support::unused).endUsers().create(EMPTY));
      same(e.outcome(), Outcome.NOT_SUBMITTED, "outcome");
      same(e.getCause(), provider == providers.get(0) ? own : null, "cause");
    }
  }

  public void testUnusableAnswers() {
    Answer good = new Answer(200, "{}");
    Map<Answer, ErrorKind> answers = new LinkedHashMap<>();
    answers.put(good.with("Content-Type", "text/html"), ErrorKind.INVALID_RESPONSE);
    answers.put(good.with("Content-Type", null), ErrorKind.INVALID_RESPONSE);
    answers.put(good.with("Content-Encoding", "gzip"), ErrorKind.INVALID_RESPONSE);
    answers.put(new Answer(200, good.headers(), "{\"id\":\"ÿ\"}".getBytes(StandardCharsets.ISO_8859_1), null), ErrorKind.INVALID_RESPONSE);
    answers.put(new Answer(200, good.headers(), "{}".getBytes(StandardCharsets.UTF_16), null), ErrorKind.INVALID_RESPONSE);
    for (String body : List.of("", "{}{}", "[]", "null", "[".repeat(50), "{\"id\":NaN}")) answers.put(new Answer(200, body), ErrorKind.INVALID_RESPONSE);
    answers.put(new Answer(200, "{\"id\":\"" + "x".repeat(100) + "\"}"), ErrorKind.RESPONSE_TOO_LARGE);
    answers.put(good.cutOff(new EOFException()), ErrorKind.TRANSPORT);
    answers.forEach((reply, kind) -> {
      BotaApiClient client = client(BotaApiClient.builder().apiKey(KEY).maxResponseBytes(100), request -> reply);
      same(fails(kind, () -> client.recordings().get("rec_1", RequestOptions.create().withMaxRetries(0))).status(), 200, kind);
    });
    for (String type : List.of("application/json", "Application/JSON ; charset=utf-8", "application/problem+json")) {
      BotaApiClient client = client(request -> new Answer(200, "\ufeff{\"id\":\"rec_1\"}").with("Content-Type", type));
      same(client.recordings().get("rec_1").data().id(), "rec_1", type);
    }
    // One field of another type does not make the rest of the answer useless.
    var recording = client(request -> new Answer(200, "{\"id\":7,\"status\":\"new\",\"later\":1}")).recordings().get("rec_1").data();
    same(recording.status(), "new", "status");
    same(recording.json().get("later").intValue(), 1, "a field of a later version");
    try {
      recording.id();
      throw new AssertionError("a number was read as text");
    } catch (IllegalStateException e) {
      check(e.getMessage().contains("id has another type"), e);
    }
  }

  public void testRealConnections() throws IOException {
    AtomicBoolean followed = new AtomicBoolean();
    HttpServer other = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
    other.createContext("/", exchange -> {
      followed.set(true);
      exchange.close();
    });
    HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
    var threads = Executors.newCachedThreadPool();
    server.setExecutor(threads);
    server.createContext("/", exchange -> {
      String id = exchange.getRequestURI().getPath().replaceFirst(".*/", "");
      if (id.equals("lost")) {
        exchange.close();
        return;
      }
      if (id.equals("moved")) exchange.getResponseHeaders().set("Location", "http://127.0.0.1:" + other.getAddress().getPort() + "/v1/recordings/rec_1");
      exchange.getResponseHeaders().set("Content-Type", id.equals("page") ? "text/html" : "application/json");
      byte[] body = ("{\"id\":\"" + "x".repeat(id.equals("large") ? 2000 : 3) + "\"}").getBytes(StandardCharsets.UTF_8);
      exchange.sendResponseHeaders(id.equals("moved") ? 307 : id.equals("unknown") ? 401 : 200, body.length);
      if (id.equals("slow")) {
        exchange.getResponseBody().write(body, 0, 2);
        exchange.getResponseBody().flush();
        sleep(1500);
      }
      try (exchange) {
        exchange.getResponseBody().write(body);
      }
    });
    other.start();
    server.start();
    RequestOptions once = RequestOptions.create().withMaxRetries(0);
    try {
      for (HttpClient own : new HttpClient[] {null, HttpClient.newHttpClient()}) {
        BotaApiClient client = BotaApiClient.builder().apiKey(KEY).baseUrl("http://127.0.0.1:" + server.getAddress().getPort() + "/v1").allowLoopbackHttp()
            .maxResponseBytes(1000).httpClient(own).build();
        same(client.recordings().get("rec_1").data().id(), "xxx", "a usual answer");
        same(fails(ErrorKind.REDIRECT, () -> client.recordings().get("moved")).status(), 307, "a redirect");
        check(!followed.get(), "the redirect was followed");
        same(fails(ErrorKind.HTTP, () -> client.recordings().get("unknown")).status(), 401, "a refused key");
        fails(ErrorKind.INVALID_RESPONSE, () -> client.recordings().get("page"));
        fails(ErrorKind.RESPONSE_TOO_LARGE, () -> client.recordings().get("large"));
        fails(ErrorKind.TRANSPORT, () -> client.recordings().get("lost", once));
        // The time limit also covers a body that stops halfway.
        BotaApiException slow = fails(ErrorKind.DEADLINE, () -> client.recordings().get("slow", once.withTimeout(Duration.ofMillis(400))));
        same(slow.status(), 200, "the status of a slow answer");
        same(client.recordings().get("rec_1").data().id(), "xxx", "a usual answer after the failures");
      }
    } finally {
      server.stop(0);
      other.stop(0);
      threads.shutdown();
    }
  }

  public void testTheSystemProxyIsNotUsed() {
    HttpClient http = ((Core.JavaHttp) BotaApiClient.builder().apiKey(KEY).core().http()).client();
    same(http.proxy().map(ProxySelector::getClass).orElse(null), HttpClient.Builder.NO_PROXY.getClass(), "proxy");
    check(http.cookieHandler().isEmpty() && http.followRedirects() == HttpClient.Redirect.NEVER, "cookies or redirects");
  }

  public void testBodies() {
    for (Object value : new Object[] {"x".repeat(1 << 20), "\ud800"}) {
      BotaApiException e = fails(ErrorKind.INVALID_INPUT, () -> client(Support::unused).endUsers().create(new EndUserCreateRequest().metadata(Map.of("x", value))));
      same(e.outcome(), Outcome.NOT_SUBMITTED, "outcome");
    }
    fails(ErrorKind.INVALID_INPUT, () -> client(Support::unused).endUsers().create(null));
    fails(ErrorKind.INVALID_INPUT, () -> client(Support::unused).recordings().get(null));
    try {
      new EndUserCreateRequest().metadata(Map.of("x", Double.NaN));
      throw new AssertionError("NaN was accepted");
    } catch (IllegalArgumentException e) {
      same(e.getMessage(), "not a finite number", "message");
    }
    // Null, empty and missing are three different things.
    for (Map.Entry<String, EndUserUpdateRequest> item : Map.of("{}", new EndUserUpdateRequest(), "{\"name\":null}", new EndUserUpdateRequest().name(null),
        "{\"name\":\"\"}", new EndUserUpdateRequest().name(""), "{\"metadata\":{}}", new EndUserUpdateRequest().metadata(Map.of())).entrySet()) {
      client(request -> {
        same(new String(Support.sent(request), StandardCharsets.UTF_8), item.getKey(), "body");
        return new Answer(200, "{}");
      }).endUsers().update("eu_1", item.getValue());
    }
  }

  public void testModels() {
    EndUser user = new EndUser(Core.parsed("{\"id\":\"eu_1\",\"name\":\"Private Name\"}".getBytes(StandardCharsets.UTF_8)));
    same(user.toString(), "EndUser{id, name}", "text");
    check(user.equals(new EndUser(user.json().deepCopy())) && user.hashCode() == new EndUser(user.json().deepCopy()).hashCode() && !user.equals(null), "equality");
    check(!new Result<>(200, null, user, user.json()).toString().contains("Private"), "the text of a result shows values");
    same(new RecordingsListQuery().limit(5).cursor("x").cursor(null).json().toString(), "{\"limit\":5}", "query");
  }

  public void testTheYearOfADate() {
    Map.of("0000-01-01T00:00:00Z", false, "0001-01-01T00:00:00Z", true, "0010-01-01T00:00:00Z", true, "1000-01-01T00:00:00Z", true,
        "2027-01-02T03:04:05.123456+05:30", true, "2027-13-01T00:00:00Z", false, "2027-01-01T00:00:00Z\n", false).forEach((date, accepted) -> {
          RecordingsListQuery query = new RecordingsListQuery().startDate(date);
          if (accepted) same(client(request -> new Answer(200, "{\"data\":[],\"has_more\":false}")).recordings().list(query).status(), 200, date);
          else fails(ErrorKind.INVALID_INPUT, () -> client(Support::unused).recordings().list(query));
        });
  }

  public void testConcurrentCalls() throws Exception {
    BotaApiClient client = client(request -> new Answer(200, "{\"id\":\"" + request.uri().getPath().replaceFirst(".*/", "") + "\"}"));
    var threads = Executors.newFixedThreadPool(16);
    try {
      List<Future<String>> running = IntStream.range(0, 200).mapToObj(number -> threads.submit(() -> client.recordings().get("rec_" + number).data().id())).toList();
      for (int number = 0; number < running.size(); number++) same(running.get(number).get(), "rec_" + number, "answer");
    } finally {
      threads.shutdown();
    }
  }
}
