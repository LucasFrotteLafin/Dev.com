using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using DevCom.Application.DTOs.Chat;
using DevCom.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace DevCom.API.Controllers;

[ApiController]
[Route("api/chat")]
// [Authorize] // Desabilitado temporariamente para testes do frontend
public class ChatController(ChatService chatService) : ControllerBase
{
    /// <summary>
    /// Envia uma mensagem para o chat com IA e busca projetos se aplicável
    /// </summary>
    /// <param name="request">Mensagem do usuário</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Resposta da IA com projetos encontrados (se houver)</returns>
    [HttpPost]
    [EnableRateLimiting("chat")]
    public async Task<IActionResult> SendMessage(
        [FromBody] ChatRequest request, 
        CancellationToken ct)
    {
        int userId = GetCurrentUserId();
        
        var response = await chatService.ProcessChatAsync(request, userId, ct);
        
        return Ok(response);
    }

    /// <summary>
    /// Obtém informações sobre como usar o chat
    /// </summary>
    [HttpGet("help")]
    [AllowAnonymous]
    public IActionResult GetHelp()
    {
        var helpInfo = new
        {
            Description = "Chat inteligente para buscar projetos com IA",
            Examples = new[]
            {
                "Preciso de um desenvolvedor React com experiência em Next.js",
                "Buscar projetos de desenvolvimento mobile com orçamento até R$ 5000",
                "Mostrar projetos abertos de design gráfico",
                "Encontrar vagas para desenvolvedores Python"
            },
            SupportedParameters = new
            {
                Category = "web, mobile, design, backend, frontend, etc.",
                Skills = "React, Python, Node.js, etc.",
                Budget = "Valores em reais (ex: R$ 1000 a R$ 5000)",
                Status = "Open, InProgress, Completed"
            },
            RateLimit = "Máximo de 10 mensagens por minuto por usuário"
        };

        return Ok(helpInfo);
    }

    private int GetCurrentUserId()
    {
        // Para testes sem autenticação
        var value = User.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);
        
        if (value == null)
            return 1; // ID padrão para testes
            
        return int.Parse(value);
    }
}
