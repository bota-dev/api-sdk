# Pinned API description

`customer-openapi.json` is the API description that the clients are generated from. It is the customer part of
the public Bota API description: the operations marked for customers and the data types they use. Preview and
device-only operations are not in it.

The list `notAvailableYet` in `refresh.mjs` names the few customer operations that are described but not
available yet. A refresh leaves them out, with the data types only they use and the sentences that point to
them, and refuses any other difference from the public description. Take an entry out of the list only when the
operation is available in production; the next refresh then adds it to both clients.

`pin.json` records where it came from (the docs repository commit and the SHA-256 of the full description
there) and the SHA-256 of `customer-openapi.json`. `npm run check` fails when the file and the pin disagree,
when an operation has another audience or no `x-bota-sdk` name, or when a data type is missing or unused.

## Refresh

A refresh is its own pull request. It never pins anything that the docs repository does not have yet.

1. Take `api-reference/openapi.json` from a merged commit of the docs repository.
2. Write the customer part with the backend generator, from the backend commit that the docs commit names:
   `npm run generate:openapi -- --customer-only OUTPUT`.
3. Pin it. The command refuses an output that is not an exact copy of the customer part of the docs file:

   ```sh
   node contract/refresh.mjs CUSTOMER_ONLY_OUTPUT DOCS_OPENAPI DOCS_COMMIT
   ```

4. Regenerate both clients, add the customer-visible changes to `CHANGELOG.md`, and run all checks.

Do not edit `customer-openapi.json` by hand. Report a problem in the description to the backend instead.
