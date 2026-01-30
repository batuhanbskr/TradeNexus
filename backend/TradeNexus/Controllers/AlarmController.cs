using Application.DTOs;
using Application.Features.Alarms.Commands;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace TradeNexus.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AlarmsController : ControllerBase
    {
        private readonly IMediator _mediator;
        public AlarmsController(IMediator mediator) => _mediator = mediator;

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateAlarmDto dto)
        {
            var id = await _mediator.Send(new CreateAlarmCommand(dto.Symbol, dto.TargetPrice));
            return Ok(new { AlarmId = id });
        }
    }
}
