using System.Text.Json;
using Aptabase.Features;
using Aptabase.Features.GeoIP;
using AwesomeAssertions;
using Xunit;

namespace Aptabase.UnitTests.Features.GeoIP;

public class GeoIPClientTests
{
    private static readonly string EtcDirectoryPath = Path.Combine(AppContext.BaseDirectory, "etc");

    private class TestGeoIPClient(EnvSettings env) : GeoIPClient(env)
    {
        public override GeoLocation GetClientLocation(HttpContext httpContext) => GeoLocation.Empty;
    }

    private static GeoIPClient CreateClient()
    {
        var env = (EnvSettings)Activator.CreateInstance(typeof(EnvSettings), nonPublic: true)!;
        typeof(EnvSettings).GetProperty(nameof(EnvSettings.EtcDirectoryPath))!.SetValue(env, EtcDirectoryPath);
        return new TestGeoIPClient(env);
    }

    [Fact]
    public void Returns_the_coordinates_of_a_known_region()
    {
        CreateClient().GetLatLng("BE", "Flanders").Should().Be((51.0950244, 4.4477809));
    }

    [Theory]
    [InlineData("BE", "Antwerp Province", 51.2, 4.4)]
    [InlineData("IS", "Reykjavikurborg", 64.1, -21.9)]
    [InlineData("IT", "Milan", 45.5, 9.2)]
    [InlineData("FR", "Paris", 48.9, 2.4)]
    public void Places_most_specific_subdivisions_near_their_main_city(string countryCode, string regionName, double latitude, double longitude)
    {
        var coordinates = CreateClient().GetLatLng(countryCode, regionName);

        coordinates.Should().NotBeNull();
        coordinates!.Value.Latitude.Should().BeApproximately(latitude, 0.3);
        coordinates.Value.Longitude.Should().BeApproximately(longitude, 0.3);
    }

    [Fact]
    public void Falls_back_to_the_country_for_an_unknown_region()
    {
        CreateClient().GetLatLng("BE", "Somewhere new").Should().Be((50.503887, 4.469936));
    }

    [Theory]
    [InlineData("", "")]
    [InlineData("ZZ", "Somewhere")]
    public void Returns_null_for_an_unknown_country(string countryCode, string regionName)
    {
        CreateClient().GetLatLng(countryCode, regionName).Should().BeNull();
    }

    [Fact]
    public void Every_country_has_a_fallback_location()
    {
        var text = File.ReadAllText(Path.Combine(EtcDirectoryPath, "geoip/coordinates.json"));
        var coordinates = JsonSerializer.Deserialize<Dictionary<string, Dictionary<string, Coordinates>>>(text)!;

        coordinates.Where(c => !c.Value.ContainsKey("")).Select(c => c.Key).Should().BeEmpty();
    }
}
