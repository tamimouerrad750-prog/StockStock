namespace Stock.Dtos;

public class StockMovementDto
{
    public int ProductId { get; set; }

    public int Quantity { get; set; }

    public string? Reason { get; set; }
}

public class StockAdjustDto
{
    public int ProductId { get; set; }

    public int Delta { get; set; } 

    public string? Reason { get; set; }
}