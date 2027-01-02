using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

namespace Bota.Api;

/// <summary>Checks the signature of a webhook request.</summary>
public static partial class WebhookSignature
{
    private const long Tolerance = 300;

    /// <summary>
    /// Tells whether a webhook request was signed by Bota with this secret in the last five minutes. Answer 401 when the result
    /// is false.
    /// </summary>
    /// <param name="body">The body exactly as received, before JSON parsing.</param>
    /// <param name="header">Gives every value of a header, such as <c>name =&gt; request.Headers[name]</c> in ASP.NET Core.</param>
    /// <param name="secret">The signing secret of the webhook endpoint with its whsec_ prefix. An empty one is never valid.</param>
    public static bool Verify(ReadOnlySpan<byte> body, Func<string, IEnumerable<string?>?> header, string secret) =>
        Verify(body, header, secret, DateTimeOffset.UtcNow.ToUnixTimeSeconds());

    internal static bool Verify(ReadOnlySpan<byte> body, Func<string, IEnumerable<string?>?> header, string? secret, long now)
    {
        ArgumentNullException.ThrowIfNull(header);
        string timestamp = Single(header, "X-Bota-Timestamp");
        if (string.IsNullOrEmpty(secret) || !Time().IsMatch(timestamp) || Math.Abs(now - long.Parse(timestamp, CultureInfo.InvariantCulture)) > Tolerance) return false;
        using IncrementalHash code = IncrementalHash.CreateHMAC(HashAlgorithmName.SHA256, Encoding.UTF8.GetBytes(secret));
        code.AppendData(Encoding.UTF8.GetBytes(timestamp + "."));
        code.AppendData(body);
        byte[] expected = code.GetHashAndReset();
        // The second header is present for the 24 hours in which the secret is being changed.
        foreach (string name in (string[])["X-Bota-Signature", "X-Bota-Signature-Next"])
        {
            string given = Single(header, name);
            if (Signature().IsMatch(given) && CryptographicOperations.FixedTimeEquals(Convert.FromHexString(given.AsSpan(3)), expected)) return true;
        }
        return false;
    }

    /// <summary>The value of a header that is present exactly once, or an empty text.</summary>
    private static string Single(Func<string, IEnumerable<string?>?> header, string name)
    {
        string?[] values = header(name)?.ToArray() ?? [];
        return values.Length == 1 ? values[0] ?? "" : "";
    }

    [GeneratedRegex(@"^[0-9]{1,12}\z")]
    private static partial Regex Time();

    [GeneratedRegex(@"^v1=[0-9a-fA-F]{64}\z")]
    private static partial Regex Signature();
}
