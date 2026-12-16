using Basket.Application.Commands;
using Basket.Application.GrpcService;
using Basket.Application.Mappers;
using Basket.Application.Responses;
using Basket.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Basket.Application.Handlers
{
    public class CreateShoppingCartCommandHandler : IRequestHandler<CreateShoppingCartCommand, ShoppingCartResponse>
    {
        private readonly IBasketRepository _basketRepsitory;
        private readonly DiscountGrpcService _discountGrpcService;
        private readonly ILogger<CreateShoppingCartCommandHandler> _logger;

        public CreateShoppingCartCommandHandler(
            IBasketRepository IBasketRepository,
            DiscountGrpcService discountGrpcService,
            ILogger<CreateShoppingCartCommandHandler> logger)
        {
            _basketRepsitory = IBasketRepository;
            _discountGrpcService = discountGrpcService;
            _logger = logger;
        }
        public async Task<ShoppingCartResponse> Handle(CreateShoppingCartCommand request, CancellationToken cancellationToken)
        {
            // Apply discounts GRPC call
            foreach(var item in request.Items)
            {
                var coupon = await _discountGrpcService.GetDiscount(item.ProductName);
                item.Price -= coupon.Amount;
            }
            // Convert commmand to domain entity
            var shoppingCartEntity = request.ToShoppingCartEntity();
            // Save to redis
            var updatedCart = await _basketRepsitory.UpsertBasket(shoppingCartEntity);
            // Convert back to response
            _logger.LogInformation("Saved basket with {ItemCount} items", updatedCart.Items.Count);
            return updatedCart.ToShoppingCartResponse();
        }
    }
}
