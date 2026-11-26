using System.Text.Json;
using System.Text;
using DevCom.Application.DTOs.Chat;
using DevCom.Application.Interfaces;
using Microsoft.Extensions.Configuration;

namespace DevCom.Infrastructure.Services;

/// <summary>
/// Implementação do serviço de IA usando Google Gemini (Google Studio)
/// </summary>
public class GoogleGeminiService : IAIService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;
    private readonly string _model;

    public GoogleGeminiService(IConfiguration configuration, HttpClient httpClient)
    {
        _httpClient = httpClient;
        _apiKey = configuration["GoogleAI:ApiKey"] 
                  ?? throw new InvalidOperationException("Google AI API Key não configurada.");
        _model = configuration["GoogleAI:Model"] ?? "gemini-1.5-flash";

        // gemini-1.5-flash requer v1beta
        _httpClient.BaseAddress = new Uri("https://generativelanguage.googleapis.com/v1beta/");
    }

    public async Task<ChatResponse> ProcessMessageAsync(
        ChatRequest request, 
        int userId, 
        CancellationToken ct = default)
    {
        var systemPrompt = @"Você é um assistente especializado em ajudar desenvolvedores e clientes a encontrar projetos na plataforma Dev.com.

Sua função é:
1. Entender a intenção do usuário
2. Extrair parâmetros de busca quando o usuário estiver procurando por projetos
3. Fornecer respostas úteis e amigáveis

Quando o usuário estiver buscando projetos, identifique:
- Categoria (ex: desenvolvimento web, mobile, design)
- Habilidades necessárias (ex: React, Node.js, Python)
- Faixa de orçamento
- Status do projeto (Open, InProgress, Completed)
- Palavras-chave relevantes

Responda sempre em português brasileiro de forma profissional e amigável.";

        var fullPrompt = $"{systemPrompt}\n\nUsuário: {request.Message}";

        // Adiciona histórico se existir
        if (request.ConversationHistory != null && request.ConversationHistory.Any())
        {
            var history = string.Join("\n", request.ConversationHistory
                .TakeLast(3)
                .Select(m => $"{(m.Role == "user" ? "Usuário" : "Assistente")}: {m.Content}"));
            fullPrompt = $"{systemPrompt}\n\n{history}\n\nUsuário: {request.Message}";
        }

        var payload = new
        {
            contents = new[]
            {
                new
                {
                    parts = new[]
                    {
                        new { text = fullPrompt }
                    }
                }
            },
            generationConfig = new
            {
                temperature = 0.7,
                maxOutputTokens = 1000
            }
        };

        var jsonContent = JsonSerializer.Serialize(payload);
        var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

        try
        {
            var url = $"models/{_model}:generateContent?key={_apiKey}";
            var response = await _httpClient.PostAsync(url, content, ct);
            
            if (!response.IsSuccessStatusCode)
            {
                var errorBody = await response.Content.ReadAsStringAsync(ct);
                throw new HttpRequestException($"Gemini API retornou {response.StatusCode}: {errorBody}");
            }

            var responseBody = await response.Content.ReadAsStringAsync(ct);
            var result = JsonSerializer.Deserialize<GeminiResponse>(responseBody, 
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            var aiMessage = result?.Candidates?.FirstOrDefault()?.Content?.Parts?.FirstOrDefault()?.Text 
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
            throw new Exception($"Erro ao comunicar com Google Gemini: {ex.Message}", ex);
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

        var payload = new
        {
            contents = new[]
            {
                new
                {
                    parts = new[]
                    {
                        new { text = extractionPrompt }
                    }
                }
            },
            generationConfig = new
            {
                temperature = 0.3,
                maxOutputTokens = 300
            }
        };

        var jsonContent = JsonSerializer.Serialize(payload);
        var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

        try
        {
            var url = $"models/{_model}:generateContent?key={_apiKey}";
            var response = await _httpClient.PostAsync(url, content, ct);
            
            if (!response.IsSuccessStatusCode)
            {
                var errorBody = await response.Content.ReadAsStringAsync(ct);
                throw new HttpRequestException($"Gemini API retornou {response.StatusCode}: {errorBody}");
            }

            var responseBody = await response.Content.ReadAsStringAsync(ct);
            var result = JsonSerializer.Deserialize<GeminiResponse>(responseBody,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            var jsonResponse = result?.Candidates?.FirstOrDefault()?.Content?.Parts?.FirstOrDefault()?.Text ?? "{}";
            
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

    // DTOs para deserialização da resposta do Gemini
    private class GeminiResponse
    {
        public List<Candidate>? Candidates { get; set; }
    }

    private class Candidate
    {
        public Content? Content { get; set; }
    }

    private class Content
    {
        public List<Part>? Parts { get; set; }
    }

    private class Part
    {
        public string? Text { get; set; }
    }
}
