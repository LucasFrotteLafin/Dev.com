using DevCom.Application.DTOs.Projects;

namespace DevCom.Application.DTOs.Chat;

public class ChatResponse
{
    /// <summary>
    /// Resposta da IA
    /// </summary>
    public string Message { get; set; } = string.Empty;

    /// <summary>
    /// Projetos encontrados baseados na busca (se houver)
    /// </summary>
    public List<ProjectResponse> Projects { get; set; } = new();

    /// <summary>
    /// Indica se a IA identificou uma intenção de busca de projetos
    /// </summary>
    public bool IsProjectSearch { get; set; }

    /// <summary>
    /// Parâmetros extraídos da mensagem do usuário
    /// </summary>
    public SearchParameters? ExtractedParameters { get; set; }

    /// <summary>
    /// Timestamp da resposta
    /// </summary>
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

public class SearchParameters
{
    public string? Category { get; set; }
    public List<string> Skills { get; set; } = new();
    public decimal? MinBudget { get; set; }
    public decimal? MaxBudget { get; set; }
    public string? Status { get; set; }
    public string? Keyword { get; set; }
}
