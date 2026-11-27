using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace DevCom.Application.Validators;

/// <summary>
/// Validador de senha forte que exige:
/// - Pelo menos 8 caracteres
/// - Pelo menos uma letra maiúscula
/// - Pelo menos uma letra minúscula
/// - Pelo menos um número
/// - Pelo menos um caractere especial (@$!%*?&#)
/// </summary>
public class StrongPasswordAttribute : ValidationAttribute
{
    private const string PasswordPattern = @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$";
    
    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        // RequiredAttribute is responsible for empty values; validate all password rules together.
        if (value is not string password || string.IsNullOrWhiteSpace(password))
            return ValidationResult.Success;

        return Regex.IsMatch(password, PasswordPattern)
            ? ValidationResult.Success
            : new ValidationResult(
                "A senha deve ter pelo menos 8 caracteres e incluir uma letra maiúscula, uma letra minúscula, um número e um caractere especial (@$!%*?&#)."
            );
    }
}
