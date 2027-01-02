# Pinned API description

`customer-openapi.json` is the API description that the clients are generated from. It is the customer part of
the public Bota API description: the operations marked for customers and the data types they use. Preview and
device-only operations are not in it.

The list `notAvailableYet` in `refresh.mjs` names the few customer operations that are described but not
available yet. A refresh leaves them out, with the data types only they use and the sentences that point to
them, and refuses any other difference from the public description. Take an entry out of the list only when the
operation is available in production; the next refresh then adds it to every client.

`pin.json` records where it came from (the docs repository commit and the SHA-256 of the full description
there) and the SHA-256 of `customer-openapi.json`. `npm run check` fails when the file and the pin disagree,
when an operation has another audience or no `x-bota-sdk` name, or when a data type is missing or unused.

## Generated from the description

`node contract/operations.mjs` writes four files from the pinned description, and `npm run check` fails when
one of them is out of date. Do not edit them by hand.

- `operations.json`: the one table that every client generator reads. It lists each operation that gets a
  method (its name, method, path, parameters, body, success answers, retry rule and paging mark) and each
  operation that is left out, with the reason.
- [`OPERATIONS.md`](OPERATIONS.md): the same table for people, with the method name in each client.
- `cases.json`: the test cases that every client runs. A case gives one call and what must happen: the exact
  request that is sent, a refusal before anything is sent, the answer that is accepted, or the error. The
  paging cases give every page request and where paging stops. `cases.mjs` derives them from the table, so
  a new operation gets its cases without more work. Each client keeps its own tests for what a shared file
  cannot say, such as cancellation and types.
- `samples.json`: for every operation, request bodies and answers that hold each described field, each
  alternative and only the required fields. A client in a language that declares its types, such as Go, Java and C#, must
  send and return them without losing a field. `samples.mjs` derives them from the description.

`types.mjs` turns the description into simple types and methods for the generators of those languages. It stops
when two types would get the same name.

## Webhook signature cases

`webhook-cases.json` is not generated from the description. It holds the shared cases for checking a webhook
signature: the time, the body, the headers, the secret and whether the request is valid. All secrets are
made up. Change it by hand, together with every client.

## Refresh

A refresh is its own pull request. It never pins anything that the docs repository does not have yet.

1. Take `api-reference/openapi.json` from a merged commit of the docs repository.
2. Write the customer part with the backend generator, from the backend commit that the docs commit names:
   `npm run generate:openapi -- --customer-only OUTPUT`.
3. Pin it. The command refuses an output that is not an exact copy of the customer part of the docs file:

   ```sh
   node contract/refresh.mjs CUSTOMER_ONLY_OUTPUT DOCS_OPENAPI DOCS_COMMIT
   ```

4. Run `node contract/operations.mjs`, regenerate every client, add the customer-visible changes to
   `CHANGELOG.md`, and run all checks.

Do not edit `customer-openapi.json` by hand. Report a problem in the description to the backend instead.
