package dev.bota.api;

import java.time.Duration;

/** Settings of one call. Each method gives a changed copy, so one object can be used for many calls. */
public final class RequestOptions {
  final Duration timeout;
  final Integer maxRetries;
  final Integer maxPages;
  final Integer maxItems;

  private RequestOptions(Duration timeout, Integer maxRetries, Integer maxPages, Integer maxItems) {
    this.timeout = timeout;
    this.maxRetries = maxRetries;
    this.maxPages = maxPages;
    this.maxItems = maxItems;
  }

  /** Options that change nothing yet. */
  public static RequestOptions create() {
    return new RequestOptions(null, null, null, null);
  }

  /**
   * Limits the whole call: getting the key, every attempt, the waits between them, and every page. At most 120
   * seconds.
   */
  public RequestOptions withTimeout(Duration limit) {
    return new RequestOptions(limit, maxRetries, maxPages, maxItems);
  }

  /**
   * How often a read is sent again after a failure that may be temporary: 0 to 2. For a method that the table of
   * operations does not mark as retried, only 0 is allowed.
   */
  public RequestOptions withMaxRetries(int count) {
    return new RequestOptions(timeout, count, maxPages, maxItems);
  }

  /** After how many pages a method that gives pages stops with an error. It is 100 unless set. */
  public RequestOptions withMaxPages(int count) {
    return new RequestOptions(timeout, maxRetries, count, maxItems);
  }

  /** After how many items a method that gives pages stops with an error. It is 10000 unless set. */
  public RequestOptions withMaxItems(int count) {
    return new RequestOptions(timeout, maxRetries, maxPages, count);
  }
}
