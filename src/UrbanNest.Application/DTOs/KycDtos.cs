namespace UrbanNest.Application.DTOs;

public record KycResultDto(
    bool Approved, string? Names, string? LastNames,
    string? DocumentNumber, DateTime? BirthDate, string? Reason);
