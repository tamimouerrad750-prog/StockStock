namespace Stock.Models
{
    public class InventorySnapshots
    {
        public int ProductId { get; set; }
        public int CurrentQuantity { get; set; }
        public DateTime UpdatedAt { get; set; }
        
        
        public Products? Product { get; set; }
    }
}
