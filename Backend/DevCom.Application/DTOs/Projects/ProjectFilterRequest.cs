namespace DevCom.Application.DTOs.Projects;

public class ProjectFilterRequest
{
    /// <summary>
    /// Filtra por status do projeto: Open, InProgress, Completed, Cancelled
    /// </summary>
    public string? Status   { get; set; }
    
    /// <summary>
    /// Filtra por categoria do projeto
    /// </summary>
    public string? Category { get; set; }
    
    /// <summary>
    /// Busca textual no título ou descrição
    /// </summary>
    public string? Search   { get; set; }
    
    /// <summary>
    /// Número da página (mínimo: 1)
    /// </summary>
    public int     Page     { get; set; } = 1;
    
    /// <summary>
    /// Itens por página (máximo: 50)
    /// </summary>
    public int     PageSize { get; set; } = 10;
}
