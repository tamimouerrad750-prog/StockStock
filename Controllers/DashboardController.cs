using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Stock.Data;

namespace Stock.Api.Controllers;

[ApiController]
[Route("api/dashboard")]
public class DashboardController : ControllerBase
{
    private readonly StockDbContext _db;

    public DashboardController(StockDbContext db) => _db = db;

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var totalProducts = await _db.Product.CountAsync(p => p.IsActive);
        var lowStockCount = await _db.InventorySnapshot
            .Include(s => s.Product)
            .CountAsync(s => s.CurrentQuantity <= s.Product!.RecordLevel);
        var totalStockValue = await _db.InventorySnapshot
            .Include(s => s.Product)
            .SumAsync(s => s.CurrentQuantity * s.Product!.UnitPrice);
        var recentMovements = await _db.StockMovement
            .OrderByDescending(m => m.CreatedAt)
            .Take(5)
            .ToListAsync();

        return Ok(new
        {
            totalProducts,
            lowStockCount,
            totalStockValue,
            recentMovements
        });
    }
}