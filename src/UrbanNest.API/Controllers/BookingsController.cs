using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanNest.Application.DTOs;
using UrbanNest.Application.Interfaces;

namespace UrbanNest.API.Controllers;

[ApiController]
[Route("api/bookings")]
[Authorize]
public class BookingsController(IBookingService bookings) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBookingDto dto)
    {
        try { return Ok(await bookings.CreateAsync(dto, UserId)); }
        catch (InvalidOperationException ex) { return BadRequest(new { error = ex.Message }); }
    }

    [HttpGet("my")]
    public async Task<IActionResult> MyBookings() =>
        Ok(await bookings.GetMyBookingsAsync(UserId));

    [HttpGet("owner"), Authorize(Roles = "Owner")]
    public async Task<IActionResult> OwnerBookings() =>
        Ok(await bookings.GetOwnerBookingsAsync(UserId));

    [HttpGet("export"), Authorize(Roles = "Owner")]
    public async Task<IActionResult> Export([FromQuery] Guid? propertyId)
    {
        var bytes = await bookings.ExportExcelAsync(UserId, propertyId);
        return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"reporte-urbannest-{DateTime.UtcNow:yyyy-MM-dd}.xlsx");
    }
}
