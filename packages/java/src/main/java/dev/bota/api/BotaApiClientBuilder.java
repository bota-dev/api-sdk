package dev.bota.api;

import java.net.URI;
import java.net.URISyntaxException;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Locale;
import java.util.regex.Pattern;

/** Sets up a client. Get one from {@link BotaApiClient#builder()}. */
public final class BotaApiClientBuilder {
  private static final Pattern REFUSED = Pattern.compile("%2e|%2f|%5c|[^\\x21-\\x7e]|[?#\\\\]", Pattern.CASE_INSENSITIVE);
  private static final Pattern LOOPBACK = Pattern.compile("localhost|127(\\.\\d{1,3}){3}|\\[::1]", Pattern.CASE_INSENSITIVE);

  private String apiKey;
  private CredentialProvider credentials;
  private String baseUrl = "https://api.bota.dev/v1";
  private boolean loopbackHttp;
  private HttpClient http;
  private int maxResponseBytes = 8 << 20;
  private Duration timeout = Duration.ofSeconds(30);
  private int maxRetries = Core.MAXIMUM_RETRIES;

  BotaApiClientBuilder() {}

  /** The API key that is sent with every call. Keep it on a server that you control. */
  public BotaApiClientBuilder apiKey(String key) {
    apiKey = key;
    return this;
  }

  /** Asks for the key before every attempt. Give no key with it. */
  public BotaApiClientBuilder credentialProvider(CredentialProvider provider) {
    credentials = provider;
    return this;
  }

  /** Sends the calls to another address of the API. It must use https and end in /v1. */
  public BotaApiClientBuilder baseUrl(String address) {
    baseUrl = address;
    return this;
  }

  /** Also allows an http address on this computer, for a local test server. */
  public BotaApiClientBuilder allowLoopbackHttp() {
    loopbackHttp = true;
    return this;
  }

  /**
   * Sends the calls through your HTTP client, for example to use a proxy. It must not follow redirects, which is how
   * Java makes one unless told otherwise. Without this, calls use no proxy from the system settings and keep no
   * cookies.
   */
  public BotaApiClientBuilder httpClient(HttpClient client) {
    http = client;
    return this;
  }

  /** The largest answer that is read. It is 8 MiB unless set, and at most 64 MiB. */
  public BotaApiClientBuilder maxResponseBytes(int size) {
    maxResponseBytes = size;
    return this;
  }

  /** The time limit of every call. It is 30 seconds unless set, and at most 120 seconds. */
  public BotaApiClientBuilder timeout(Duration limit) {
    timeout = limit;
    return this;
  }

  /** How often a read is sent again after a failure that may be temporary: 0 to 2, and 2 unless set. */
  public BotaApiClientBuilder maxRetries(int count) {
    maxRetries = count;
    return this;
  }

  /**
   * Makes the client.
   *
   * @throws BotaApiException when a setting is not allowed
   */
  public BotaApiClient build() {
    return new BotaApiClient(core());
  }

  Core core() {
    Core.Settings settings = new Core.Settings(timeout, maxRetries, Core.DEFAULT_PAGES, Core.DEFAULT_ITEMS);
    String root = checkedRoot(baseUrl, loopbackHttp);
    boolean noKey = apiKey == null || apiKey.isEmpty();
    if (root == null || !settings.valid() || maxResponseBytes < 1 || maxResponseBytes > Core.MAXIMUM_RESPONSE || (credentials == null) == noKey
        || http != null && http.followRedirects() != HttpClient.Redirect.NEVER) {
      throw new BotaApiException(ErrorKind.INVALID_INPUT);
    }
    if (credentials == null && !Core.validKey(apiKey)) throw new BotaApiException(ErrorKind.CREDENTIALS);
    String key = apiKey;
    HttpClient client = http != null ? http
        : HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).followRedirects(HttpClient.Redirect.NEVER).proxy(HttpClient.Builder.NO_PROXY).build();
    return new Core(root, credentials != null ? credentials : () -> key, new Core.JavaHttp(client), maxResponseBytes, settings);
  }

  /** Gives only an address that a key may be sent to: https, or http on this computer when allowed. Otherwise null. */
  static String checkedRoot(String address, boolean loopback) {
    if (address == null || REFUSED.matcher(address).find()) return null;
    URI parsed;
    try {
      parsed = new URI(address).parseServerAuthority();
    } catch (URISyntaxException e) {
      return null;
    }
    String host = parsed.getHost();
    if (host == null || host.isEmpty() || parsed.getRawUserInfo() != null) return null;
    String scheme = parsed.getScheme().toLowerCase(Locale.ROOT);
    if (!scheme.equals("https") && !(scheme.equals("http") && loopback && LOOPBACK.matcher(host).matches())) return null;
    String path = parsed.getRawPath().replaceFirst("/$", "");
    if (!path.endsWith("/v1")) return null;
    for (String part : path.split("/")) if (part.equals(".") || part.equals("..")) return null;
    return scheme + "://" + parsed.getRawAuthority() + path;
  }
}
