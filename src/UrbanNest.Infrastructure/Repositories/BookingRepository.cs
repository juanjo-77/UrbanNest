using Microsoft.EntityFrameworkCore;
using UrbanNest.Domain.Entities;
using UrbanNest.Domain.Interfaces;
using UrbanNest.Infrastructure.Persistence;

namespace UrbanNest.Infrastructure.Repositories;

public class BookingRepository(AppDbContext db) : IBookingRepository
{
    public async Task<bool> HasOverlapAsync(Guid propertyId, DateTime checkIn, DateTime checkOut, Guid? excludeId = null)
    {
        return await db.Bookings.AnyAsync(b =>
            b.PropertyId == propertyId &&
            b.Status != "Cancelled" &&
            (excludeId == null || b.Id != excludeId) &&
            b.CheckIn < checkOut &&
            b.CheckOut > checkIn);
    }

    public async Task<Booking> CreateAsync(Booking booking)
    {
        db.Bookings.Add(booking);
        await db.SaveChangesAsync();
        return booking;
    }

    public async Task<IEnumerable<Booking>> GetByGuestAsync(Guid guestId) =>
        await db.Bookings.Include(b => b.Property).ThenInclude(p => p.Photos)
            .Where(b => b.GuestId == guestId).OrderByDescending(b => b.CreatedAt).ToListAsync();

    public async Task<IEnumerable<Booking>> GetByOwnerAsync(Guid ownerId) =>
        await db.Bookings.Include(b => b.Property).Include(b => b.Guest)
            .Where(b => b.Property.OwnerId == ownerId).OrderByDescending(b => b.CreatedAt).ToListAsync();

    public async Task<Booking?> GetByIdAsync(Guid id) =>
        await db.Bookings.Include(b => b.Property).Include(b => b.Guest)
            .FirstOrDefaultAsync(b => b.Id == id);

    public async Task<IEnumerable<Booking>> GetAllForReportAsync(Guid? propertyId) =>
        await db.Bookings
            .Include(b => b.Property)
            .Include(b => b.Guest)
            .Where(b => b.Status == "Confirmed" && (propertyId == null || b.PropertyId == propertyId))
            .OrderByDescending(b => b.CheckIn)
            .ToListAsync();
}
