package dev.bota.api;

/** Whether a failed write may have taken effect. */
public enum Outcome {
  /** The write was not sent. */
  NOT_SUBMITTED,
  /** The write was sent, so it may have taken effect. Look at the current state before you send it again. */
  UNKNOWN
}
