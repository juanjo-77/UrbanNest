using UrbanNest.Application.DTOs;

namespace UrbanNest.Application.Interfaces;

public interface IBookingService
{
    Task<BookingResponseDto> CreateAsync(CreateBookingDto dto, Guid guestId);
    Task<IEnumerable<BookingResponseDto>> GetMyBookingsAsync(Guid guestId);
    Task<IEnumerable<BookingResponseDto>> GetOwnerBookingsAsync(Guid ownerId);
    Task<byte[]> ExportExcelAsync(Guid ownerId, Guid? propertyId);
}
