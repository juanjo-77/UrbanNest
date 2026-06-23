namespace UrbanNest.Application.DTOs;

public record PropertySearchDto(string? City, DateTime? CheckIn, DateTime? CheckOut);

public record CreatePropertyDto(
    string Title, string Description, string City,
    string Address, decimal PricePerNight, int MaxGuests);

public record PropertyResponseDto(
    Guid Id, string Title, string Description, string City,
    string Address, decimal PricePerNight, int MaxGuests,
    string? MainPhotoUrl, bool IsWishlisted = false);
