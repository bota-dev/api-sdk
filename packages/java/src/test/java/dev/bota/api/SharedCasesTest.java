package dev.bota.api;

import static dev.bota.api.Support.KEY;
import static dev.bota.api.Support.check;
import static dev.bota.api.Support.contract;
import static dev.bota.api.Support.same;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.sun.net.httpserver.HttpServer;
import dev.bota.api.model.EndUsersListQuery;
import dev.bota.api.model.Model;
import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.StreamSupport;

/** Runs every shared case of contract/ that Java can write. */
public final class SharedCasesTest {
  private record Given(ObjectNode path, Model query, JsonNode body, RequestOptions options) {}

  private static Support.Answer answer(int status, JsonNode body) {
    return body == null ? new Support.Answer(status, "").with("Content-Type", null) : new Support.Answer(status, body.toString());
  }

  /** The input and options of a case, or null when Java has no way to write them. */
  private static Given given(JsonNode item) {
    JsonNode input = item.path("input");
    if (input.has("header")) return null;
    RequestOptions options = null;
    for (Map.Entry<String, JsonNode> entry : item.path("options").properties()) {
      if (options == null) options = RequestOptions.create();
      switch (entry.getKey()) {
        case "max_retries" -> options = options.withMaxRetries(entry.getValue().intValue());
        case "max_pages" -> options = options.withMaxPages(entry.getValue().intValue());
        case "max_items" -> options = options.withMaxItems(entry.getValue().intValue());
        default -> {
          return null;
        }
      }
    }
    Model query = new EndUsersListQuery();
    if (input.has("query")) query.json().setAll((ObjectNode) input.get("query"));
    return new Given(input.has("path") ? (ObjectNode) input.get("path") : Core.JSON.createObjectNode(), query, input.get("body"), options);
  }

  private static Result<JsonNode> call(Core core, JsonNode item, Given given) {
    return core.call(item.get("operationId").textValue(), given.path, given.query, given.body, json -> json, given.options);
  }

  public void testCalls() {
    JsonNode all = contract("cases.json");
    int ran = 0;
    int impossible = 0;
    for (JsonNode item : all.get("calls")) {
      Given given = given(item);
      if (given == null) {
        impossible++;
        continue;
      }
      ran++;
      String name = (ran + impossible - 1) + " " + item;
      JsonNode reply = item.path("reply");
      List<String> sent = new ArrayList<>();
      JsonNode[] body = {null};
      Core core = Support.core(request -> {
        sent.add(request.method() + " " + request.uri());
        byte[] bytes = Support.sent(request);
        body[0] = bytes == null ? null : Core.parsed(bytes);
        return answer(reply.get("status").intValue(), all.get("bodies").get(reply.path("body").asText()));
      });
      try {
        Result<JsonNode> result = call(core, item, given);
        check(!item.has("error"), name + " was accepted");
        same(result.status(), item.at("/result/status").intValue(), name);
        same(result.json(), all.get("bodies").get(reply.path("body").asText()), name);
        same(sent.get(0), item.at("/sent/method").textValue() + " " + item.at("/sent/url").textValue(), name);
        same(body[0], item.get("sent").get("body"), name);
      } catch (BotaApiException e) {
        JsonNode want = item.path("error");
        same(e.kind().name().toLowerCase(Locale.ROOT), want.path("kind").textValue(), name);
        same(e.status(), want.path("status").asInt(0), name);
        same(e.outcome() == null ? null : e.outcome().name().toLowerCase(Locale.ROOT), want.path("outcome").textValue(), name);
        if (e.kind() == ErrorKind.HTTP) same(e.code() + " " + e.apiMessage(), "synthetic_failure synthetic", name);
      }
      same(sent.size(), item.get("sends").intValue(), name);
    }
    check(ran >= 1500 && impossible > 0, "ran " + ran + " cases and left out " + impossible);
    System.out.println(ran + " shared calls ran; Java cannot write the other " + impossible);
  }

  public void testPages() {
    int ran = 0;
    for (JsonNode item : contract("cases.json").get("pages")) {
      Given given = given(item);
      String name = ran++ + " " + item;
      List<String> urls = new ArrayList<>();
      Core core = Support.core(request -> {
        urls.add(request.uri().toString());
        return answer(200, item.get("replies").get(urls.size() - 1));
      });
      int yielded = 0;
      String kind = null;
      try {
        for (Result<JsonNode> page : core.pages(item.get("operationId").textValue(), given.path, given.query, json -> json, given.options)) {
          same(page.json(), item.get("replies").get(yielded++), name);
        }
      } catch (BotaApiException e) {
        kind = e.kind().name().toLowerCase(Locale.ROOT);
      }
      same(yielded, item.get("yielded").intValue(), name);
      same(urls.size(), item.get("sends").intValue(), name);
      same(kind, item.path("error").textValue(), name);
      if (item.has("urls")) same(urls, StreamSupport.stream(item.get("urls").spliterator(), false).map(JsonNode::textValue).toList(), name);
    }
    check(ran >= 80, "only " + ran + " cases");
  }

  /** Only a real connection shows which methods, addresses and headers the HTTP client of Java lets through. */
  public void testAcceptedCallsOverARealConnection() throws IOException {
    JsonNode all = contract("cases.json");
    JsonNode[] current = {null};
    String[] problem = {null};
    HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
    server.createContext("/", exchange -> {
      try (exchange) {
        byte[] body = exchange.getRequestBody().readAllBytes();
        JsonNode sent = current[0].get("sent");
        String got = exchange.getRequestMethod() + " https://api.bota.dev" + exchange.getRequestURI().toString();
        String want = sent.get("method").textValue() + " " + sent.get("url").textValue();
        var headers = exchange.getRequestHeaders();
        if (!got.equals(want)) problem[0] = got;
        else if (!("Bearer " + KEY).equals(headers.getFirst("Authorization")) || !"application/json".equals(headers.getFirst("Accept"))
            || !"identity".equals(headers.getFirst("Accept-Encoding"))) problem[0] = "headers";
        else if (sent.has("body") != body.length > 0 || body.length > 0 && !(Core.parsed(body).equals(sent.get("body")) && "application/json".equals(headers.getFirst("Content-Type")))) problem[0] = "body";
        JsonNode reply = current[0].get("reply");
        JsonNode answer = all.get("bodies").get(reply.path("body").asText());
        if (answer == null) {
          exchange.sendResponseHeaders(reply.get("status").intValue(), -1);
          return;
        }
        byte[] bytes = answer.toString().getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(reply.get("status").intValue(), bytes.length);
        exchange.getResponseBody().write(bytes);
      }
    });
    server.start();
    try {
      Core core = BotaApiClient.builder().apiKey(KEY).baseUrl("http://127.0.0.1:" + server.getAddress().getPort() + "/v1").allowLoopbackHttp().core();
      int ran = 0;
      for (JsonNode item : all.get("calls")) {
        Given given = given(item);
        if (given == null || !item.has("result")) continue;
        ran++;
        current[0] = item;
        Result<JsonNode> result = call(core, item, given);
        same(problem[0], null, item);
        same(result.status(), item.at("/result/status").intValue(), item);
        same(result.json(), all.get("bodies").get(item.at("/reply/body").asText()), item);
      }
      check(ran >= 250, "only " + ran + " cases");
    } finally {
      server.stop(0);
    }
  }

  public void testWebhookCases() {
    JsonNode all = contract("webhook-cases.json");
    int ran = 0;
    for (JsonNode item : all.get("cases")) {
      ran++;
      String name = item.get("name").textValue();
      byte[] body = item.get("body").textValue().getBytes(StandardCharsets.UTF_8);
      String secret = item.get("secret").textValue();
      Map<String, List<String>> headers = new TreeMap<>();
      item.get("headers").properties().forEach(entry -> headers.put(entry.getKey(), List.of(entry.getValue().textValue())));
      long now = all.get("now").longValue();
      same(WebhookSignature.verify(body, headers, secret, now), item.get("valid").booleanValue(), name);
      check(!WebhookSignature.verify(body, headers, secret), name + ": an old request is accepted now");
      check(!WebhookSignature.verify(body, headers, "", now) && !WebhookSignature.verify(body, headers, null, now), "an empty secret is accepted");
      check(!WebhookSignature.verify(body, Map.of(), secret, now), "missing headers are accepted");
      headers.replaceAll((key, values) -> List.of(values.get(0), values.get(0)));
      check(!WebhookSignature.verify(body, headers, secret, now), name + ": two equal headers are accepted");
    }
    check(ran >= 10, "only " + ran + " cases");
  }
}
