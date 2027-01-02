using System;
using System.Diagnostics;
using System.Linq;
using System.Reflection;
using System.Threading.Tasks;

namespace Bota.Api.Tests;

/// <summary>Runs every public Test method of this program, or those whose name holds the first argument.</summary>
internal static class Program
{
    private static async Task<int> Main(string[] arguments)
    {
        int ran = 0;
        int failed = 0;
        foreach (MethodInfo test in typeof(Program).Assembly.GetTypes().OrderBy(type => type.Name, StringComparer.Ordinal).SelectMany(type => type.GetMethods(BindingFlags.Public | BindingFlags.Static | BindingFlags.DeclaredOnly)))
        {
            string name = test.DeclaringType!.Name + "." + test.Name;
            if (!test.Name.StartsWith("Test", StringComparison.Ordinal) || arguments.Length > 0 && !name.Contains(arguments[0], StringComparison.Ordinal)) continue;
            ran++;
            long start = Stopwatch.GetTimestamp();
            try
            {
                if (test.Invoke(null, BindingFlags.DoNotWrapExceptions, null, null, null) is Task running) await running;
                Console.WriteLine($"ok     {name} ({Stopwatch.GetElapsedTime(start).TotalSeconds:0.0} s)");
            }
#pragma warning disable CA1031 // A test can fail with any exception.
            catch (Exception e)
#pragma warning restore CA1031
            {
                failed++;
                Console.WriteLine($"FAILED {name}\n{e}");
            }
        }
        Console.WriteLine($"{ran} tests, {failed} failed");
        return failed == 0 && ran > 0 ? 0 : 1;
    }
}
