using System;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Bota.Api;
using Bota.Api.Models;

// A customer's program: it uses the installed package with an answer that never leaves this computer.
using BotaApiClient client = new(new BotaApiClientOptions { ApiKey = "synthetic", HttpHandler = new Answer() });
Result<EndUserWrite> user = await client.EndUsers.CreateAsync(new EndUserCreateRequest { ExternalId = "customer-42" });
return user.Data.Id == "eu_synthetic" ? 0 : throw new InvalidOperationException("unexpected answer");

internal sealed class Answer : HttpMessageHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        string body = await request.Content!.ReadAsStringAsync(cancellationToken);
        bool expected = request.Method == HttpMethod.Post && request.RequestUri!.AbsoluteUri == "https://api.bota.dev/v1/end-users"
            && request.Headers.Authorization?.ToString() == "Bearer synthetic" && body == "{\"external_id\":\"customer-42\"}";
        return new HttpResponseMessage(expected ? HttpStatusCode.Created : (HttpStatusCode)418) { Content = new StringContent("{\"id\":\"eu_synthetic\"}", Encoding.UTF8, "application/json") };
    }
}
