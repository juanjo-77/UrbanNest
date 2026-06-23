using UrbanNest.Application.DTOs;

namespace UrbanNest.Application.Interfaces;

public interface IKycService
{
    Task<KycResultDto> ProcessAsync(string base64Image, Guid userId);
}
