using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using UrbanNest.Application.DTOs;
using UrbanNest.Application.Interfaces;
using UrbanNest.Domain.Interfaces;

namespace UrbanNest.Infrastructure.Services;

public class KycService(IUserRepository users, IConfiguration config, HttpClient http) : IKycService
{
    public async Task<KycResultDto> ProcessAsync(string base64Image, Guid userId)
    {
        var apiKey = config["Groq:ApiKey"]!;
        http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

        var prompt = "Analiza esta imagen. Si es una cédula o documento de identidad, extrae los datos y responde SOLO con este JSON sin texto adicional: {\"nombres\": \"...\", \"apellidos\": \"...\", \"numero_documento\": \"...\", \"fecha_nacimiento\": \"YYYY-MM-DD\"}. Si no es un documento válido responde SOLO: {\"error\": \"not_valid\"}";

        var body = new
        {
            model = "meta-llama/llama-4-scout-17b-16e-instruct",
            max_tokens = 300,
            messages = new[]
            {
                new {
                    role = "user",
                    content = new object[]
                    {
                        new { type = "image_url", image_url = new { url = $"data:image/jpeg;base64,{base64Image}" } },
                        new { type = "text", text = prompt }
                    }
                }
            }
        };

        try
        {
            var resp = await http.PostAsync("https://api.groq.com/openai/v1/chat/completions",
                new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json"));

            var json = await resp.Content.ReadAsStringAsync();

            if (!resp.IsSuccessStatusCode)
                return new KycResultDto(false, null, null, null, null, $"Error API: {json}");

            using var doc = JsonDocument.Parse(json);
            var content = doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content").GetString() ?? "";

            // Limpiar posible markdown
            content = content.Trim();
            if (content.StartsWith("```")) {
                var lines = content.Split('\n');
                content = string.Join('\n', lines.Skip(1).TakeWhile(l => !l.StartsWith("```")));
            }

            using var kycDoc = JsonDocument.Parse(content.Trim());

            if (kycDoc.RootElement.TryGetProperty("error", out _))
                return new KycResultDto(false, null, null, null, null, "Documento no válido. Sube una foto clara de tu cédula.");

            var names = kycDoc.RootElement.GetProperty("nombres").GetString();
            var lastNames = kycDoc.RootElement.GetProperty("apellidos").GetString();
            var docNum = kycDoc.RootElement.GetProperty("numero_documento").GetString();
            DateTime? birth = null;
            if (kycDoc.RootElement.TryGetProperty("fecha_nacimiento", out var bProp) &&
                DateTime.TryParse(bProp.GetString(), out var bDate))
                birth = bDate;

            if (string.IsNullOrWhiteSpace(names) || string.IsNullOrWhiteSpace(docNum))
                return new KycResultDto(false, names, lastNames, docNum, birth, "No se pudo extraer información suficiente.");

            var user = await users.GetByIdAsync(userId);
            if (user is not null)
            {
                user.KycApproved = true;
                user.KycDocumentNumber = docNum;
                user.KycBirthDate = birth;
                await users.UpdateAsync(user);
            }

            return new KycResultDto(true, names, lastNames, docNum, birth, null);
        }
        catch (Exception ex)
        {
            return new KycResultDto(false, null, null, null, null, $"Error: {ex.Message}");
        }
    }
}
