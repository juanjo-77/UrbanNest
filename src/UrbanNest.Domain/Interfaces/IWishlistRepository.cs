using UrbanNest.Domain.Entities;

namespace UrbanNest.Domain.Interfaces;

public interface IWishlistRepository
{
    Task<IEnumerable<Wishlist>> GetByUserAsync(Guid userId);
    Task<Wishlist?> GetAsync(Guid userId, Guid propertyId);
    Task<Wishlist> AddAsync(Wishlist wishlist);
    Task RemoveAsync(Guid userId, Guid propertyId);
}
