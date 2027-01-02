package dev.bota.api;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** Checks the signature of a webhook request. */
public final class WebhookSignature {
  private static final long TOLERANCE = 300;

  private WebhookSignature() {}

  /**
   * Tells whether a webhook request was signed by Bota with this secret in the last five minutes. Answer 401 when the
   * result is false.
   *
   * @param body the body exactly as received, before JSON parsing
   * @param headers every header of the request with its values, in any case
   * @param secret the signing secret of the webhook endpoint with its whsec_ prefix; an empty one is never valid
   */
  public static boolean verify(byte[] body, Map<String, List<String>> headers, String secret) {
    return verify(body, headers, secret, System.currentTimeMillis() / 1000);
  }

  static boolean verify(byte[] body, Map<String, List<String>> headers, String secret, long now) {
    if (body == null || headers == null || secret == null || secret.isEmpty()) return false;
    String timestamp = single(headers, "X-Bota-Timestamp");
    if (!timestamp.matches("[0-9]{1,12}") || Math.abs(now - Long.parseLong(timestamp)) > TOLERANCE) return false;
    byte[] expected;
    try {
      Mac code = Mac.getInstance("HmacSHA256");
      code.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      code.update((timestamp + ".").getBytes(StandardCharsets.UTF_8));
      expected = code.doFinal(body);
    } catch (GeneralSecurityException e) {
      throw new IllegalStateException("HmacSHA256 is not available", e);
    }
    // The second header is present for the 24 hours in which the secret is being changed.
    for (String name : List.of("X-Bota-Signature", "X-Bota-Signature-Next")) {
      String given = single(headers, name);
      if (given.matches("v1=[0-9a-fA-F]{64}") && MessageDigest.isEqual(HexFormat.of().parseHex(given.substring(3)), expected)) return true;
    }
    return false;
  }

  /** The value of a header that is present exactly once, or an empty text. */
  private static String single(Map<String, List<String>> headers, String name) {
    List<String> found = headers.entrySet().stream().filter(entry -> name.equalsIgnoreCase(entry.getKey()) && entry.getValue() != null)
        .flatMap(entry -> entry.getValue().stream()).toList();
    return found.size() == 1 && found.get(0) != null ? found.get(0) : "";
  }
}
