namespace Stock.Models
{
    public class Products
    {
        public int Id { get; set; }
        public string SKU { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public double UnitPrice { get; set; }
        public int RecordLevel { get; set; }
        public int CategoryId { get; set; }
        public bool IsActive { get; set; }
        
        
        public Categories? Category   { get; set; }
        public ICollection<StockMovements> StockMovement { get; set; } = new List<StockMovements>();
        public InventorySnapshots? InventorySnapshot  { get; set; }
    }
}
