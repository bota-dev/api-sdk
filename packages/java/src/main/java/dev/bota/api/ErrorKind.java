package dev.bota.api;

/** What went wrong in a failed call. */
public enum ErrorKind {
  /** A value or option is not allowed. Nothing was sent. */
  INVALID_INPUT("the input is not valid"),
  /** There is no usable API key, or the credential provider failed. */
  CREDENTIALS("a valid API key is required"),
  /** The thread was interrupted. */
  ABORTED("the call was cancelled"),
  /** The time limit of the call passed. */
  DEADLINE("the time limit of the call passed"),
  /** The connection failed. */
  TRANSPORT("the connection to the API failed"),
  /** The answer was a redirect, which is never followed. */
  REDIRECT("the API answered with a redirect"),
  /** The answer is not one that the API describes. */
  INVALID_RESPONSE("the API answer is not valid"),
  /** The answer is larger than the client may read. */
  RESPONSE_TOO_LARGE("the API answer is too large"),
  /** The API answered with an error. See the status, code and message of the API. */
  HTTP("the API answered with an error"),
  /** Paging stopped at a limit, or the next cursor is missing or repeated. */
  PAGINATION("paging stopped at a limit or at an unusable cursor");

  final String description;

  ErrorKind(String description) {
    this.description = description;
  }
}
