namespace UrbanNest.Domain.Entities;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "Guest"; // Guest | Owner | Admin
    public bool KycApproved { get; set; } = false;
    public string? KycDocumentNumber { get; set; }
    public DateTime? KycBirthDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Property> Properties { get; set; } = [];
    public ICollection<Booking> Bookings { get; set; } = [];
    public ICollection<Wishlist> Wishlists { get; set; } = [];
}
