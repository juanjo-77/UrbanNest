using ClosedXML.Excel;
using UrbanNest.Application.DTOs;
using UrbanNest.Application.Interfaces;
using UrbanNest.Domain.Entities;
using UrbanNest.Domain.Interfaces;

namespace UrbanNest.Infrastructure.Services;

public class BookingService(
    IBookingRepository bookings,
    IPropertyRepository properties,
    IUserRepository users,
    INotificationService notifications) : IBookingService
{
    private static DateTime SetCheckIn(DateTime date) =>
        new(date.Year, date.Month, date.Day, 14, 0, 0, DateTimeKind.Utc);

    private static DateTime SetCheckOut(DateTime date) =>
        new(date.Year, date.Month, date.Day, 12, 0, 0, DateTimeKind.Utc);

    public async Task<BookingResponseDto> CreateAsync(CreateBookingDto dto, Guid guestId)
    {
        var guest = await users.GetByIdAsync(guestId)
            ?? throw new InvalidOperationException("Usuario no encontrado.");

        if (!guest.KycApproved)
            throw new InvalidOperationException("Debes completar la validación de identidad (KYC) antes de reservar.");

        var property = await properties.GetByIdAsync(dto.PropertyId)
            ?? throw new InvalidOperationException("Inmueble no encontrado.");

        var checkIn = SetCheckIn(dto.CheckInDate);
        var checkOut = SetCheckOut(dto.CheckOutDate);

        if (checkIn >= checkOut)
            throw new InvalidOperationException("Las fechas de reserva no son válidas.");

        var hasOverlap = await bookings.HasOverlapAsync(dto.PropertyId, checkIn, checkOut);
        if (hasOverlap)
            throw new InvalidOperationException("El inmueble no está disponible en esas fechas.");

        var nights = (checkOut.Date - checkIn.Date).Days;
        var booking = new Booking
        {
            PropertyId = dto.PropertyId,
            GuestId = guestId,
            CheckIn = checkIn,
            CheckOut = checkOut,
            TotalPrice = property.PricePerNight * nights,
            Status = "Confirmed"
        };

        var created = await bookings.CreateAsync(booking);

        await notifications.SendBookingConfirmedAsync(
            guest.Email,
            guest.Name,
            property.Title,
            checkIn,
            checkOut,
            booking.TotalPrice
        );

        return MapToDto(created, property.Title);
    }

    public async Task<IEnumerable<BookingResponseDto>> GetMyBookingsAsync(Guid guestId)
    {
        var list = await bookings.GetByGuestAsync(guestId);
        return list.Select(b => MapToDto(b, b.Property.Title));
    }

    public async Task<IEnumerable<BookingResponseDto>> GetOwnerBookingsAsync(Guid ownerId)
    {
        var list = await bookings.GetByOwnerAsync(ownerId);
        return list.Select(b => MapToDto(b, b.Property.Title));
    }

    public async Task<byte[]> ExportExcelAsync(Guid ownerId, Guid? propertyId)
    {
        var list = await bookings.GetAllForReportAsync(propertyId);
        var ownerBookings = list.Where(b => b.Property.OwnerId == ownerId).ToList();

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("Reporte");

        ws.Cell(1, 1).Value = "Inmueble";
        ws.Cell(1, 2).Value = "Huésped";
        ws.Cell(1, 3).Value = "Email Huésped";
        ws.Cell(1, 4).Value = "Check-in";
        ws.Cell(1, 5).Value = "Check-out";
        ws.Cell(1, 6).Value = "Precio Total";

        var header = ws.Range(1, 1, 1, 6);
        header.Style.Font.Bold = true;
        header.Style.Fill.BackgroundColor = XLColor.FromHtml("#4F46E5");
        header.Style.Font.FontColor = XLColor.White;

        int row = 2;
        foreach (var b in ownerBookings)
        {
            ws.Cell(row, 1).Value = b.Property.Title;
            ws.Cell(row, 2).Value = $"{b.Guest.Name} {b.Guest.LastName}";
            ws.Cell(row, 3).Value = b.Guest.Email;
            ws.Cell(row, 4).Value = b.CheckIn.ToString("yyyy-MM-dd HH:mm");
            ws.Cell(row, 5).Value = b.CheckOut.ToString("yyyy-MM-dd HH:mm");
            ws.Cell(row, 6).Value = (double)b.TotalPrice;
            row++;
        }

        ws.Columns().AdjustToContents();

        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }

    private static BookingResponseDto MapToDto(Booking b, string title) =>
        new(b.Id, b.PropertyId, title, b.CheckIn, b.CheckOut, b.TotalPrice, b.Status);
}