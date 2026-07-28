namespace Stock.Dtos;

public class ProductCreateDto
{
    public string SKU { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string Description { get; set; }

    public double UnitPrice { get; set; }

    public int RecordLevel { get; set; }

    public int CategoryId { get; set; }
}

public class ProductUpdateDto
{
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public double UnitPrice { get; set; }

    public int RecordLevel { get; set; }

    public int CategoryId { get; set; }

    public bool IsActive { get; set; }
}