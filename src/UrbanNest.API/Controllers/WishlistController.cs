using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanNest.Domain.Entities;
using UrbanNest.Domain.Interfaces;

namespace UrbanNest.API.Controllers;

[ApiController]
[Route("api/wishlist")]
[Authorize]
public class WishlistController(IWishlistRepository wishlist, IPropertyRepository properties) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var items = await wishlist.GetByUserAsync(UserId);
        var result = items.Select(w => new {
            id = w.Id,
            property = w.Property == null ? null : new {
                id = w.Property.Id,
                title = w.Property.Title,
                city = w.Property.City,
                address = w.Property.Address,
                pricePerNight = w.Property.PricePerNight,
                maxGuests = w.Property.MaxGuests,
                mainPhotoUrl = w.Property.Photos.FirstOrDefault(p => p.IsMain)?.Url
                    ?? w.Property.Photos.FirstOrDefault()?.Url,
                isWishlisted = true
            }
        });
        return Ok(result);
    }

    [HttpPost("{propertyId}")]
    public async Task<IActionResult> Add(Guid propertyId)
    {
        var existing = await wishlist.GetAsync(UserId, propertyId);
        if (existing is not null) return Ok(new { ok = true });
        await wishlist.AddAsync(new Wishlist { UserId = UserId, PropertyId = propertyId });
        return Ok(new { ok = true });
    }

    [HttpDelete("{propertyId}")]
    public async Task<IActionResult> Remove(Guid propertyId)
    {
        await wishlist.RemoveAsync(UserId, propertyId);
        return NoContent();
    }
}
