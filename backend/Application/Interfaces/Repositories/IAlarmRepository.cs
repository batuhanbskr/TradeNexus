using Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Interfaces.Reposirories
{
    public interface IAlarmRepository
    {
        Task AddAsync(PriceAlarm alarm);
        // Henüz tetiklenmemiş alarmları getirecek metod
        Task<List<PriceAlarm>> GetPendingAlarmsAsync();
        Task UpdateAsync(PriceAlarm alarm);
    }
}
