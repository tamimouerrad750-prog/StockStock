using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Stock.Models;
using Stock.Data;
using Stock.Dtos;
using System.Data.Entity.Core.Common.CommandTrees;

namespace Stock.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController : ControllerBase
{
    private readonly StockDbContext _db;

    public ProductsController(StockDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var products = await _db.Product
            .Include(p => p.Category)
            .Select(p=> new
            {
                p.Id,
                p.SKU,
                p.Name,
                p.Description,
                p.UnitPrice,
                p.RecordLevel,
                p.IsActive,
                Categories =new {p.Category.Id, p.Category.Name}
            }
            )
            .ToListAsync();
        return Ok(products);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var product = await _db.Product.Include(p => p.Category)
            .Select(p => new
            {
                p.Id,
                p.SKU,
                p.Name,
                p.Description,
                p.UnitPrice,
                p.RecordLevel,
                p.IsActive,
                Categories = new { p.Category.Id, p.Category.Name }
            }
            ).FirstOrDefaultAsync(p => p.Id == id);

        return product is null ? NotFound() : Ok(product);
    }

    [HttpPost]
    public async Task<IActionResult> Create(ProductCreateDto dto)
    {
        var skuExists = await _db.Product.AnyAsync(p => p.SKU == dto.SKU);

        if (skuExists)
            return Conflict(new { message = "SKU already exists." });

        var product = new Products
        {
            SKU = dto.SKU,
            Name = dto.Name,
            Description = dto.Description,
            UnitPrice = dto.UnitPrice,
            RecordLevel = dto.RecordLevel,
            CategoryId = dto.CategoryId,
            IsActive = true
        
        };
      
        _db.Product.Add(product);

        _db.InventorySnapshot.Add(new InventorySnapshots
        {
            Product = product,
            CurrentQuantity = 0,
            UpdatedAt = DateTime.UtcNow
        });
        var lastId = _db.Product.Count() == 0 ? 1 : _db.Product.ToList().OrderBy(p => p.Id).Last().Id;
        product.Id = lastId + 1;
        var response = new
        {
            product.Id,
            product.SKU,
            product.Name,
            product.Description,
            product.UnitPrice,
            product.RecordLevel,
            product.CategoryId,
            product.IsActive
        };
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = product.Id }, response);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, ProductUpdateDto dto)
    {
        var product = _db.Product.Find(id);
        if (product is null) return NotFound();

        product.Name = dto.Name;
        product.Description = dto.Description;
        product.UnitPrice = dto.UnitPrice;
        product.RecordLevel = dto.RecordLevel;
        product.CategoryId = dto.CategoryId;
        product.IsActive = dto.IsActive;

        await _db.SaveChangesAsync();
        return Ok(product);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var product = await _db.Product.FindAsync(id);
        if (product is null) return NotFound();

        _db.Product.Remove(product);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}