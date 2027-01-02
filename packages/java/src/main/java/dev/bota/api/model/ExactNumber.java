package dev.bota.api.model;

import com.fasterxml.jackson.databind.JsonNode;

/** A number that the API sends either as a number or, to keep every digit, as text. */
public final class ExactNumber {
  private final JsonNode json;

  ExactNumber(JsonNode json) {
    this.json = json;
  }

  JsonNode json() {
    return json;
  }

  /**
   * The number as an integer.
   *
   * @throws NumberFormatException when it is not one
   */
  public long longValue() {
    return Long.parseLong(toString());
  }

  /** The nearest double. It can be NaN when the API sent "NaN". */
  public double doubleValue() {
    return Double.parseDouble(toString());
  }

  /** The number with every digit that the API sent. */
  @Override
  public String toString() {
    return json.asText();
  }

  @Override
  public boolean equals(Object other) {
    return other instanceof ExactNumber number && number.toString().equals(toString());
  }

  @Override
  public int hashCode() {
    return toString().hashCode();
  }
}
