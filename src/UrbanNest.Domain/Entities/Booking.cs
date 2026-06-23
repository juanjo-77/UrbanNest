namespace UrbanNest.Domain.Entities;

public class Booking
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid PropertyId { get; set; }
    public Guid GuestId { get; set; }
    public DateTime CheckIn { get; set; }   // siempre 14:00 UTC
    public DateTime CheckOut { get; set; }  // siempre 12:00 UTC
    public decimal TotalPrice { get; set; }
    public string Status { get; set; } = "Pending"; // Pending | Confirmed | Cancelled
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Property Property { get; set; } = null!;
    public User Guest { get; set; } = null!;
}
