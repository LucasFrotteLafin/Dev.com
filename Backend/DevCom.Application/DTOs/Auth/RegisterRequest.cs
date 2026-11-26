using System.ComponentModel.DataAnnotations;
using DevCom.Application.Validators;
using DevCom.Domain.Enums;

namespace DevCom.Application.DTOs.Auth;

public class RegisterRequest
{
    [Required, MinLength(2)]
    public string Name { get; set; } = string.Empty;

    [Required, EmailAddress]
    [EmailDomainValidator]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StrongPassword]
    public string Password { get; set; } = string.Empty;

    [Required]
    public UserRole Role { get; set; }
}
