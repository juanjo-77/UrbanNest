namespace UrbanNest.Application.Interfaces;

public interface INotificationService
{
    Task SendBookingConfirmedAsync(string email, string guestName, string propertyTitle,
        DateTime checkIn, DateTime checkOut, decimal totalPrice);
    Task SendKycResultAsync(string email, string name, bool approved);
}
