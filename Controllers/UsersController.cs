using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Stock.Data;
using Stock.Dtos;
using Stock.Models;

[ApiController]
[Route("api/Users")]
public class UsersController : ControllerBase
{
    private readonly StockDbContext _db;

    public UsersController(StockDbContext db) => _db = db;


    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var user = await _db.User
            .Where(u => u.Id == id)
            .Select(u => new
            {
                u.Id,
                u.Name,
                u.Email,
                u.Role
            })
            .FirstOrDefaultAsync();

        return user is null ? NotFound() : Ok(user);
    }

    [HttpPost]
    public async Task<IActionResult> Create(UserCreateDto dto)
    {


        var user = new Users
        {
            Name = dto.Name,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role
        };

        _db.User.Add(user);
        await _db.SaveChangesAsync();

        var result = new
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role
        };

        return CreatedAtAction(nameof(GetById), new { id = user.Id }, result);
    }

    [HttpPatch("{id}")]
    public async Task<IActionResult> Update(int id, UserUpdateDto dto)
    {
        var user = await _db.User.FindAsync(id);
        if (user is null) return NotFound();

        if (dto.Name is not null)
            user.Name = dto.Name;

        if (dto.Email is not null)
        {
            var emailTaken = await _db.User.AnyAsync(u => u.Email == dto.Email && u.Id != id);
            if (emailTaken)
                return Conflict(new { message = "Email already in use." });

            user.Email = dto.Email;
        }

        if (dto.Password is not null)
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

        if (dto.Role is not null)
            user.Role = dto.Role;

        await _db.SaveChangesAsync();

        var response = new { user.Id, user.Name, user.Email, user.Role };
        return Ok(response);
    }

}


