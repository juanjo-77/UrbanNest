using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using UrbanNest.Application.DTOs;
using UrbanNest.Application.Interfaces;
using UrbanNest.Domain.Entities;
using UrbanNest.Domain.Interfaces;

namespace UrbanNest.Infrastructure.Services;

public class AuthService(IUserRepository users, IConfiguration config) : IAuthService
{
    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        if (await users.GetByEmailAsync(dto.Email) is not null)
            throw new InvalidOperationException("El email ya está registrado.");

        var user = new User
        {
            Name = dto.Name,
            LastName = dto.LastName,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role
        };
        await users.CreateAsync(user);
        return new AuthResponseDto(GenerateToken(user), user.Role, user.Id, user.Name);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var user = await users.GetByEmailAsync(dto.Email)
            ?? throw new UnauthorizedAccessException("Credenciales inválidas.");

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Credenciales inválidas.");

        return new AuthResponseDto(GenerateToken(user), user.Role, user.Id, user.Name);
    }

    private string GenerateToken(User user)
    {
        var secret = config["Jwt__Secret"]
            ?? config["Jwt:Secret"]
            ?? "UrbanNest_Super_Secret_Key_2024_XyZ";

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("kyc", user.KycApproved.ToString())
        };
        var token = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds);
        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
