using System.Net.Http.Json;
using Xunit;
using AwesomeAssertions;
using Aptabase.Features.Stats;
using Aptabase.IntegrationTests.Clients;
using Aptabase.Features.Ingestion.Buffer;

namespace Aptabase.IntegrationTests;

[Collection("Integration Tests")]
public class KeyMetricsTests
{
    private readonly IntegrationTestsFixture _fixture;
    private readonly EventBackgroundWritter _eventWritter;

    public KeyMetricsTests(IntegrationTestsFixture fixture)
    {
        _fixture = fixture;
        _eventWritter = _fixture.GetHostedService<EventBackgroundWritter>();
    }

    [Fact]
    public async Task Duration_Spans_The_Whole_Session_Across_Event_Names()
    {
        var app = await _fixture.UserA.CreateApp(Guid.NewGuid().ToString());
        var client = new IngestionClient(_fixture.CreateClient(), app.AppKey);
        var startedAt = DateTime.UtcNow.AddMinutes(-10);

        await client.TrackEvents(new (DateTime, string, object?)[]
        {
            (startedAt, "first_app_launched", null),
            (startedAt.AddMinutes(2), "screen_viewed", null),
            (startedAt.AddMinutes(5), "button_clicked", null),
        });
        await _eventWritter.FlushEvents();

        var response = await _fixture.UserA.GetKeyMetrics(app.Id, "24h");
        var metrics = await response.Content.ReadFromJsonAsync<KeyMetrics>();

        metrics!.Current.Sessions.Should().Be(1);
        metrics.Current.Events.Should().Be(3);
        metrics.Current.DurationSeconds.Should().Be(300);
        metrics.Current.TotalUsers.Should().Be(1);
    }
}
