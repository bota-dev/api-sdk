import com.sun.net.httpserver.HttpServer;
import dev.bota.api.BotaApiClient;
import dev.bota.api.model.EndUserCreateRequest;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

/** A customer's program: it uses the installed library against a server on this computer. */
public class PackageConsumer {
  public static void main(String[] args) throws Exception {
    String key = "synthetic";
    HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
    server.createContext("/", exchange -> {
      try (exchange) {
        String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        boolean expected = exchange.getRequestMethod().equals("POST") && exchange.getRequestURI().getPath().equals("/v1/end-users")
            && ("Bearer " + key).equals(exchange.getRequestHeaders().getFirst("Authorization")) && body.equals("{\"external_id\":\"customer-42\"}");
        byte[] answer = "{\"id\":\"eu_synthetic\"}".getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(expected ? 201 : 418, answer.length);
        exchange.getResponseBody().write(answer);
      }
    });
    server.start();
    try {
      BotaApiClient client = BotaApiClient.builder().apiKey(key).baseUrl("http://127.0.0.1:" + server.getAddress().getPort() + "/v1").allowLoopbackHttp().build();
      String id = client.endUsers().create(new EndUserCreateRequest().externalId("customer-42")).data().id();
      if (!id.equals("eu_synthetic")) throw new IllegalStateException("unexpected answer");
    } finally {
      server.stop(0);
    }
  }
}
