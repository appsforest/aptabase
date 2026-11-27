using System.Net.Http.Json;
using Xunit;
using AwesomeAssertions;
using Aptabase.Features.Stats;
using Aptabase.IntegrationTests.Clients;
using Aptabase.Features.Ingestion.Buffer;

namespace Aptabase.IntegrationTests;

[Collection("Integration Tests")]
public class LanguageFilterTests
{
    private readonly IntegrationTestsFixture _fixture;
    private readonly EventBackgroundWritter _eventWritter;

    public LanguageFilterTests(IntegrationTestsFixture fixture)
    {
        _fixture = fixture;
        _eventWritter = _fixture.GetHostedService<EventBackgroundWritter>();
    }

    [Fact]
    public async Task Key_Metrics_Only_Count_Sessions_In_The_Language()
    {
        var appId = await CreateAppWithOneSessionPerLocale();

        var metrics = await Get<KeyMetrics>($"/api/_stats/metrics?buildMode=release&appId={appId}&language=fr");

        metrics.Current.Sessions.Should().Be(3);
    }

    [Fact]
    public async Task Top_Languages_Group_Locales_By_Language()
    {
        var appId = await CreateAppWithOneSessionPerLocale();

        var items = await Get<TopNItem[]>($"/api/_stats/top-languages?buildMode=release&appId={appId}");

        items.Should().BeEquivalentTo(new[]
        {
            new TopNItem { Name = "fr", Value = 3 },
            new TopNItem { Name = "en", Value = 1 },
            new TopNItem { Name = "", Value = 1 },
        });
    }

    [Fact]
    public async Task Top_Locales_Break_Down_The_Language()
    {
        var appId = await CreateAppWithOneSessionPerLocale();

        var items = await Get<TopNItem[]>($"/api/_stats/top-locales?buildMode=release&appId={appId}&language=fr");

        items.Select(x => x.Name).Should().BeEquivalentTo(new[] { "fr-fr", "fr-ca", "fr" });
    }

    private async Task<string> CreateAppWithOneSessionPerLocale()
    {
        var app = await _fixture.UserA.CreateApp(Guid.NewGuid().ToString());
        var client = new IngestionClient(_fixture.CreateClient(), app.AppKey);

        foreach (var locale in new[] { "fr-FR", "fr_CA", "fr", "en-US", null })
        {
            client.SetSessionId(IngestionClient.NewSessionId());
            client.SetLocale(locale);
            await client.TrackEvent(DateTime.UtcNow, "app_started", null);
        }
        await _eventWritter.FlushEvents();

        return app.Id;
    }

    private async Task<T> Get<T>(string url)
    {
        var response = await _fixture.UserA.Get(url);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<T>())!;
    }
}
