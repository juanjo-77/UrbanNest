using Microsoft.EntityFrameworkCore;
using UrbanNest.Domain.Entities;
using UrbanNest.Domain.Interfaces;
using UrbanNest.Infrastructure.Persistence;

namespace UrbanNest.Infrastructure.Repositories;

public class PropertyRepository(AppDbContext db) : IPropertyRepository
{
    public async Task<IEnumerable<Property>> SearchAsync(string? city, DateTime? checkIn, DateTime? checkOut)
    {
        var query = db.Properties
            .Include(p => p.Photos)
            .Where(p => p.IsActive);

        if (!string.IsNullOrWhiteSpace(city))
            query = query.Where(p => p.City.ToLower().Contains(city.ToLower()));

        if (checkIn.HasValue && checkOut.HasValue)
        {
            var bookedIds = db.Bookings
                .Where(b => b.Status != "Cancelled"
                    && b.CheckIn < checkOut.Value
                    && b.CheckOut > checkIn.Value)
                .Select(b => b.PropertyId);

            query = query.Where(p => !bookedIds.Contains(p.Id));
        }

        return await query.ToListAsync();
    }

    public async Task<Property?> GetByIdAsync(Guid id) =>
        await db.Properties.Include(p => p.Photos).Include(p => p.Owner)
            .FirstOrDefaultAsync(p => p.Id == id);

    public async Task<IEnumerable<Property>> GetByOwnerAsync(Guid ownerId) =>
        await db.Properties.Include(p => p.Photos)
            .Where(p => p.OwnerId == ownerId).ToListAsync();

    public async Task<Property> CreateAsync(Property property)
    {
        db.Properties.Add(property);
        await db.SaveChangesAsync();
        return property;
    }

    public async Task<Property> UpdateAsync(Property property)
    {
        db.Properties.Update(property);
        await db.SaveChangesAsync();
        return property;
    }

    public async Task DeleteAsync(Guid id)
    {
        var p = await db.Properties.FindAsync(id);
        if (p is not null) { p.IsActive = false; await db.SaveChangesAsync(); }
    }

    public async Task AddPhotoAsync(PropertyPhoto photo)
    {
        db.PropertyPhotos.Add(photo);
        await db.SaveChangesAsync();
    }
}
