export const toNumber = (queryInput, fallback = 0) => {
  const parsed = parseInt(queryInput, 10)
  return isNaN(parsed) ? fallback : parsed
}

// Ports read from the environment, validated rather than coerced. Both call sites were wrong, in
// different ways, and neither said anything when it went wrong.
//
// POSTGRES_PORT used `parseInt(x, 10) || 5432`. parseInt stops at the first character it cannot use
// and returns what it has, so it does not reject a malformed value, it TRUNCATES one. The truncation
// happens here in the application, before pg is involved at all. Measured:
//
//   POSTGRES_PORT=5432.7   -> 5432     silently
//   POSTGRES_PORT=5432abc  -> 5432     silently
//   POSTGRES_PORT=0x1538   -> 5432     parses "0", stops at "x", 0 is falsy, falls back
//   POSTGRES_PORT=abc      -> 5432     NaN is falsy, falls back
//   POSTGRES_PORT=0        -> 5432     0 is falsy, falls back
//   POSTGRES_PORT=99999    -> 99999    truthy, passed to pg, which fails at the FIRST QUERY
//   POSTGRES_PORT=-1       -> -1       truthy, same
//
// The first three are the ones worth fixing: a deployment aimed at the wrong port quietly connected
// to the default instead, and there is no log line anywhere that would tell you. The last two do
// eventually surface, but as a request-time error rather than a startup failure, because pg's Pool
// constructor does not validate and the RangeError arrives when a connection is first attempted.
//
// PORT was passed to app.listen() as a raw string, and listen() takes a string as a UNIX SOCKET
// PATH. Measured on node 24: PORT=abc starts a server listening on a unix socket named "abc",
// logs success, and is unreachable over the network. PORT=99999 and PORT=3000.7 throw RangeError.
//
// `port < 1` with Number.isInteger in front, not `port <= 0`: 0.5 satisfies `> 0` while being
// unusable. Probed at both ends and just inside each: 0.999 rejected, 1 accepted, 65535 accepted,
// 65536 rejected.
//
// Number, not parseInt, and it accepts more numeric FORMS as a result: '0x1538' is 5432, '1e3' is
// 1000, '0b1010' is 10, and surrounding whitespace is trimmed. That is a widening rather than a
// hole, since each of those is an unambiguous integer literal and the range check still applies.
// '5_432' is NaN (numeric separators are a source-code feature, not a string one) and so is
// rejected, as is Infinity, and '1e400' overflows to Infinity and is rejected too.
export const readPort = (name, value, fallback) => {
  // Only UNSET is silent. Set-but-empty is a configuration mistake, not an absent setting:
  // something put the variable there and produced nothing.
  if (value === undefined) return fallback

  const port = Number(value)

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new RangeError(
      `${name} must be an integer between 1 and 65535, received ${JSON.stringify(value)}`
    )
  }

  return port
}
