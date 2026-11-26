using System.Text.Json;
using System.Text;
using DevCom.Application.DTOs.Chat;
using DevCom.Application.Interfaces;
using Microsoft.Extensions.Configuration;

namespace DevCom.Infrastructure.Services;

/// <summary>
/// Implementação do serviço de IA usando Groq (super rápido e gratuito!)
/// </summary>
public class GroqService : IAIService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;
    private readonly string _model;

    public GroqService(IConfiguration configuration, HttpClient httpClient)
    {
        _httpClient = httpClient;
        _apiKey = configuration["Groq:ApiKey"] 
                  ?? throw new InvalidOperationException("Groq API Key não configurada.");
        _model = configuration["Groq:Model"] ?? "llama-3.3-70b-versatile";

        _httpClient.BaseAddress = new Uri("https://api.groq.com/openai/v1/");
        _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_apiKey}");
    }

    public async Task<ChatResponse> ProcessMessageAsync(
        ChatRequest request, 
        int userId, 
        CancellationToken ct = default)
    {
        var systemPrompt = @"Você é um assistente da plataforma Dev.com. Responda SEMPRE de forma curta e direta em português.

REGRAS:
- Máximo 1 frase de resposta
- NUNCA mencione IDs, listas, tabelas ou formatos técnicos
- NUNCA diga 'PROJETOS_IDS' ou qualquer marcador interno
- Se o usuário busca projetos, responda com UMA frase amigável e curta
- Exemplos de boas respostas:
  'Encontrei projetos de backend com Python para você! 🐍'
  'Não temos Java no momento, mas separei projetos de backend similares! 💡'
  'Aqui estão projetos de frontend com React disponíveis! ⚛️'
  'Olá! Como posso ajudar você a encontrar um projeto?'";

        var messages = new List<object>
        {
            new { role = "system", content = systemPrompt },
            new { role = "user", content = request.Message }
        };

        // Adiciona histórico se existir
        if (request.ConversationHistory != null && request.ConversationHistory.Any())
        {
            var history = request.ConversationHistory
                .TakeLast(5)
                .Select(m => new { role = m.Role, content = m.Content });
            
            messages.InsertRange(1, history);
        }

        var payload = new
        {
            model = _model,
            messages,
            temperature = 0.3,
            max_tokens = 150
        };

        var jsonContent = JsonSerializer.Serialize(payload);
        var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

        try
        {
            var response = await _httpClient.PostAsync("chat/completions", content, ct);
            
            if (!response.IsSuccessStatusCode)
            {
                var errorBody = await response.Content.ReadAsStringAsync(ct);
                throw new HttpRequestException($"Groq API retornou {response.StatusCode}: {errorBody}");
            }

            var responseBody = await response.Content.ReadAsStringAsync(ct);
            var result = JsonSerializer.Deserialize<GroqResponse>(responseBody, 
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            var aiMessage = result?.Choices?.FirstOrDefault()?.Message?.Content 
                            ?? "Desculpe, não consegui processar sua mensagem.";

            // Extrai parâmetros de busca
            var searchParams = await ExtractSearchParametersAsync(request.Message, ct);
            var isProjectSearch = IsProjectSearchIntent(request.Message, searchParams);

            return new ChatResponse
            {
                Message = aiMessage,
                IsProjectSearch = isProjectSearch,
                ExtractedParameters = isProjectSearch ? searchParams : null,
                Projects = new List<Application.DTOs.Projects.ProjectResponse>()
            };
        }
        catch (HttpRequestException ex)
        {
            throw new Exception($"Erro ao comunicar com Groq: {ex.Message}", ex);
        }
    }

    public async Task<SearchParameters> ExtractSearchParametersAsync(
        string message, 
        CancellationToken ct = default)
    {
        var extractionPrompt = $@"Extraia parâmetros de busca da seguinte mensagem do usuário:
'{message}'

Retorne APENAS um JSON válido no seguinte formato (sem texto adicional):
{{
  ""category"": ""categoria identificada ou null"",
  ""skills"": [""skill1"", ""skill2""],
  ""minBudget"": valor_minimo_ou_null,
  ""maxBudget"": valor_maximo_ou_null,
  ""status"": ""Open|InProgress|Completed ou null"",
  ""keyword"": ""palavra-chave principal ou null""
}}

Se não identificar algum parâmetro, use null.";

        var messages = new[]
        {
            new { role = "system", content = "Você é um extrator de parâmetros. Retorne APENAS JSON válido, sem markdown ou explicações." },
            new { role = "user", content = extractionPrompt }
        };

        var payload = new
        {
            model = _model,
            messages,
            temperature = 0.3,
            max_tokens = 300
        };

        var jsonContent = JsonSerializer.Serialize(payload);
        var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

        try
        {
            var response = await _httpClient.PostAsync("chat/completions", content, ct);
            
            if (!response.IsSuccessStatusCode)
            {
                return new SearchParameters();
            }

            var responseBody = await response.Content.ReadAsStringAsync(ct);
            var result = JsonSerializer.Deserialize<GroqResponse>(responseBody,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            var jsonResponse = result?.Choices?.FirstOrDefault()?.Message?.Content ?? "{}";
            
            // Remove markdown se existir
            jsonResponse = jsonResponse.Trim()
                .Replace("```json", "")
                .Replace("```", "")
                .Trim();

            var parameters = JsonSerializer.Deserialize<SearchParameters>(
                jsonResponse, 
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
            );

            return parameters ?? new SearchParameters();
        }
        catch
        {
            return new SearchParameters();
        }
    }

    private static bool IsProjectSearchIntent(string message, SearchParameters parameters)
    {
        var searchKeywords = new[]
        {
            "projeto", "buscar", "procurar", "encontrar", "preciso", "quero",
            "vaga", "trabalho", "freelancer", "desenvolvedor", "programador"
        };

        var lowerMessage = message.ToLowerInvariant();
        var hasSearchKeyword = searchKeywords.Any(k => lowerMessage.Contains(k));
        var hasParameters = !string.IsNullOrWhiteSpace(parameters.Category) ||
                           parameters.Skills.Any() ||
                           parameters.MinBudget.HasValue ||
                           !string.IsNullOrWhiteSpace(parameters.Status) ||
                           !string.IsNullOrWhiteSpace(parameters.Keyword);

        return hasSearchKeyword || hasParameters;
    }

    // DTOs para deserialização da resposta do Groq (formato OpenAI-compatible)
    private class GroqResponse
    {
        public List<Choice>? Choices { get; set; }
    }

    private class Choice
    {
        public Message? Message { get; set; }
    }

    private class Message
    {
        public string? Content { get; set; }
    }
}
