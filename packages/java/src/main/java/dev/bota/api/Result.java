package dev.bota.api;

import com.fasterxml.jackson.databind.JsonNode;
import java.net.http.HttpHeaders;

/**
 * A successful answer of the API.
 *
 * @param status the HTTP status
 * @param headers the headers of the answer
 * @param data the fields that this version of the client knows, or null when the answer has no body
 * @param json the whole answer, with fields that a later version of the API may add, or null when it has no body
 */
public record Result<T>(int status, HttpHeaders headers, T data, JsonNode json) {
  /** Shows only the status, because an answer can hold customer data and secrets. */
  @Override
  public String toString() {
    return "Result[status=" + status + "]";
  }
}
