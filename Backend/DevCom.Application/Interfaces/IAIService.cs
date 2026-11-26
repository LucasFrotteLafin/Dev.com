using DevCom.Application.DTOs.Chat;

namespace DevCom.Application.Interfaces;

public interface IAIService
{
    /// <summary>
    /// Processa uma mensagem do usuário e retorna uma resposta da IA
    /// </summary>
    Task<ChatResponse> ProcessMessageAsync(ChatRequest request, int userId, CancellationToken ct = default);

    /// <summary>
    /// Extrai parâmetros de busca de projetos da mensagem do usuário
    /// </summary>
    Task<SearchParameters> ExtractSearchParametersAsync(string message, CancellationToken ct = default);
}
