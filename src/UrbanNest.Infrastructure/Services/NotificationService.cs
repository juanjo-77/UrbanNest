using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using UrbanNest.Application.Interfaces;

namespace UrbanNest.Infrastructure.Services;

public class NotificationService(HttpClient http, IConfiguration config) : INotificationService
{
    private string BaseUrl => config["Notifications:BaseUrl"]!;

    public async Task SendBookingConfirmedAsync(string email, string guestName, string propertyTitle,
        DateTime checkIn, DateTime checkOut, decimal totalPrice)
    {
        var payload = new
        {
            to = email,
            type = "booking_confirmed",
            data = new { guestName, propertyTitle, checkIn, checkOut, totalPrice }
        };
        await PostAsync("/notify", payload);
    }

    public async Task SendKycResultAsync(string email, string name, bool approved)
    {
        var payload = new { to = email, type = "kyc_result", data = new { name, approved } };
        await PostAsync("/notify", payload);
    }

    private async Task PostAsync(string path, object payload)
    {
        try
        {
            await http.PostAsync($"{BaseUrl}{path}",
                new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json"));
        }
        catch { }
    }
}
