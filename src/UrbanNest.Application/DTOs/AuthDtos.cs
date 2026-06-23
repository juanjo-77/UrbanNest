namespace UrbanNest.Application.DTOs;

public record RegisterDto(string Name, string LastName, string Email, string Password, string Role = "Guest");
public record LoginDto(string Email, string Password);
public record AuthResponseDto(string Token, string Role, Guid UserId, string Name);
