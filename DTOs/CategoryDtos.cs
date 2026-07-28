using Stock.Models;

namespace Stock.Dtos;

public class CategoryCreateDto
{
    public string Name { get; set; }

    public string? Description { get; set; }

}