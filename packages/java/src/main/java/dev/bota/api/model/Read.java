package dev.bota.api.model;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

/** Reads the value of one field. */
final class Read {
  private Read() {}

  private static JsonNode when(boolean right, JsonNode value) {
    if (!right) throw new IllegalArgumentException("unexpected " + value.getNodeType());
    return value;
  }

  static String string(JsonNode value) {
    return when(value.isTextual(), value).textValue();
  }

  static Long integer(JsonNode value) {
    return when(value.isIntegralNumber() && value.canConvertToLong(), value).longValue();
  }

  static Double number(JsonNode value) {
    return when(value.isNumber(), value).doubleValue();
  }

  static Boolean bool(JsonNode value) {
    return when(value.isBoolean(), value).booleanValue();
  }

  static ExactNumber exact(JsonNode value) {
    return new ExactNumber(when(value.isNumber() || value.isTextual(), value));
  }

  static JsonNode json(JsonNode value) {
    return value;
  }

  static <T> Function<JsonNode, List<T>> list(Function<JsonNode, T> read) {
    return value -> {
      List<T> items = new ArrayList<>();
      when(value.isArray(), value).forEach(item -> items.add(item.isNull() ? null : read.apply(item)));
      return Collections.unmodifiableList(items);
    };
  }

  static <T> Function<JsonNode, Map<String, T>> map(Function<JsonNode, T> read) {
    return value -> {
      Map<String, T> items = new LinkedHashMap<>();
      when(value.isObject(), value).properties().forEach(entry -> items.put(entry.getKey(), entry.getValue().isNull() ? null : read.apply(entry.getValue())));
      return Collections.unmodifiableMap(items);
    };
  }
}
