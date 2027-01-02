package dev.bota.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/** One line of the generated table of what the client can send. See contract/operations.json. */
final class Operation {
  static final Map<String, Operation> TABLE = table();

  final String method;
  final String path;
  final String body;
  final boolean retry;
  /** What a successful status holds: json or empty. */
  final Map<Integer, String> success = new LinkedHashMap<>();
  final List<Parameter> parameters = new ArrayList<>();
  final Cursor cursor;

  record Parameter(boolean inPath, String name, boolean required, Rule rule) {}

  record Cursor(String parameter, String next, String more, String items) {}

  private static Map<String, Operation> table() {
    try (InputStream file = Operation.class.getResourceAsStream("operations.json")) {
      Map<String, Operation> all = new LinkedHashMap<>();
      Core.JSON.readTree(file).properties().forEach(entry -> all.put(entry.getKey(), new Operation(entry.getValue())));
      return all;
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  private Operation(JsonNode entry) {
    method = entry.get("method").textValue();
    path = entry.get("path").textValue();
    body = entry.get("body").textValue();
    retry = entry.get("retry").booleanValue();
    entry.get("success").properties().forEach(item -> success.put(Integer.valueOf(item.getKey()), item.getValue().textValue()));
    for (JsonNode item : entry.get("parameters")) {
      parameters.add(new Parameter(item.get("in").textValue().equals("path"), item.get("name").textValue(), item.get("required").booleanValue(),
          new Rule(item.get("schema"))));
    }
    JsonNode page = entry.get("pagination");
    cursor = page == null ? null : new Cursor(page.get("cursor_param").textValue(), page.get("next_cursor_field").textValue(),
        page.get("has_more_field").textValue(), page.get("items_field").textValue());
  }

  /** Gives the path and query of a call, or null when the description does not allow the input. */
  String target(ObjectNode path, ObjectNode query, JsonNode body) {
    if (this.body.equals("none") && body != null || this.body.equals("required") && body == null) return null;
    String route = this.path;
    StringBuilder search = new StringBuilder();
    int used = 0;
    for (Parameter parameter : parameters) {
      JsonNode value = (parameter.inPath ? path : query).get(parameter.name);
      if (value == null) {
        if (parameter.required) return null;
        continue;
      }
      used++;
      if (!parameter.rule.allows(value)) return null;
      String text = value.isNumber() ? numberText(value.decimalValue()) : value.asText();
      String escaped = URLEncoder.encode(text, StandardCharsets.UTF_8);
      if (!parameter.inPath) {
        search.append(search.length() == 0 ? '?' : '&').append(URLEncoder.encode(parameter.name, StandardCharsets.UTF_8)).append('=').append(escaped);
        continue;
      }
      if (text.isEmpty() || text.equals(".") || text.equals("..")) return null;
      route = route.replace("{" + parameter.name + "}", escaped.replace("+", "%20").replace("%21", "!").replace("%27", "'")
          .replace("%28", "(").replace("%29", ")").replace("%7E", "~"));
    }
    return used == path.size() + query.size() ? route + search : null;
  }

  /** Writes a number as JavaScript and the shared cases do. */
  static String numberText(BigDecimal value) {
    BigDecimal number = value.stripTrailingZeros();
    BigDecimal size = number.abs();
    if (size.signum() == 0 || size.compareTo(new BigDecimal("1e-6")) >= 0 && size.compareTo(new BigDecimal("1e21")) < 0) return number.toPlainString();
    String digits = size.unscaledValue().toString();
    int exponent = number.precision() - number.scale() - 1;
    return (number.signum() < 0 ? "-" : "") + digits.charAt(0) + (digits.length() > 1 ? "." + digits.substring(1) : "")
        + "e" + (exponent < 0 ? "-" : "+") + Math.abs(exponent);
  }

  /** What the description allows as a path or query value. */
  static final class Rule {
    private static final BigDecimal SAFE_INTEGER = BigDecimal.valueOf((1L << 53) - 1);

    private final List<String> types = new ArrayList<>();
    private final List<JsonNode> allowed = new ArrayList<>();
    private final BigDecimal minimum;
    private final BigDecimal maximum;
    private final int minLength;
    private final int maxLength;
    private final Pattern pattern;
    private final List<Rule> all = new ArrayList<>();
    private final List<Rule> any = new ArrayList<>();

    Rule(JsonNode schema) {
      JsonNode type = schema.path("type");
      if (type.isTextual()) types.add(type.textValue());
      type.forEach(item -> types.add(item.textValue()));
      schema.path("enum").forEach(allowed::add);
      if (schema.has("const")) allowed.add(schema.get("const"));
      minimum = schema.has("minimum") ? schema.get("minimum").decimalValue() : null;
      maximum = schema.has("maximum") ? schema.get("maximum").decimalValue() : null;
      minLength = schema.path("minLength").asInt(0);
      maxLength = schema.path("maxLength").asInt(Integer.MAX_VALUE);
      pattern = schema.has("pattern") ? Pattern.compile(schema.get("pattern").textValue()) : null;
      schema.path("allOf").forEach(part -> all.add(new Rule(part)));
      schema.path("anyOf").forEach(part -> any.add(new Rule(part)));
    }

    boolean allows(JsonNode value) {
      List<String> kinds;
      if (value.isTextual()) {
        kinds = List.of("string");
        String text = value.textValue();
        if (!StandardCharsets.UTF_8.newEncoder().canEncode(text) || text.length() < minLength || text.length() > maxLength
            || pattern != null && !pattern.matcher(text).find()) {
          return false;
        }
      } else if (value.isBoolean()) {
        kinds = List.of("boolean");
      } else if (value.isNumber()) {
        BigDecimal number = value.decimalValue();
        kinds = number.stripTrailingZeros().scale() <= 0 ? List.of("number", "integer") : List.of("number");
        if (number.abs().compareTo(SAFE_INTEGER) > 0 || minimum != null && number.compareTo(minimum) < 0 || maximum != null && number.compareTo(maximum) > 0) {
          return false;
        }
      } else {
        return false;
      }
      return (types.isEmpty() || types.stream().anyMatch(kinds::contains)) && (allowed.isEmpty() || allowed.stream().anyMatch(item -> same(item, value)))
          && all.stream().allMatch(part -> part.allows(value)) && (any.isEmpty() || any.stream().anyMatch(part -> part.allows(value)));
    }

    private static boolean same(JsonNode left, JsonNode right) {
      return left.isNumber() && right.isNumber() ? left.decimalValue().compareTo(right.decimalValue()) == 0 : left.equals(right);
    }
  }
}
