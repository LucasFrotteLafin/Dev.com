using System.ComponentModel.DataAnnotations;

namespace DevCom.Application.Validators;

/// <summary>
/// Validador de e-mail que bloqueia domínios temporários/descartáveis
/// </summary>
public class EmailDomainValidatorAttribute : ValidationAttribute
{
    private static readonly HashSet<string> BlockedDomains = new(StringComparer.OrdinalIgnoreCase)
    {
        // Serviços de e-mail temporário conhecidos
        "mailinator.com",
        "tempmail.com",
        "10minutemail.com",
        "guerrillamail.com",
        "throwaway.email",
        "temp-mail.org",
        "yopmail.com",
        "maildrop.cc",
        "getnada.com",
        "trashmail.com",
        "fakeinbox.com",
        "mintemail.com",
        "temp-mail.io",
        "sharklasers.com",
        "guerrillamail.info",
        "grr.la",
        "disposableemailaddresses.com",
        "mailnesia.com",
        "mailcatch.com",
        "discard.email"
    };

    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        if (value is not string email)
        {
            return ValidationResult.Success; // Let [Required] handle null/empty
        }

        if (string.IsNullOrWhiteSpace(email))
        {
            return ValidationResult.Success;
        }

        // EmailFormatAttribute reports malformed addresses, so this validator can focus on blocked domains.
        if (!EmailFormatAttribute.IsValidEmail(email))
            return ValidationResult.Success;

        var domain = email[(email.IndexOf('@') + 1)..];

        // Verifica se domínio está na lista de bloqueados
        if (BlockedDomains.Contains(domain))
        {
            return new ValidationResult(
                "E-mails de domínios temporários ou descartáveis não são permitidos. Use um e-mail válido."
            );
        }

        return ValidationResult.Success;
    }
}
