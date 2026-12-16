using Basket.Application.Mappers;
using Basket.Application.Queries;
using Basket.Application.Responses;
using Basket.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Basket.Application.Handlers
{
    public class GetBasketByUserNameQueryHandler : IRequestHandler<GetBasketByUserNameQuery, ShoppingCartResponse>
    {
        private readonly IBasketRepository _basketRepository;
        private readonly ILogger<GetBasketByUserNameQueryHandler> _logger;

        public GetBasketByUserNameQueryHandler(
            IBasketRepository basketRepsitory,
            ILogger<GetBasketByUserNameQueryHandler> logger)
        {
            _basketRepository = basketRepsitory;
            _logger = logger;
        }  

        public async Task<ShoppingCartResponse> Handle(GetBasketByUserNameQuery request, CancellationToken cancellationToken)
        {
            var shoppingCart = await _basketRepository.GetBasket(request.UserName);
            if (shoppingCart == null)
            {
                _logger.LogInformation("Basket not found; returning an empty basket");
                return new ShoppingCartResponse(request.UserName)
                {
                    Items = new List<ShoppingCartItemResponse>()
                };
            }
            _logger.LogInformation("Retrieved basket with {ItemCount} items", shoppingCart.Items.Count);
            return shoppingCart.ToShoppingCartResponse();
        }
    }
}
