using Basket.Application.Commands;
using Basket.Application.DTOs;
using Basket.Application.Queries;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace Basket.API.Controllers
{
    [ApiController]
    [Route("api/v1/[controller]")]
    public class BasketController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly ILogger<BasketController> _logger;

        public BasketController(IMediator mediator, ILogger<BasketController> logger)
        {
            _mediator = mediator;
            _logger = logger;
        }

        // Get: api/v1/basket/{username}
        [HttpGet("{userName}")]
        public async Task<ActionResult<ShoppingCartDto>> GetBasket(string userName)
        {
            _logger.LogInformation("Fetching basket");
            var query = new GetBasketByUserNameQuery(userName);
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        // Post: api/v1/basket/
        [HttpPost]
        public async Task<ActionResult<ShoppingCartDto>> CreateOrUpdateBasket([FromBody] CreateShoppingCartCommand command)
        {
            _logger.LogInformation("Creating or updating basket with {ItemCount} items", command.Items.Count);
            var result = await _mediator.Send(command);
            return Ok(result);
        }

        // Delete api/v1/basket/{userName}
        [HttpDelete("{userName}")]
        public async Task<IActionResult> DeleteBasket(string userName)
        {
            _logger.LogInformation("Deleting basket");
            var cmd = new DeleteBasketByUserNameCommand(userName);
            await _mediator.Send(userName);
            return Ok();
        }

        // Checkout
        [HttpPost("[action]")]
        public async Task<IActionResult> Checkout([FromBody] BasketCheckoutDto dto)
        {
            _logger.LogInformation("Starting basket checkout");
            await _mediator.Send(new BasketCheckoutCommand(dto));
            return Accepted();
        }
    }
}
