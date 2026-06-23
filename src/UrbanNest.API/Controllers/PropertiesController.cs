using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanNest.Application.DTOs;
using UrbanNest.Application.Interfaces;

namespace UrbanNest.API.Controllers;

[ApiController]
[Route("api/properties")]
public class PropertiesController(IPropertyService properties) : ControllerBase
{
    private Guid? UserId => User.Identity?.IsAuthenticated == true
        ? Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!)
        : null;

    [HttpGet]
    public async Task<IActionResult> Search([FromQuery] string? city,
        [FromQuery] DateTime? checkIn, [FromQuery] DateTime? checkOut)
    {
        var results = await properties.SearchAsync(new PropertySearchDto(city, checkIn, checkOut), UserId);
        return Ok(results);
    }

    [HttpGet("owner"), Authorize(Roles = "Owner")]
    public async Task<IActionResult> GetByOwner()
    {
        var list = await properties.GetByOwnerAsync(UserId!.Value);
        return Ok(list);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var p = await properties.GetByIdAsync(id, UserId);
        return p is null ? NotFound() : Ok(p);
    }

    [HttpPost, Authorize(Roles = "Owner")]
    public async Task<IActionResult> Create([FromBody] CreatePropertyDto dto)
    {
        var result = await properties.CreateAsync(dto, UserId!.Value);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}"), Authorize(Roles = "Owner")]
    public async Task<IActionResult> Update(Guid id, [FromBody] CreatePropertyDto dto)
    {
        try { return Ok(await properties.UpdateAsync(id, dto, UserId!.Value)); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpDelete("{id}"), Authorize(Roles = "Owner")]
    public async Task<IActionResult> Delete(Guid id)
    {
        try { await properties.DeleteAsync(id, UserId!.Value); return NoContent(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("{id}/photos"), Authorize(Roles = "Owner")]
    public async Task<IActionResult> AddPhoto(Guid id, [FromBody] AddPhotoDto dto)
    {
        await properties.AddPhotoAsync(id, dto.Url, dto.IsMain, UserId!.Value);
        return Ok();
    }
}

public record AddPhotoDto(string Url, bool IsMain);
