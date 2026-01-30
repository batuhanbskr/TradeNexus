using Application.Features.Assets.Commands;
using Application.Features.Assets.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace TradeNexus.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AssetsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public AssetsController(IMediator mediator) => _mediator = mediator;

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateAssetCommand assetCommand)
        {
            var assetId = await _mediator.Send(assetCommand);
            return Ok(new { AssetId = assetId });
        }

        [HttpGet]
        public async Task<IActionResult> GetAllAssetsByUserId()
        {
            var result = await _mediator.Send(new GetUserAssetsQuery());
            return Ok(result);
        }
    }
}
