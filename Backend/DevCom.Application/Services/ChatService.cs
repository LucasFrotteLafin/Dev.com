using DevCom.Application.DTOs.Chat;
using DevCom.Application.DTOs.Projects;
using DevCom.Application.Interfaces;
using DevCom.Domain.Enums;

namespace DevCom.Application.Services;

public class ChatService(
    IAIService aiService,
    IProjectRepository projectRepo)
{
    public async Task<ChatResponse> ProcessChatAsync(
        ChatRequest request, 
        int userId, 
        CancellationToken ct = default)
    {
        // Valida entrada
        if (string.IsNullOrWhiteSpace(request.Message))
        {
            throw new ArgumentException("Mensagem não pode estar vazia.");
        }

        // Processa mensagem com IA
        var response = await aiService.ProcessMessageAsync(request, userId, ct);

        // Se a IA identificou uma busca de projetos, executa a busca
        if (response.IsProjectSearch && response.ExtractedParameters is not null)
        {
            response.Projects = await SearchProjectsAsync(response.ExtractedParameters, ct);
        }

        return response;
    }

    private async Task<List<ProjectResponse>> SearchProjectsAsync(
        SearchParameters parameters, 
        CancellationToken ct)
    {
        // Parseia o status se fornecido
        ProjectStatus? status = null;
        if (!string.IsNullOrWhiteSpace(parameters.Status))
        {
            if (Enum.TryParse<ProjectStatus>(parameters.Status, ignoreCase: true, out var s))
            {
                status = s;
            }
        }

        // Busca projetos no repositório
        var (projects, _) = await projectRepo.GetPagedAsync(
            page: 1,
            pageSize: 10,
            status: status,
            category: parameters.Category,
            search: parameters.Keyword,
            ct: ct
        );

        // Filtra por budget se especificado
        var filtered = projects.AsEnumerable();

        if (parameters.MinBudget.HasValue)
        {
            filtered = filtered.Where(p => p.Budget >= parameters.MinBudget.Value);
        }

        if (parameters.MaxBudget.HasValue)
        {
            filtered = filtered.Where(p => p.Budget <= parameters.MaxBudget.Value);
        }

        // Converte para response
        return filtered.Select(p => new ProjectResponse
        {
            Id = p.Id,
            Title = p.Title,
            Description = p.Description,
            Budget = p.Budget,
            Deadline = p.Deadline,
            Category = p.Category,
            Status = p.Status.ToString(),
            OwnerId = p.OwnerId,
            OwnerName = p.Owner?.Name ?? string.Empty,
            ProposalCount = p.Proposals?.Count ?? 0,
            Tags = p.Tags?.Select(t => t.Name).ToList() ?? new(),
            CreatedAt = p.CreatedAt,
            AcceptedAt = p.AcceptedAt,
            AcceptedDevName = p.AcceptedDev?.Name
        }).ToList();
    }
}
