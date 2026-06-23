using UrbanNest.Application.DTOs;

namespace UrbanNest.Application.Interfaces;

public interface IPropertyService
{
    Task<IEnumerable<PropertyResponseDto>> SearchAsync(PropertySearchDto dto, Guid? userId);
    Task<IEnumerable<PropertyResponseDto>> GetByOwnerAsync(Guid ownerId);
    Task<PropertyResponseDto?> GetByIdAsync(Guid id, Guid? userId);
    Task<PropertyResponseDto> CreateAsync(CreatePropertyDto dto, Guid ownerId);
    Task<PropertyResponseDto> UpdateAsync(Guid id, CreatePropertyDto dto, Guid ownerId);
    Task DeleteAsync(Guid id, Guid ownerId);
    Task AddPhotoAsync(Guid propertyId, string url, bool isMain, Guid ownerId);
}
