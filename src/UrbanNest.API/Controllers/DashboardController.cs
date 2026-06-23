using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UrbanNest.Infrastructure.Persistence;

namespace UrbanNest.API.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = "Owner")]
public class DashboardController(AppDbContext db) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] int months = 6)
    {
        var since = DateTime.UtcNow.AddMonths(-months);
        var ownerId = UserId;

        var properties = await db.Properties
            .Where(p => p.OwnerId == ownerId && p.IsActive)
            .Select(p => new {
                p.Id, p.Title,
                TotalBookings = p.Bookings.Count(b => b.Status == "Confirmed" && b.CreatedAt >= since),
                Revenue = p.Bookings.Where(b => b.Status == "Confirmed" && b.CreatedAt >= since)
                    .Sum(b => b.TotalPrice)
            }).ToListAsync();

        var totalRevenue = properties.Sum(p => p.Revenue);
        var totalBookings = properties.Sum(p => p.TotalBookings);

        var monthlyRevenue = await db.Bookings
            .Where(b => b.Property.OwnerId == ownerId && b.Status == "Confirmed" && b.CreatedAt >= since)
            .GroupBy(b => new { b.CreatedAt.Year, b.CreatedAt.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Revenue = g.Sum(b => b.TotalPrice) })
            .OrderBy(g => g.Year).ThenBy(g => g.Month)
            .ToListAsync();

        return Ok(new
        {
            totalRevenue,
            totalBookings,
            properties,
            monthlyRevenue
        });
    }
}
