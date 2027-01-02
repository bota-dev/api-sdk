package dev.bota.api;

import com.fasterxml.jackson.databind.JsonNode;
import java.net.http.HttpHeaders;

/** The exception of every failed call. Its message never holds the key, the address or a text of the API. */
public final class BotaApiException extends RuntimeException {
  private static final long serialVersionUID = 1;

  private final ErrorKind kind;
  private final int status;
  private final transient HttpHeaders headers;
  private final transient JsonNode body;
  private Outcome outcome;

  BotaApiException(ErrorKind kind, int status, HttpHeaders headers, JsonNode body, Throwable cause) {
    super(describe(kind, status, body), cause);
    this.kind = kind;
    this.status = status;
    this.headers = headers;
    this.body = body;
  }

  BotaApiException(ErrorKind kind) {
    this(kind, 0, null, null, null);
  }

  BotaApiException with(Outcome value) {
    outcome = value;
    return this;
  }

  private static String describe(ErrorKind kind, int status, JsonNode body) {
    String code = text(body, "code");
    return "bota: " + kind.description + (status == 0 ? "" : " (status " + status
        + (code != null && code.matches("[A-Za-z0-9_.-]{1,64}") ? ", code " + code : "") + ")");
  }

  private static String text(JsonNode body, String name) {
    return body == null ? null : body.path("error").path(name).textValue();
  }

  /** What went wrong. */
  public ErrorKind kind() {
    return kind;
  }

  /** The HTTP status, or 0 when there was no answer. */
  public int status() {
    return status;
  }

  /** The error code of the API, or null. */
  public String code() {
    return text(body, "code");
  }

  /** The name of the input that the API refused, or null. */
  public String param() {
    return text(body, "param");
  }

  /** The message of the API, or null. It can hold customer data. */
  public String apiMessage() {
    return text(body, "message");
  }

  /** Names the request when you ask Bota for help, or null. */
  public String requestId() {
    String id = text(body, "request_id");
    return id != null || headers == null ? id : headers.firstValue("X-Request-Id").orElse(null);
  }

  /** Whether a write may have taken effect, or null for a read. */
  public Outcome outcome() {
    return outcome;
  }

  /** The headers of the answer, or null when there was none. */
  public HttpHeaders headers() {
    return headers;
  }

  /** The answer of the API, or null when there was none that is JSON. */
  public JsonNode body() {
    return body;
  }
}
