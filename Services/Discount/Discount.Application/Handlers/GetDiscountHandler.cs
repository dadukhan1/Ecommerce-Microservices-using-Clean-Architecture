using Discount.Application.DTOs;
using Discount.Application.Extensions;
using Discount.Application.Mappers;
using Discount.Application.Queries;
using Discount.Core.Repositories;
using Grpc.Core;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Discount.Application.Handlers
{
    internal class GetDiscountHandler : IRequestHandler<GetDiscountQuery, CouponDto>
    {
        private readonly IDiscountRepository _discountRepository;
        private readonly ILogger<GetDiscountHandler> _logger;

        public GetDiscountHandler(
            IDiscountRepository discountRepository,
            ILogger<GetDiscountHandler> logger)
        {
            _discountRepository = discountRepository;
            _logger = logger;
        }
        public async Task<CouponDto> Handle(GetDiscountQuery request, CancellationToken cancellationToken)
        {
            // Validate the input 
            if (string.IsNullOrEmpty(request.ProductName))
            {
                var validationErrors = new Dictionary<string, string>()
                {
                    {"ProductName", "Product name must not be empty" }
                };
                throw GRPCErrorHelper.CreateValidationException(validationErrors);
            }
            // Fetch from repo
            var coupon = await _discountRepository.GetDiscount(request.ProductName);
            if (coupon == null)
            {
                _logger.LogWarning("No discount found for requested product");
                throw new RpcException(new Status(StatusCode.Internal, $"Could not get discount for product: {request.ProductName}"));
            }
            // Mapping
            _logger.LogDebug("Retrieved discount for requested product");
            return coupon.ToDto();
        }
    }
}
