using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace DevCom.Application.Validators;

/// <summary>
/// Accepts lowercase letters and digits, one @, and dots as separators in the domain.
/// </summary>
public sealed class EmailFormatAttribute : ValidationAttribute
{
    private const string EmailPattern = @"^[a-z0-9]+@[a-z0-9]+(?:\.[a-z0-9]+)+\z";

    public static bool IsValidEmail(string email) =>
        email.Length <= 254 && Regex.IsMatch(email, EmailPattern, RegexOptions.CultureInvariant);

    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        // RequiredAttribute handles missing and empty values.
        if (value is not string email || string.IsNullOrWhiteSpace(email))
            return ValidationResult.Success;

        return IsValidEmail(email)
            ? ValidationResult.Success
            : new ValidationResult(
                "Use apenas letras minúsculas e números, com um único @ e pontos separando o domínio, como usuario@dominio.com.br."
            );
    }
}
