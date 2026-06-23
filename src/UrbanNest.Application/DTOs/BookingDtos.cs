namespace UrbanNest.Application.DTOs;

public record CreateBookingDto(Guid PropertyId, DateTime CheckInDate, DateTime CheckOutDate);

public record BookingResponseDto(
    Guid Id, Guid PropertyId, string PropertyTitle,
    DateTime CheckIn, DateTime CheckOut,
    decimal TotalPrice, string Status);
