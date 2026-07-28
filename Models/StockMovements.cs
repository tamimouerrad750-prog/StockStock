namespace Stock.Models
{
    public class StockMovements
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string Type { get; set; }
        public int Quantity { get; set; }
        public string Reason { get; set; }
        public DateTime CreatedAt { get; set; }
        public int CreatedByUserId { get; set; }
        
        
        public Products? Product{ get; set; }
        public Users? CreatedByUser { get; set; }
    }
}
