using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Stock.Data;

namespace Stock.Controllers;

[ApiController]
[Route("api/inventory")]
public class InventoryController : ControllerBase
{
    private readonly StockDbContext _db;

    public InventoryController(StockDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var inventory = await _db.InventorySnapshot
            .Include(s => s.Product)
            .Select(s => new
            {
                s.ProductId,
                ProductName = s.Product!.Name,
                s.Product.SKU,
                s.CurrentQuantity,
                s.Product.RecordLevel,
                s.UpdatedAt
            })
            .ToListAsync();

        return Ok(inventory);
    }

    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStock()
    {
        var lowStock = await _db.InventorySnapshot
            .Include(s => s.Product)
            .Where(s => s.CurrentQuantity <= s.Product!.RecordLevel)
            .Select(s => new
            {
                s.ProductId,
                ProductName = s.Product!.Name,
                s.Product.SKU,
                s.CurrentQuantity,
                s.Product.RecordLevel
            })
            .ToListAsync();

        return Ok(lowStock);
    }
}