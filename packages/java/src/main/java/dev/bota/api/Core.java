package dev.bota.api;

import com.fasterxml.jackson.core.JsonFactory;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.StreamReadConstraints;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.cfg.JsonNodeFeature;
import com.fasterxml.jackson.databind.json.JsonMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.fasterxml.jackson.databind.node.TextNode;
import dev.bota.api.model.Model;
import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpHeaders;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.ByteBuffer;
import java.nio.CharBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.time.DateTimeException;
import java.time.Duration;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Set;
import java.util.TreeMap;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionStage;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Flow;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Function;
import java.util.regex.Pattern;

/** What every group of methods shares: checking, sending, retrying and reading. */
final class Core {
  static final int MAXIMUM_RETRIES = 2;
  static final int MAXIMUM_RESPONSE = 64 << 20;
  static final int DEFAULT_PAGES = 100;
  static final int DEFAULT_ITEMS = 10_000;
  private static final int MAXIMUM_BODY = 1 << 20;
  private static final Duration MAXIMUM_TIMEOUT = Duration.ofSeconds(120);
  private static final String REDACTED = "[REDACTED]";
  private static final Pattern KEY = Pattern.compile("[\\x21-\\x7e]{1,8192}");

  static final ObjectMapper JSON = JsonMapper.builder(JsonFactory.builder()
          .streamReadConstraints(StreamReadConstraints.builder().maxStringLength(MAXIMUM_RESPONSE).build()).build())
      .enable(DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS, DeserializationFeature.FAIL_ON_TRAILING_TOKENS)
      .disable(JsonNodeFeature.STRIP_TRAILING_BIGDECIMAL_ZEROES).build();

  record Settings(Duration timeout, int retries, int maxPages, int maxItems) {
    boolean valid() {
      return timeout != null && !timeout.isNegative() && !timeout.isZero() && timeout.compareTo(MAXIMUM_TIMEOUT) <= 0
          && retries >= 0 && retries <= MAXIMUM_RETRIES && maxPages >= 1 && maxPages <= 10_000 && maxItems >= 1 && maxItems <= 1_000_000;
    }
  }

  /** Sends one request. The handler decides from the status and headers what to keep of the body. */
  interface Http {
    CompletableFuture<HttpResponse<byte[]>> send(HttpRequest request, HttpResponse.BodyHandler<byte[]> handler);
  }

  record JavaHttp(HttpClient client) implements Http {
    @Override
    public CompletableFuture<HttpResponse<byte[]>> send(HttpRequest request, HttpResponse.BodyHandler<byte[]> handler) {
      return client.sendAsync(request, handler);
    }
  }

  private final String root;
  private final CredentialProvider credentials;
  private final Http http;
  private final int maxResponse;
  private final Settings settings;

  Core(String root, CredentialProvider credentials, Http http, int maxResponse, Settings settings) {
    this.root = root;
    this.credentials = credentials;
    this.http = http;
    this.maxResponse = maxResponse;
    this.settings = settings;
  }

  /** The same settings with another way to send, for tests. */
  Core with(Http other) {
    return new Core(root, credentials, other, maxResponse, settings);
  }

  Http http() {
    return http;
  }

  static boolean validKey(String key) {
    return key != null && KEY.matcher(key).matches();
  }

  /** Path values by name. */
  static ObjectNode path(Object... pairs) {
    ObjectNode values = JSON.createObjectNode();
    for (int index = 0; index < pairs.length; index += 2) values.set((String) pairs[index], Model.toJson(pairs[index + 1]));
    return values;
  }

  /** Reads an answer that has no described fields. */
  static Map<String, JsonNode> map(JsonNode json) {
    Map<String, JsonNode> values = new LinkedHashMap<>();
    json.properties().forEach(entry -> values.put(entry.getKey(), entry.getValue()));
    return values;
  }

  /** One checked call. */
  private static final class Request {
    final Operation operation;
    String target;
    byte[] body;
    int retries;
    boolean sent;

    Request(Operation operation) {
      this.operation = operation;
    }

    /** Adds to the exception of a write whether the write may have taken effect. */
    BotaApiException failed(BotaApiException failure) {
      return operation.method.equals("GET") ? failure : failure.with(sent ? Outcome.UNKNOWN : Outcome.NOT_SUBMITTED);
    }
  }

  private Settings changed(RequestOptions options) {
    if (options == null) return settings;
    return new Settings(options.timeout == null ? settings.timeout : options.timeout, options.maxRetries == null ? settings.retries : options.maxRetries,
        options.maxPages == null ? settings.maxPages : options.maxPages, options.maxItems == null ? settings.maxItems : options.maxItems);
  }

  /** Checks everything about a call that can be checked before anything is sent. */
  private Request prepare(String id, ObjectNode path, ObjectNode query, Object body, RequestOptions options, Settings settings) {
    Request request = new Request(Operation.TABLE.get(id));
    boolean valid = settings.valid() && (options == null || options.maxRetries == null || options.maxRetries == 0 || request.operation.retry);
    if (valid && body != null) {
      try {
        JsonNode json = Model.toJson(body);
        // A strict encoder refuses half of a surrogate pair, which Jackson would replace.
        ByteBuffer bytes = StandardCharsets.UTF_8.newEncoder().encode(CharBuffer.wrap(JSON.writeValueAsString(json)));
        request.body = new byte[bytes.remaining()];
        bytes.get(request.body);
        valid = json.isObject() && request.body.length <= MAXIMUM_BODY;
      } catch (IllegalArgumentException | JsonProcessingException | CharacterCodingException e) {
        valid = false;
      }
    }
    if (valid) request.target = request.operation.target(path, query, request.body == null ? null : JSON.nullNode());
    if (request.target == null) throw request.failed(new BotaApiException(ErrorKind.INVALID_INPUT));
    request.retries = request.operation.retry ? settings.retries : 0;
    return request;
  }

  <T> Result<T> call(String id, ObjectNode path, Model query, Object body, Function<JsonNode, T> read, RequestOptions options) {
    ObjectNode values = query == null ? JSON.createObjectNode() : query.json();
    Settings settings = changed(options);
    Request request = prepare(id, path, values, body, options, settings);
    if (options != null && (options.maxPages != null || options.maxItems != null)) throw request.failed(new BotaApiException(ErrorKind.INVALID_INPUT));
    return typed(send(request, System.nanoTime() + settings.timeout.toNanos()), request, read);
  }

  private static <T> Result<T> typed(Result<JsonNode> result, Request request, Function<JsonNode, T> read) {
    if (result.json() == null) return new Result<>(result.status(), result.headers(), null, null);
    if (!result.json().isObject()) {
      throw request.failed(new BotaApiException(ErrorKind.INVALID_RESPONSE, result.status(), result.headers(), result.json(), null));
    }
    return new Result<>(result.status(), result.headers(), read.apply(result.json()), result.json());
  }

  /** Makes the attempts of one call. */
  private Result<JsonNode> send(Request request, long deadline) {
    for (int attempt = 0; ; attempt++) {
      Attempt tried = new Attempt(request, deadline);
      try {
        return tried.run();
      } catch (BotaApiException failure) {
        request.failed(failure);
        Duration wait = retryDelay(failure, tried.after, tried.blocked, attempt);
        if (attempt >= request.retries || wait == null || wait.toNanos() >= deadline - System.nanoTime()) throw failure;
        try {
          TimeUnit.NANOSECONDS.sleep(wait.toNanos());
        } catch (InterruptedException e) {
          Thread.currentThread().interrupt();
          throw request.failed(new BotaApiException(ErrorKind.ABORTED, failure.status(), failure.headers(), null, e));
        }
      }
    }
  }

  /** One sending of a request. */
  private final class Attempt {
    final Request request;
    final long deadline;
    String after = "";
    /** The answer rules out another attempt. */
    boolean blocked;

    Attempt(Request request, long deadline) {
      this.request = request;
      this.deadline = deadline;
    }

    private void checkTime() {
      if (Thread.currentThread().isInterrupted()) throw new BotaApiException(ErrorKind.ABORTED);
      if (deadline - System.nanoTime() <= 0) throw new BotaApiException(ErrorKind.DEADLINE);
    }

    Result<JsonNode> run() {
      checkTime();
      String key;
      try {
        key = credentials.apiKey();
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        throw new BotaApiException(ErrorKind.ABORTED, 0, null, null, e);
      } catch (Exception e) {
        throw new BotaApiException(ErrorKind.CREDENTIALS, 0, null, null, e);
      }
      if (!validKey(key)) throw new BotaApiException(ErrorKind.CREDENTIALS);
      checkTime();
      HttpRequest.Builder outgoing = HttpRequest.newBuilder(URI.create(root + request.target))
          .method(request.operation.method, request.body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofByteArray(request.body))
          .header("Authorization", "Bearer " + key).header("Accept", "application/json").header("Accept-Encoding", "identity");
      if (request.body != null) outgoing.header("Content-Type", "application/json");

      AtomicReference<HttpResponse.ResponseInfo> started = new AtomicReference<>();
      request.sent = true;
      CompletableFuture<HttpResponse<byte[]>> pending = http.send(outgoing.build(), info -> {
        started.set(info);
        return new Body(refusal(info.statusCode(), info.headers()) != null || isEmpty(info.statusCode()) ? 0 : maxResponse);
      });
      HttpResponse<byte[]> response;
      try {
        response = pending.get(Math.max(0, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);
      } catch (TimeoutException e) {
        pending.cancel(true);
        throw broken(ErrorKind.DEADLINE, started.get(), key, null);
      } catch (InterruptedException e) {
        pending.cancel(true);
        Thread.currentThread().interrupt();
        throw broken(ErrorKind.ABORTED, started.get(), key, e);
      } catch (ExecutionException e) {
        throw broken(ErrorKind.TRANSPORT, started.get(), key, e.getCause());
      }

      int status = response.statusCode();
      HttpHeaders headers = scrubbed(response.headers(), key);
      after = String.join(", ", response.headers().allValues("Retry-After"));
      ErrorKind refused = refusal(status, response.headers());
      blocked = encoded(response.headers());
      if (refused != null) throw new BotaApiException(refused, status, headers, null, null);
      if (isEmpty(status)) return new Result<>(status, headers, null, null);
      if (response.body() == null) throw new BotaApiException(ErrorKind.RESPONSE_TOO_LARGE, status, headers, null, null);
      JsonNode json = parsed(response.body());
      if (json == null) throw new BotaApiException(ErrorKind.INVALID_RESPONSE, status, headers, null, null);
      if (status < 200 || status > 299) throw new BotaApiException(ErrorKind.HTTP, status, headers, scrubbed(json, key), null);
      if (!"json".equals(request.operation.success.get(status))) {
        throw new BotaApiException(ErrorKind.INVALID_RESPONSE, status, headers, scrubbed(json, key), null);
      }
      return new Result<>(status, headers, null, json);
    }

    private BotaApiException broken(ErrorKind kind, HttpResponse.ResponseInfo info, String key, Throwable cause) {
      if (info == null) return new BotaApiException(kind, 0, null, null, cause);
      after = String.join(", ", info.headers().allValues("Retry-After"));
      return new BotaApiException(kind, info.statusCode(), scrubbed(info.headers(), key), null, cause);
    }

    private boolean isEmpty(int status) {
      return "empty".equals(request.operation.success.get(status));
    }

    /** Why the answer is refused before its body is read, or null. */
    private ErrorKind refusal(int status, HttpHeaders headers) {
      if (status >= 300 && status < 400) return ErrorKind.REDIRECT;
      if (encoded(headers)) return ErrorKind.INVALID_RESPONSE;
      if (isEmpty(status)) return null;
      String type = headers.firstValue("Content-Type").orElse("").split(";", 2)[0].strip().toLowerCase(Locale.ROOT);
      return type.equals("application/json") || type.endsWith("+json") ? null : ErrorKind.INVALID_RESPONSE;
    }
  }

  private static boolean encoded(HttpHeaders headers) {
    String coding = headers.firstValue("Content-Encoding").orElse("").strip();
    return !coding.isEmpty() && !coding.equalsIgnoreCase("identity");
  }

  /** Reads a body up to a size. The result is null for a larger one, and empty for the size 0, which reads nothing. */
  static final class Body implements HttpResponse.BodySubscriber<byte[]> {
    private final int size;
    private final CompletableFuture<byte[]> result = new CompletableFuture<>();
    private final ByteArrayOutputStream read = new ByteArrayOutputStream();
    private Flow.Subscription subscription;

    Body(int size) {
      this.size = size;
    }

    @Override
    public CompletionStage<byte[]> getBody() {
      return result;
    }

    @Override
    public void onSubscribe(Flow.Subscription subscription) {
      this.subscription = subscription;
      if (size == 0) {
        result.complete(new byte[0]);
        subscription.cancel();
      } else {
        subscription.request(Long.MAX_VALUE);
      }
    }

    @Override
    public void onNext(List<ByteBuffer> parts) {
      if (result.isDone()) return;
      for (ByteBuffer part : parts) {
        if (part.remaining() > size - read.size()) {
          result.complete(null);
          subscription.cancel();
          return;
        }
        byte[] bytes = new byte[part.remaining()];
        part.get(bytes);
        read.writeBytes(bytes);
      }
    }

    @Override
    public void onError(Throwable failure) {
      result.completeExceptionally(failure);
    }

    @Override
    public void onComplete() {
      result.complete(read.toByteArray());
    }
  }

  /** Reads one JSON value that is written in UTF-8, or gives null. */
  static JsonNode parsed(byte[] answer) {
    try {
      String text = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(answer)).toString();
      JsonNode json = JSON.readTree(text.startsWith("\ufeff") ? text.substring(1) : text);
      return json == null || json.isMissingNode() ? null : json;
    } catch (CharacterCodingException | JsonProcessingException e) {
      return null;
    }
  }

  private static String scrubbed(String text, String key) {
    return text.replace(key, REDACTED).replace(URLEncoder.encode(key, StandardCharsets.UTF_8), REDACTED);
  }

  private static HttpHeaders scrubbed(HttpHeaders headers, String key) {
    Map<String, List<String>> clean = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
    headers.map().forEach((name, values) -> clean.put(scrubbed(name, key), values.stream().map(value -> scrubbed(value, key)).toList()));
    return HttpHeaders.of(clean, (name, value) -> true);
  }

  private static JsonNode scrubbed(JsonNode json, String key) {
    if (json.isTextual()) return TextNode.valueOf(scrubbed(json.textValue(), key));
    if (json.isArray()) {
      ArrayNode clean = JSON.createArrayNode();
      json.forEach(item -> clean.add(scrubbed(item, key)));
      return clean;
    }
    if (!json.isObject()) return json;
    ObjectNode clean = JSON.createObjectNode();
    json.properties().forEach(entry -> clean.set(scrubbed(entry.getKey(), key), scrubbed(entry.getValue(), key)));
    return clean;
  }

  /** How long to wait before a read is sent again, or null when the failure is not one that may be temporary. */
  private static Duration retryDelay(BotaApiException failure, String after, boolean blocked, int attempt) {
    Duration advised = retryAfter(after, ZonedDateTime.now(ZoneOffset.UTC));
    if (blocked || advised != null && advised.compareTo(Duration.ofSeconds(10)) > 0) return null;
    int status = failure.status();
    boolean temporary = switch (failure.kind()) {
      // A gateway can answer with a page that is not JSON.
      case HTTP, INVALID_RESPONSE -> status == 502 || status == 503 || status == 504
          || status == 429 && advised != null && !"RATE_LIMIT_EXCEEDED".equals(failure.code());
      case TRANSPORT -> status == 0 || status == 200 || status == 502 || status == 503 || status == 504;
      default -> false;
    };
    if (!temporary) return null;
    // Half of the wait is random, so that clients that fail together do not all come back together.
    long half = 100L << attempt;
    Duration own = Duration.ofMillis(half + ThreadLocalRandom.current().nextLong(half));
    return advised != null && advised.compareTo(own) > 0 ? advised : own;
  }

  private static final DateTimeFormatter HTTP_DATE = DateTimeFormatter.ofPattern("EEE, dd MMM uuuu HH:mm:ss 'GMT'", Locale.US).withZone(ZoneOffset.UTC);

  /** Reads a number of seconds or an HTTP date, or gives null. */
  static Duration retryAfter(String text, ZonedDateTime now) {
    if (text.matches("[0-9]+")) return Duration.ofSeconds(text.length() > 9 ? 999_999_999 : Long.parseLong(text));
    try {
      ZonedDateTime at = ZonedDateTime.parse(text, HTTP_DATE);
      return at.isBefore(now) ? Duration.ZERO : Duration.between(now, at);
    } catch (DateTimeException e) {
      return null;
    }
  }

  /** Follows the cursor of a list. One time limit covers all pages of one iteration. */
  <T> Iterable<Result<T>> pages(String id, ObjectNode path, Model query, Function<JsonNode, T> read, RequestOptions options) {
    ObjectNode first = query == null ? JSON.createObjectNode() : query.json().deepCopy();
    return () -> new Pages<>(id, path, first.deepCopy(), read, options);
  }

  private final class Pages<T> implements Iterator<Result<T>> {
    private final String id;
    private final ObjectNode path;
    private final ObjectNode query;
    private final Function<JsonNode, T> read;
    private final RequestOptions options;
    private final Settings settings;
    private final Operation.Cursor cursor;
    private final Set<String> seen = new HashSet<>();
    private final long start = System.nanoTime();
    private int pages;
    private int items;
    private boolean more = true;

    Pages(String id, ObjectNode path, ObjectNode query, Function<JsonNode, T> read, RequestOptions options) {
      this.id = id;
      this.path = path;
      this.query = query;
      this.read = read;
      this.options = options;
      this.settings = changed(options);
      this.cursor = Operation.TABLE.get(id).cursor;
      if (query.path(cursor.parameter()).isTextual()) seen.add(query.get(cursor.parameter()).textValue());
    }

    @Override
    public boolean hasNext() {
      return more;
    }

    @Override
    public Result<T> next() {
      if (!more) throw new NoSuchElementException();
      // After an exception there is no next page.
      more = false;
      Request request = prepare(id, path, query, null, options, settings);
      if (pages > 0 && (pages >= settings.maxPages || items >= settings.maxItems)) throw new BotaApiException(ErrorKind.PAGINATION);
      Result<JsonNode> result = send(request, start + settings.timeout.toNanos());
      JsonNode list = result.json().path(cursor.items());
      JsonNode another = result.json().path(cursor.more());
      items += list.size();
      if (!list.isArray() || !another.isBoolean() || items > settings.maxItems) throw new BotaApiException(ErrorKind.PAGINATION);
      if (another.booleanValue()) {
        String next = result.json().path(cursor.next()).textValue();
        if (next == null || next.isEmpty() || !seen.add(next)) throw new BotaApiException(ErrorKind.PAGINATION);
        query.put(cursor.parameter(), next);
      }
      pages++;
      Result<T> page = typed(result, request, read);
      more = another.booleanValue();
      return page;
    }
  }
}
