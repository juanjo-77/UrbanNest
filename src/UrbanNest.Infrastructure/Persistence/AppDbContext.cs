using Microsoft.EntityFrameworkCore;
using UrbanNest.Domain.Entities;

namespace UrbanNest.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Property> Properties => Set<Property>();
    public DbSet<PropertyPhoto> PropertyPhotos => Set<PropertyPhoto>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Wishlist> Wishlists => Set<Wishlist>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Booking>(b =>
        {
            b.HasIndex(x => new { x.PropertyId, x.CheckIn, x.CheckOut });
            b.Property(x => x.TotalPrice).HasColumnType("decimal(18,2)");
        });

        modelBuilder.Entity<Property>(p =>
        {
            p.Property(x => x.PricePerNight).HasColumnType("decimal(18,2)");
        });

        modelBuilder.Entity<Wishlist>(w =>
        {
            w.HasIndex(x => new { x.UserId, x.PropertyId }).IsUnique();
        });

        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email).IsUnique();
    }
}
