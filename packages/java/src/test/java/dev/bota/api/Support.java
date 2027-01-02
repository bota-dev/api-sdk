package dev.bota.api;

import com.fasterxml.jackson.databind.JsonNode;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpHeaders;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Flow;
import java.util.function.Function;
import java.util.stream.Collectors;
import javax.net.ssl.SSLSession;

/** What the tests share. */
final class Support {
  static final String KEY = "sk_test_synthetic";

  private Support() {}

  static void check(boolean right, Object message) {
    if (!right) throw new AssertionError(message);
  }

  static void same(Object got, Object want, Object name) {
    check(want == null ? got == null : want.equals(got), name + ":\n got " + got + "\nwant " + want);
  }

  static BotaApiException fails(ErrorKind kind, Runnable call) {
    try {
      call.run();
    } catch (BotaApiException e) {
      check(e.kind() == kind, "the kind is " + e.kind() + ", want " + kind);
      return e;
    }
    throw new AssertionError("no exception, want " + kind);
  }

  static JsonNode contract(String name) {
    try {
      return Core.JSON.readTree(Files.readAllBytes(Path.of("../../contract", name)));
    } catch (IOException e) {
      throw new AssertionError(e);
    }
  }

  /** An answer without a network. */
  record Answer(int status, Map<String, String> headers, byte[] body, Throwable cut) {
    Answer(int status, String body) {
      this(status, Map.of("Content-Type", "application/json"), body.getBytes(StandardCharsets.UTF_8), null);
    }

    Answer with(String name, String value) {
      Map<String, String> changed = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
      changed.putAll(headers);
      if (value == null) changed.remove(name);
      else changed.put(name, value);
      return new Answer(status, changed, body, cut);
    }

    Answer cutOff(Throwable failure) {
      return new Answer(status, headers, body, failure);
    }
  }

  /** Answers every request at once with what the function gives, or fails when it gives an exception. */
  static Core.Http http(Function<HttpRequest, Object> answers) {
    return (request, handler) -> {
      Object given = answers.apply(request);
      return given instanceof Throwable failure ? CompletableFuture.failedFuture(failure) : given instanceof CompletableFuture<?> never
          ? never.thenApply(value -> null) : respond(request, handler, (Answer) given);
    };
  }

  private static CompletableFuture<HttpResponse<byte[]>> respond(HttpRequest request, HttpResponse.BodyHandler<byte[]> handler, Answer answer) {
    HttpHeaders headers = HttpHeaders.of(answer.headers.entrySet().stream().collect(Collectors.toMap(Map.Entry::getKey, entry -> List.of(entry.getValue()))), (a, b) -> true);
    HttpResponse.BodySubscriber<byte[]> body = handler.apply(new HttpResponse.ResponseInfo() {
      @Override
      public int statusCode() {
        return answer.status;
      }

      @Override
      public HttpHeaders headers() {
        return headers;
      }

      @Override
      public HttpClient.Version version() {
        return HttpClient.Version.HTTP_1_1;
      }
    });
    boolean[] cancelled = {false};
    body.onSubscribe(new Flow.Subscription() {
      @Override
      public void request(long count) {}

      @Override
      public void cancel() {
        cancelled[0] = true;
      }
    });
    if (!cancelled[0] && answer.body.length > 0) body.onNext(List.of(ByteBuffer.wrap(answer.body)));
    if (!cancelled[0]) {
      if (answer.cut != null) body.onError(answer.cut);
      else body.onComplete();
    }
    return body.getBody().toCompletableFuture().thenApply(bytes -> new Response(request, answer.status, headers, bytes));
  }

  private record Response(HttpRequest request, int statusCode, HttpHeaders headers, byte[] body) implements HttpResponse<byte[]> {
    @Override
    public Optional<HttpResponse<byte[]>> previousResponse() {
      return Optional.empty();
    }

    @Override
    public Optional<SSLSession> sslSession() {
      return Optional.empty();
    }

    @Override
    public URI uri() {
      return request.uri();
    }

    @Override
    public HttpClient.Version version() {
      return HttpClient.Version.HTTP_1_1;
    }
  }

  static Core core(Function<HttpRequest, Object> answers) {
    return BotaApiClient.builder().apiKey(KEY).core().with(http(answers));
  }

  static BotaApiClient client(Function<HttpRequest, Object> answers) {
    return new BotaApiClient(core(answers));
  }

  static BotaApiClient client(BotaApiClientBuilder builder, Function<HttpRequest, Object> answers) {
    return new BotaApiClient(builder.core().with(http(answers)));
  }

  static Object unused(HttpRequest request) {
    throw new AssertionError("nothing may be sent");
  }

  /** The body that a request sends, or null. */
  static byte[] sent(HttpRequest request) {
    if (request.bodyPublisher().isEmpty() || request.bodyPublisher().get().contentLength() == 0) return null;
    HttpResponse.BodySubscriber<byte[]> reader = HttpResponse.BodySubscribers.ofByteArray();
    request.bodyPublisher().get().subscribe(new Flow.Subscriber<>() {
      @Override
      public void onSubscribe(Flow.Subscription subscription) {
        reader.onSubscribe(subscription);
      }

      @Override
      public void onNext(ByteBuffer part) {
        reader.onNext(List.of(part));
      }

      @Override
      public void onError(Throwable failure) {
        reader.onError(failure);
      }

      @Override
      public void onComplete() {
        reader.onComplete();
      }
    });
    return reader.getBody().toCompletableFuture().join();
  }
}
