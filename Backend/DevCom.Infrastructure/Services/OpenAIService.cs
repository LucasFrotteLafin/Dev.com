using System.Text.Json;
using System.Text;
using DevCom.Application.DTOs.Chat;
using DevCom.Application.Interfaces;
using Microsoft.Extensions.Configuration;

namespace DevCom.Infrastructure.Services;

/// <summary>
/// Implementação do serviço de IA usando OpenAI API
/// </summary>
public class OpenAIService : IAIService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;
    private readonly string _model;
    private readonly int _maxTokens;

    public OpenAIService(IConfiguration configuration, HttpClient httpClient)
    {
        _httpClient = httpClient;
        _apiKey = configuration["OpenAI:ApiKey"] 
                  ?? throw new InvalidOperationException("OpenAI API Key não configurada.");
        _model = configuration["OpenAI:Model"] ?? "gpt-4";
        _maxTokens = int.Parse(configuration["OpenAI:MaxTokens"] ?? "1000");

        _httpClient.BaseAddress = new Uri("https://api.openai.com/v1/");
        _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_apiKey}");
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

        var messages = new List<object>
        {
            new { role = "system", content = systemPrompt },
            new { role = "user", content = request.Message }
        };

        // Adiciona histórico de conversa se existir
        if (request.ConversationHistory != null && request.ConversationHistory.Any())
        {
            var history = request.ConversationHistory
                .TakeLast(5) // Limita a 5 mensagens anteriores
                .Select(m => new { role = m.Role, content = m.Content });
            
            messages.InsertRange(1, history);
        }

        var payload = new
        {
            model = _model,
            messages,
            max_tokens = _maxTokens,
            temperature = 0.7
        };

        var jsonContent = JsonSerializer.Serialize(payload);
        var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

        try
        {
            var response = await _httpClient.PostAsync("chat/completions", content, ct);
            response.EnsureSuccessStatusCode();

            var responseBody = await response.Content.ReadAsStringAsync(ct);
            var result = JsonSerializer.Deserialize<OpenAIResponse>(responseBody);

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
            throw new Exception($"Erro ao comunicar com OpenAI: {ex.Message}", ex);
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
            max_tokens = 300,
            temperature = 0.3
        };

        var jsonContent = JsonSerializer.Serialize(payload);
        var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

        try
        {
            var response = await _httpClient.PostAsync("chat/completions", content, ct);
            response.EnsureSuccessStatusCode();

            var responseBody = await response.Content.ReadAsStringAsync(ct);
            var result = JsonSerializer.Deserialize<OpenAIResponse>(responseBody);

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

    // DTOs para deserialização da resposta da OpenAI
    private class OpenAIResponse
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
