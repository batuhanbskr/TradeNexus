using MailKit.Net.Smtp;
using MimeKit;

namespace TradeNexus.NotificationService.Services;

public class EmailService
{
    private readonly IConfiguration _configuration;

    public EmailService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public async Task SendEmailAsync(string toEmail, string subject, string body)
    {
        try
        {
            var email = new MimeMessage();

            // GÖNDEREN: appsettings.json'daki adres
            email.From.Add(new MailboxAddress("TradeNexus Alarm", _configuration["EmailSettings:Mail"]));

            // ALICI: Parametre olarak gelen adres (Kullanıcı)
            email.To.Add(new MailboxAddress("", toEmail));

            email.Subject = subject;

            var builder = new BodyBuilder { HtmlBody = body };
            email.Body = builder.ToMessageBody();

            using var smtp = new SmtpClient();

            // Gmail Bağlantı Ayarları
            await smtp.ConnectAsync("smtp.gmail.com", 587, MailKit.Security.SecureSocketOptions.StartTls);

            // Kimlik Doğrulama
            await smtp.AuthenticateAsync(_configuration["EmailSettings:Mail"], _configuration["EmailSettings:Password"]);

            await smtp.SendAsync(email);
            await smtp.DisconnectAsync(true);
        }
        catch (Exception ex)
        {
            // Hata olursa servisi patlatma, sadece konsola yaz
            Console.WriteLine($"📧 Mail Gönderim Hatası: {ex.Message}");
            throw; // Hatayı yukarı fırlat ki Retry mekanizması devreye girsin (opsiyonel)
        }
    }
}