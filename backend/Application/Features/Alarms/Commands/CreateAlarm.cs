using Application.Interfaces.Reposirories;
using Application.Interfaces.Services;
using Domain.Entities;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Features.Alarms.Commands
{
    public record CreateAlarmCommand(string Symbol, decimal TargetPrice) : IRequest<Guid>;

    public class CreateAlarmCommandHandler : IRequestHandler<CreateAlarmCommand, Guid>
    {
        private readonly IAlarmRepository _alarmRepository;
        private readonly ICurrentUserService _currentUserService;

        public CreateAlarmCommandHandler(IAlarmRepository alarmRepository, ICurrentUserService currentUserService)
        {
            _alarmRepository = alarmRepository;
            _currentUserService = currentUserService;
        }

        public async Task<Guid> Handle(CreateAlarmCommand request, CancellationToken cancellationToken)
        {
            var userId = _currentUserService.UserId;
            if (userId == null) throw new UnauthorizedAccessException();

            var alarm = new PriceAlarm
            {
                Id = Guid.NewGuid(),
                AppUserId = userId.Value,
                Symbol = request.Symbol.ToUpper(),
                TargetPrice = request.TargetPrice,
                IsTriggered = false
            };

            await _alarmRepository.AddAsync(alarm);
            return alarm.Id;
        }
    }
}
