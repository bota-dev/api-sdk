package dev.bota.api.model;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

/**
 * One JSON object of the API with methods for the fields that this version knows. The methods read and change the
 * object behind {@link #json()}, which also has every other field. Not safe for changes from several threads.
 */
public abstract class Model {
  private static final ObjectMapper MAPPER = new ObjectMapper();

  private final ObjectNode json;

  Model() {
    json = JsonNodeFactory.instance.objectNode();
  }

  Model(JsonNode json) {
    if (!(json instanceof ObjectNode object)) throw new IllegalArgumentException("not a JSON object");
    this.json = object;
  }

  /** The object itself, to read or add a field that this version does not know, or to tell null from missing. */
  public final ObjectNode json() {
    return json;
  }

  /**
   * Gives a value as JSON: a model, a list, a map with text keys, JSON itself, or any value that Jackson can write.
   *
   * @throws IllegalArgumentException when the value cannot be written as JSON
   */
  public static JsonNode toJson(Object value) {
    if (value == null) return JsonNodeFactory.instance.nullNode();
    if (value instanceof Model model) return model.json;
    if (value instanceof ExactNumber number) return number.json();
    if (value instanceof JsonNode node) return node;
    if (value instanceof Double number && !Double.isFinite(number) || value instanceof Float other && !Float.isFinite(other)) {
      throw new IllegalArgumentException("not a finite number");
    }
    if (value instanceof Iterable<?> list) {
      ArrayNode array = JsonNodeFactory.instance.arrayNode();
      list.forEach(item -> array.add(toJson(item)));
      return array;
    }
    if (value instanceof Map<?, ?> map) {
      ObjectNode object = JsonNodeFactory.instance.objectNode();
      map.forEach((name, item) -> object.set(String.valueOf(name), toJson(item)));
      return object;
    }
    return MAPPER.valueToTree(value);
  }

  final void set(String name, Object value) {
    json.set(name, toJson(value));
  }

  /** Sets a query value. Null leaves it out. */
  final void put(String name, Object value) {
    if (value == null) json.remove(name);
    else set(name, value);
  }

  /** Reads a field, and gives null when it is null or missing. */
  final <T> T get(String name, Function<JsonNode, T> read) {
    JsonNode value = json.get(name);
    if (value == null || value.isNull()) return null;
    try {
      return read.apply(value);
    } catch (IllegalArgumentException e) {
      throw new IllegalStateException(getClass().getSimpleName() + "." + name + " has another type than described", e);
    }
  }

  @Override
  public final boolean equals(Object other) {
    return other != null && other.getClass() == getClass() && ((Model) other).json.equals(json);
  }

  @Override
  public final int hashCode() {
    return json.hashCode();
  }

  /** Shows only the names of the fields, because the values can be customer data or secrets. */
  @Override
  public final String toString() {
    return getClass().getSimpleName() + StreamSupport.stream(((Iterable<String>) json::fieldNames).spliterator(), false).collect(Collectors.joining(", ", "{", "}"));
  }
}
