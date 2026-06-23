using UrbanNest.Domain.Entities;

namespace UrbanNest.Domain.Interfaces;

public interface IPropertyRepository
{
    Task<IEnumerable<Property>> SearchAsync(string? city, DateTime? checkIn, DateTime? checkOut);
    Task<Property?> GetByIdAsync(Guid id);
    Task<IEnumerable<Property>> GetByOwnerAsync(Guid ownerId);
    Task<Property> CreateAsync(Property property);
    Task<Property> UpdateAsync(Property property);
    Task DeleteAsync(Guid id);
    Task AddPhotoAsync(PropertyPhoto photo);
}
