package dev.bota.api;

import static dev.bota.api.Support.check;
import static dev.bota.api.Support.contract;
import static dev.bota.api.Support.same;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.bota.api.model.ExactNumber;
import dev.bota.api.model.Model;
import dev.bota.api.model.Recording;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** Calls every generated method with the examples that hold every described field. */
public final class MethodsTest {
  private static String camel(String name) {
    StringBuilder text = new StringBuilder();
    for (String word : name.split("_")) text.append(text.length() == 0 ? word.substring(0, 1).toLowerCase(Locale.ROOT) : word.substring(0, 1).toUpperCase(Locale.ROOT)).append(word.substring(1));
    String plain = text.toString();
    return List.of("finalize", "default", "public", "private", "package").contains(plain) ? plain + "_" : plain;
  }

  private static Method method(Class<?> owner, String name) {
    return Arrays.stream(owner.getMethods()).filter(item -> item.getName().equals(name)).max(Comparator.comparingInt(Method::getParameterCount))
        .orElseThrow(() -> new AssertionError(owner + " has no method " + name));
  }

  /** Reads every field through its own method and writes what it gives, so a field without a method is lost. */
  private static JsonNode read(Object value) throws ReflectiveOperationException {
    if (value instanceof Model model) {
      ObjectNode json = Core.JSON.createObjectNode();
      for (String name : (Iterable<String>) model.json()::fieldNames) {
        Method getter;
        try {
          getter = model.getClass().getMethod(camel(name));
        } catch (NoSuchMethodException e) {
          continue;
        }
        json.set(name, read(getter.invoke(model)));
      }
      return json;
    }
    if (value instanceof List<?> list) {
      ArrayNode json = Core.JSON.createArrayNode();
      for (Object item : list) json.add(read(item));
      return json;
    }
    if (value instanceof Map<?, ?> map) {
      ObjectNode json = Core.JSON.createObjectNode();
      for (Map.Entry<?, ?> entry : map.entrySet()) json.set((String) entry.getKey(), read(entry.getValue()));
      return json;
    }
    return Model.toJson(value);
  }

  /** Builds a model only with its setters. */
  private static Model built(Class<?> type, JsonNode json) throws ReflectiveOperationException {
    Model source = (Model) type.getConstructor(JsonNode.class).newInstance(json);
    Model target = (Model) type.getConstructor().newInstance();
    for (Map.Entry<String, JsonNode> entry : json.properties()) {
      Object value = type.getMethod(camel(entry.getKey())).invoke(source);
      for (Method setter : type.getMethods()) {
        if (!setter.getName().equals(camel(entry.getKey())) || setter.getParameterCount() != 1 || value == null && setter.getParameterTypes()[0].isPrimitive()) continue;
        same(setter.invoke(target, rebuilt(value)), target, "a setter gives the object itself");
      }
    }
    return target;
  }

  private static Object rebuilt(Object value) throws ReflectiveOperationException {
    if (value instanceof Model model) return built(model.getClass(), model.json());
    if (!(value instanceof List<?> list)) return value;
    List<Object> items = new ArrayList<>();
    for (Object item : list) items.add(rebuilt(item));
    return items;
  }

  public void testEveryMethodKeepsEveryField() throws ReflectiveOperationException {
    JsonNode samples = contract("samples.json").get("operations");
    JsonNode table = contract("operations.json").get("supported");
    JsonNode cases = contract("cases.json").get("calls");
    same(samples.size(), table.size(), "operations");
    same(Operation.TABLE.size(), table.size(), "operations");
    int bodies = 0;
    int answers = 0;
    int paged = 0;
    for (int index = 0; index < table.size(); index++) {
      JsonNode entry = table.get(index);
      JsonNode sample = samples.get(index);
      String title = entry.get("group").textValue() + "." + entry.get("name").textValue();
      JsonNode first = null;
      // The first shared case of an operation has every parameter.
      for (JsonNode item : cases) if (first == null && item.get("operationId").equals(entry.get("operationId"))) first = item;
      String want = first.at("/sent/method").textValue() + " " + first.at("/sent/url").textValue();

      JsonNode[] reply = {sample.get("answers").get(0)};
      String[] sent = {null};
      JsonNode[] sentBody = {null};
      Object owner = Support.client(request -> {
        sent[0] = request.method() + " " + request.uri();
        byte[] bytes = Support.sent(request);
        sentBody[0] = bytes == null ? null : Core.parsed(bytes);
        return reply[0].hasNonNull("body") ? new Support.Answer(reply[0].get("status").intValue(), reply[0].get("body").toString()) : new Support.Answer(reply[0].get("status").intValue(), "");
      });
      for (String part : entry.get("group").textValue().split("\\.")) owner = owner.getClass().getMethod(camel(part)).invoke(owner);
      Method call = method(owner.getClass(), camel(entry.get("name").textValue()));

      JsonNode body = null;
      for (JsonNode item : sample.get("bodies")) {
        bodies++;
        body = item;
        call.invoke(owner, arguments(call, entry, first, item));
        same(sent[0], want, title);
        same(sentBody[0], item, title);
      }
      for (JsonNode item : sample.get("answers")) {
        answers++;
        reply[0] = item;
        Result<?> result = (Result<?>) call.invoke(owner, arguments(call, entry, first, body));
        same(sent[0], want, title);
        same(result.status(), item.get("status").intValue(), title);
        same(result.json(), item.hasNonNull("body") ? item.get("body") : null, title);
        if (item.hasNonNull("body")) same(read(result.data()).toString(), item.get("body").toString(), title);
      }
      if (entry.at("/pagination/style").asText().equals("cursor")) {
        paged++;
        ObjectNode last = reply[0].deepCopy();
        ((ObjectNode) last.get("body")).put(entry.at("/pagination/has_more_field").textValue(), false);
        reply[0] = last;
        Method pages = method(owner.getClass(), call.getName() + "Pages");
        int count = 0;
        for (Object page : (Iterable<?>) pages.invoke(owner, arguments(pages, entry, first, null))) {
          same(((Result<?>) page).json(), last.get("body"), title);
          count++;
        }
        same(count, 1, title);
        same(sent[0], want, title);
      }
    }
    check(bodies >= 50 && answers >= 150 && paged == 8, bodies + " bodies, " + answers + " answers, " + paged + " paging methods");
    System.out.println(table.size() + " methods, " + bodies + " bodies, " + answers + " answers, " + paged + " paging methods");
  }

  private static Object[] arguments(Method call, JsonNode entry, JsonNode first, JsonNode body) throws ReflectiveOperationException {
    List<Object> values = new ArrayList<>();
    for (JsonNode parameter : entry.get("parameters")) {
      if (!parameter.get("in").asText().equals("path")) continue;
      JsonNode value = first.at("/input/path").get(parameter.get("name").textValue());
      values.add(value.isTextual() ? value.textValue() : (Object) value.longValue());
    }
    for (Class<?> type : Arrays.asList(call.getParameterTypes()).subList(values.size(), call.getParameterCount())) {
      if (type == RequestOptions.class) {
        values.add(null);
      } else if (type.getSimpleName().endsWith("Query")) {
        Object query = type.getConstructor().newInstance();
        for (Map.Entry<String, JsonNode> item : first.at("/input/query").properties()) {
          Method setter = Arrays.stream(type.getMethods()).filter(method -> method.getName().equals(camel(item.getKey())) && !Modifier.isStatic(method.getModifiers())).findFirst().orElseThrow();
          Class<?> kind = setter.getParameterTypes()[0];
          JsonNode value = item.getValue();
          setter.invoke(query, kind == String.class ? value.textValue() : kind == long.class ? (Object) value.longValue() : kind == double.class ? (Object) value.doubleValue() : (Object) value.booleanValue());
        }
        values.add(query);
      } else if (body == null) {
        values.add(null);
      } else {
        values.add(Model.class.isAssignableFrom(type) ? built(type, body) : Core.map(body));
      }
    }
    return values.toArray();
  }

  public void testExactNumbers() {
    for (String text : List.of("9223372036854775807", "\"9223372036854775807\"", "\"0.900\"", "0.900", "\"NaN\"")) {
      JsonNode json = Core.parsed(("{\"file_size_bytes\":" + text + "}").getBytes(StandardCharsets.UTF_8));
      ExactNumber number = new Recording(json).fileSizeBytes();
      same(number.toString(), text.replace("\"", ""), text);
      same(Model.toJson(number), json.get("file_size_bytes"), text);
      if (text.contains("NaN")) check(Double.isNaN(number.doubleValue()), text);
      if (text.contains("922")) same(number.longValue(), Long.MAX_VALUE, text);
    }
  }
}
