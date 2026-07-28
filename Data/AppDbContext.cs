using Microsoft.EntityFrameworkCore;
using Stock.Models;
using System.Data.Entity.Infrastructure;

namespace Stock.Data
{
    public class StockDbContext : DbContext 
    {
        public StockDbContext(DbContextOptions<StockDbContext> options)
            : base(options)
        {
        }

        public DbSet<Users> User => Set<Users>();
        public DbSet<Categories> Category => Set<Categories>();
        public DbSet<Products> Product => Set<Products>();
        public DbSet<StockMovements> StockMovement => Set<StockMovements>();
        public DbSet<InventorySnapshots> InventorySnapshot => Set<InventorySnapshots>();
        
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Users>(entity =>
            {
                entity.HasKey(u => u.Id);
            });

            modelBuilder.Entity<Categories>(entity =>
            {
                entity.HasKey(c => c.Id);
                entity.HasMany(p => p.Product);
            });

            modelBuilder.Entity<Products>(entity =>
            {
                entity.HasKey(p => p.Id);
               
                entity.HasIndex(p => p.SKU).IsUnique();
                
                entity.HasOne(p => p.Category)
                      .WithMany(c => c.Product)
                      .HasForeignKey(p => p.CategoryId);
            });

            modelBuilder.Entity<StockMovements>(entity =>
            {
                entity.HasKey(sm => sm.Id);
                
                entity.HasOne(sm => sm.Product)
                      .WithMany(p => p.StockMovement)
                      .HasForeignKey(sm => sm.ProductId);
                
                entity.HasOne(sm => sm.CreatedByUser)
                      .WithMany(p => p.StockMovement)
                      .HasForeignKey(sm => sm.CreatedByUserId);
            });

            modelBuilder.Entity<InventorySnapshots>(entity =>
            {
                entity.HasKey(s => s.ProductId);
                
                entity.HasOne(s => s.Product)
                      .WithOne(p => p.InventorySnapshot)
                      .HasForeignKey<InventorySnapshots>(s => s.ProductId);
            });
        }
    }
}