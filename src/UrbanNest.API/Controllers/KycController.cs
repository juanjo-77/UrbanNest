using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanNest.Application.Interfaces;

namespace UrbanNest.API.Controllers;

[ApiController]
[Route("api/kyc")]
[Authorize]
public class KycController(IKycService kyc, INotificationService notifications,
    UrbanNest.Domain.Interfaces.IUserRepository users) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("verify")]
    public async Task<IActionResult> Verify([FromBody] KycUploadDto dto)
    {
        var result = await kyc.ProcessAsync(dto.Base64Image, UserId);
        var user = await users.GetByIdAsync(UserId);
        if (user is not null)
            await notifications.SendKycResultAsync(user.Email, user.Name, result.Approved);
        return Ok(result);
    }
}

public record KycUploadDto(string Base64Image);
