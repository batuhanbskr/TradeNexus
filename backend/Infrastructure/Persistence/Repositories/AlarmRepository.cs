using Application.Interfaces.Reposirories;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Persistence.Repositories
{
    public class AlarmRepository : IAlarmRepository
    {
        private readonly AppDbContext _context;
        public AlarmRepository(AppDbContext context) => _context = context;

        public async Task AddAsync(PriceAlarm alarm)
        {
            await _context.PriceAlarms.AddAsync(alarm);
            await _context.SaveChangesAsync();
        }

        public async Task<List<PriceAlarm>> GetPendingAlarmsAsync()
        {
            // Tetiklenmemiş (IsTriggered == false) alarmları getir
            return await _context.PriceAlarms.Where(x => !x.IsTriggered).ToListAsync();
        }

        public async Task UpdateAsync(PriceAlarm alarm)
        {
            _context.PriceAlarms.Update(alarm);
            await _context.SaveChangesAsync();
        }
    }
}
