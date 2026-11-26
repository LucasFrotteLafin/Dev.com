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

        // Validação básica de formato
        if (!email.Contains('@'))
        {
            return new ValidationResult("E-mail deve conter @.");
        }

        var parts = email.Split('@');
        if (parts.Length != 2)
        {
            return new ValidationResult("Formato de e-mail inválido.");
        }

        var domain = parts[1].Trim().ToLowerInvariant();

        // Verifica se domínio está na lista de bloqueados
        if (BlockedDomains.Contains(domain))
        {
            return new ValidationResult(
                "E-mails de domínios temporários ou descartáveis não são permitidos. Use um e-mail válido."
            );
        }

        // Valida que tem extensão
        if (!domain.Contains('.'))
        {
            return new ValidationResult("Domínio do e-mail deve ter uma extensão válida.");
        }

        // Valida tamanho máximo
        if (email.Length > 254)
        {
            return new ValidationResult("E-mail não pode exceder 254 caracteres.");
        }

        return ValidationResult.Success;
    }
}
