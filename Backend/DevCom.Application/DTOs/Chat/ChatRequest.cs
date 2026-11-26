using System.ComponentModel.DataAnnotations;

namespace DevCom.Application.DTOs.Chat;

public class ChatRequest
{
    [Required(ErrorMessage = "Mensagem é obrigatória.")]
    [StringLength(10000, MinimumLength = 1, ErrorMessage = "Mensagem deve ter entre 1 e 10000 caracteres.")]
    public string Message { get; set; } = string.Empty;

    public List<ChatMessage>? ConversationHistory { get; set; }
}

public class ChatMessage
{
    public string Role { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
