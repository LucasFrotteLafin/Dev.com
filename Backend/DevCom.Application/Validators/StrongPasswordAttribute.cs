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
        if (value is not string password)
        {
            return new ValidationResult("Senha é obrigatória.");
        }

        if (string.IsNullOrWhiteSpace(password))
        {
            return new ValidationResult("Senha não pode estar vazia.");
        }

        if (password.Length < 8)
        {
            return new ValidationResult("Senha deve ter pelo menos 8 caracteres.");
        }

        if (!Regex.IsMatch(password, PasswordPattern))
        {
            return new ValidationResult(
                "Senha deve conter pelo menos: uma letra maiúscula, uma letra minúscula, um número e um caractere especial (@$!%*?&#)."
            );
        }

        return ValidationResult.Success;
    }
}
