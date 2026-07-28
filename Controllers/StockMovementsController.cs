using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Stock.Models;
using Stock.Data;
using System.Security.Claims;
using Stock.Dtos;
using Microsoft.AspNetCore.Authorization;

namespace Stock.Api.Controllers;

[ApiController]
[Route("api/stock-movements")]

public class StockMovementsController : ControllerBase
{
    private readonly StockDbContext _db;

    public StockMovementsController(StockDbContext db) => _db = db;

    [HttpPost("in")]
    
    public async Task<IActionResult> StockIn(StockMovementDto dto)
        => await ApplyMovement(dto.ProductId, dto.Quantity, "IN", dto.Reason);

    [HttpPost("out")]
    public async Task<IActionResult> StockOut(StockMovementDto dto)
        => await ApplyMovement(dto.ProductId, dto.Quantity, "OUT", dto.Reason);

    [HttpPost("adjust")]
    public async Task<IActionResult> Adjust(StockAdjustDto dto)
        => await ApplyMovement(dto.ProductId, dto.Delta, "ADJUST", dto.Reason);

    [HttpGet]
    public async Task<IActionResult> GetHistory()
    {
        var history = await _db.StockMovement
            .Include(m => m.Product)
            .OrderByDescending(m => m.CreatedAt)
            .Select(m => new
            {
                m.Id,
                m.ProductId,
                ProductName = m.Product!.Name,
                m.Type,
                m.Quantity,
                m.Reason,
                m.CreatedAt
            })
            .ToListAsync();

        return Ok(history);
    }

    private async Task<IActionResult> ApplyMovement(int productId, int delta, string type, string? reason)
    {
        await using var transaction = await _db.Database.BeginTransactionAsync();
        try
        {
            var snapshot = await _db.InventorySnapshot
                .FirstOrDefaultAsync(s => s.ProductId == productId);

            if (snapshot is null)
                return NotFound(new { message = "Product has no inventory record." });

            var newQty = snapshot.CurrentQuantity + delta;
            if (newQty < 0)
                return BadRequest(new { message = "Not enough stock available." });

            snapshot.CurrentQuantity = newQty;
            snapshot.UpdatedAt = DateTime.UtcNow;

            _db.StockMovement.Add(new StockMovements
            {
                ProductId = productId,
                Type = type,
                Quantity = Math.Abs(delta),
                Reason = reason,
                CreatedAt = DateTime.UtcNow,
                CreatedByUserId = 1/*GetCurrentUserId()*/
            });

            await _db.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(snapshot);
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    //private int GetCurrentUserId()
    //{
    //    var claim = User.FindFirst(ClaimTypes.NameIdentifier);
    //    return claim is not null ? int.Parse(claim.Value) : 0;
    //}
}