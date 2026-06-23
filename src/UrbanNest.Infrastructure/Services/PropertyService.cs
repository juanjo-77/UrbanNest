using UrbanNest.Application.DTOs;
using UrbanNest.Application.Interfaces;
using UrbanNest.Domain.Entities;
using UrbanNest.Domain.Interfaces;

namespace UrbanNest.Infrastructure.Services;

public class PropertyService(IPropertyRepository properties, IWishlistRepository wishlists) : IPropertyService
{
    public async Task<IEnumerable<PropertyResponseDto>> SearchAsync(PropertySearchDto dto, Guid? userId)
    {
        var list = await properties.SearchAsync(dto.City, dto.CheckIn, dto.CheckOut);
        var wishlistIds = userId.HasValue
            ? (await wishlists.GetByUserAsync(userId.Value)).Select(w => w.PropertyId).ToHashSet()
            : new HashSet<Guid>();
        return list.Select(p => MapToDto(p, wishlistIds.Contains(p.Id)));
    }

    public async Task<IEnumerable<PropertyResponseDto>> GetByOwnerAsync(Guid ownerId)
    {
        var list = await properties.GetByOwnerAsync(ownerId);
        return list.Select(p => MapToDto(p, false));
    }

    public async Task<PropertyResponseDto?> GetByIdAsync(Guid id, Guid? userId)
    {
        var p = await properties.GetByIdAsync(id);
        if (p is null) return null;
        bool wishlisted = userId.HasValue && await wishlists.GetAsync(userId.Value, id) is not null;
        return MapToDto(p, wishlisted);
    }

    public async Task<PropertyResponseDto> CreateAsync(CreatePropertyDto dto, Guid ownerId)
    {
        var p = new Property
        {
            OwnerId = ownerId, Title = dto.Title, Description = dto.Description,
            City = dto.City, Address = dto.Address,
            PricePerNight = dto.PricePerNight, MaxGuests = dto.MaxGuests
        };
        return MapToDto(await properties.CreateAsync(p), false);
    }

    public async Task<PropertyResponseDto> UpdateAsync(Guid id, CreatePropertyDto dto, Guid ownerId)
    {
        var p = await properties.GetByIdAsync(id)
            ?? throw new InvalidOperationException("Inmueble no encontrado.");
        if (p.OwnerId != ownerId) throw new UnauthorizedAccessException();
        p.Title = dto.Title; p.Description = dto.Description;
        p.City = dto.City; p.Address = dto.Address;
        p.PricePerNight = dto.PricePerNight; p.MaxGuests = dto.MaxGuests;
        return MapToDto(await properties.UpdateAsync(p), false);
    }

    public async Task DeleteAsync(Guid id, Guid ownerId)
    {
        var p = await properties.GetByIdAsync(id)
            ?? throw new InvalidOperationException("Inmueble no encontrado.");
        if (p.OwnerId != ownerId) throw new UnauthorizedAccessException();
        await properties.DeleteAsync(id);
    }

    public async Task AddPhotoAsync(Guid propertyId, string url, bool isMain, Guid ownerId)
    {
        var p = await properties.GetByIdAsync(propertyId)
            ?? throw new InvalidOperationException("Inmueble no encontrado.");
        if (p.OwnerId != ownerId) throw new UnauthorizedAccessException();
        await properties.AddPhotoAsync(new PropertyPhoto { PropertyId = propertyId, Url = url, IsMain = isMain });
    }

    private static PropertyResponseDto MapToDto(Property p, bool wishlisted) =>
        new(p.Id, p.Title, p.Description, p.City, p.Address, p.PricePerNight, p.MaxGuests,
            p.Photos.FirstOrDefault(ph => ph.IsMain)?.Url ?? p.Photos.FirstOrDefault()?.Url,
            wishlisted);
}
