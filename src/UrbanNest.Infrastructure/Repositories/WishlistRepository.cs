using Microsoft.EntityFrameworkCore;
using UrbanNest.Domain.Entities;
using UrbanNest.Domain.Interfaces;
using UrbanNest.Infrastructure.Persistence;

namespace UrbanNest.Infrastructure.Repositories;

public class WishlistRepository(AppDbContext db) : IWishlistRepository
{
    public async Task<IEnumerable<Wishlist>> GetByUserAsync(Guid userId) =>
        await db.Wishlists.Include(w => w.Property).ThenInclude(p => p.Photos)
            .Where(w => w.UserId == userId).ToListAsync();

    public async Task<Wishlist?> GetAsync(Guid userId, Guid propertyId) =>
        await db.Wishlists.FirstOrDefaultAsync(w => w.UserId == userId && w.PropertyId == propertyId);

    public async Task<Wishlist> AddAsync(Wishlist wishlist)
    {
        db.Wishlists.Add(wishlist);
        await db.SaveChangesAsync();
        return wishlist;
    }

    public async Task RemoveAsync(Guid userId, Guid propertyId)
    {
        var w = await GetAsync(userId, propertyId);
        if (w is not null) { db.Wishlists.Remove(w); await db.SaveChangesAsync(); }
    }
}
