package dev.bota.api;

import static dev.bota.api.Support.check;
import static dev.bota.api.Support.client;

import dev.bota.api.model.EndUser;
import dev.bota.api.model.EndUserCreateRequest;
import dev.bota.api.model.EndUserListResponse;
import dev.bota.api.model.EndUserWrite;
import dev.bota.api.model.EndUsersListQuery;
import dev.bota.api.model.Recording;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Compiles and runs the examples of the README, and checks that the README has the same lines. */
public final class ReadmeTest {
  private final List<String> printed = new ArrayList<>();

  private void println(Object text) {
    printed.add(String.valueOf(text));
  }

  private void create(BotaApiClient client) {
    // README: first call
    Result<EndUserWrite> user = client.endUsers().create(new EndUserCreateRequest().externalId("customer-42"));
    println(user.data().id());
    // README: end
  }

  private void pages(BotaApiClient client) {
    // README: pages
    for (Result<EndUserListResponse> page : client.endUsers().listPages(new EndUsersListQuery().limit(100))) {
      for (EndUser user : page.data().data()) {
        println(user.id());
      }
    }
    // README: end
  }

  private void errors(BotaApiClient client) {
    // README: errors
    try {
      client.recordings().get("rec_unknown");
    } catch (BotaApiException e) {
      if (e.status() != 404) throw e;
      println("no such recording: " + e.code());
    }
    // README: end
  }

  private int webhook(byte[] body, Map<String, List<String>> headers, String secret) {
    // README: webhook
    if (!WebhookSignature.verify(body, headers, secret)) {
      return 401;
    }
    // Store the event, then answer. The same event can arrive more than once.
    // README: end
    return 200;
  }

  public void testExamples() throws IOException {
    create(client(request -> new Support.Answer(201, "{\"id\":\"eu_1\"}")));
    pages(client(request -> new Support.Answer(200, "{\"data\":[{\"id\":\"eu_2\"}],\"has_more\":false}")));
    errors(client(request -> new Support.Answer(404, "{\"error\":{\"code\":\"resource_not_found\"}}")));
    Support.same(printed, List.of("eu_1", "eu_2", "no such recording: resource_not_found"), "the examples");
    check(webhook(new byte[0], Map.of(), "whsec_x") == 401 && Recording.STATUS_COMPLETED.equals("completed"), "webhook");

    String source = Files.readString(Path.of("src/test/java/dev/bota/api/ReadmeTest.java"));
    String readme = Files.readString(Path.of("README.md")).replace("System.out.println(", "println(");
    String[] parts = source.split(" {4}// README: ");
    int found = 0;
    for (int index = 1; index < parts.length - 1; index += 2) {
      String example = parts[index].substring(parts[index].indexOf('\n') + 1).replaceAll("(?m)^ {4}", "");
      check(readme.contains(example), "the README does not have:\n" + example);
      found++;
    }
    Support.same(found, 4, "examples");
  }
}
