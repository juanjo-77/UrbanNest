using UrbanNest.Domain.Entities;

namespace UrbanNest.Domain.Interfaces;

public interface IBookingRepository
{
    Task<bool> HasOverlapAsync(Guid propertyId, DateTime checkIn, DateTime checkOut, Guid? excludeId = null);
    Task<Booking> CreateAsync(Booking booking);
    Task<IEnumerable<Booking>> GetByGuestAsync(Guid guestId);
    Task<IEnumerable<Booking>> GetByOwnerAsync(Guid ownerId);
    Task<Booking?> GetByIdAsync(Guid id);
    Task<IEnumerable<Booking>> GetAllForReportAsync(Guid? propertyId);
}
