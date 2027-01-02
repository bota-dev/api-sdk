package dev.bota.api;

/** Gives the API key before every attempt, for a key that changes while the program runs. */
@FunctionalInterface
public interface CredentialProvider {
  /**
   * The key to use now. The time limit of the call keeps running, but it cannot stop this method, so give a slow
   * lookup its own limit. An exception ends the call with the kind CREDENTIALS.
   */
  String apiKey() throws Exception;
}
