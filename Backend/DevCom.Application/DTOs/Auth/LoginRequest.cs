using System.ComponentModel.DataAnnotations;

namespace DevCom.Application.DTOs.Auth;

public class LoginRequest
{
    [Required, DevCom.Application.Validators.EmailFormat]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(6)]
    public string Password { get; set; } = string.Empty;
}
