using Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence
{
    public class AppDbContext : IdentityDbContext<AppUser, IdentityRole<Guid>, Guid>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<AppUser> Users { get; set; }
        public DbSet<UserAsset> Assets { get; set; }
        public DbSet<PriceAlarm> PriceAlarms { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<UserAsset>()
                .Property(x => x.AverageCost)
                .HasPrecision(18, 2);

            modelBuilder.Entity<UserAsset>()
                .Property(x => x.Quantity)
                .HasPrecision(18, 4);

            base.OnModelCreating(modelBuilder);
        }
    }
}