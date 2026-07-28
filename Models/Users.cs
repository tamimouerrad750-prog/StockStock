namespace Stock.Models
{
    public class Users
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string PasswordHash { get; set; }
        public string Role { get; set; }
        public ICollection<StockMovements> StockMovement { get; set; } = new List<StockMovements>();
    }
}
