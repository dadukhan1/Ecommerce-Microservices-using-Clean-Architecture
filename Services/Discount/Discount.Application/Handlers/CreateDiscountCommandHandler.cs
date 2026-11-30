using Discount.Application.Commands;
using Discount.Application.DTOs;
using Discount.Application.Extensions;
using Discount.Application.Mappers;
using Discount.Core.Repositories;
using Grpc.Core;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Discount.Application.Handlers
{
    public class CreateDiscountCommandHandler : IRequestHandler<CreateDiscountCommand, CouponDto>
    {
        private readonly IDiscountRepository _discountRepository;
        private readonly ILogger<CreateDiscountCommandHandler> _logger;

        public CreateDiscountCommandHandler(
            IDiscountRepository discountRepository,
            ILogger<CreateDiscountCommandHandler> logger)
        {
            _discountRepository = discountRepository;
            _logger = logger;
        }
        public async Task<CouponDto> Handle(CreateDiscountCommand request, CancellationToken cancellationToken)
        {
            // Validate the input
            var validationErrors = new Dictionary<string, string>();
            if (string.IsNullOrWhiteSpace(request.ProductName))
                validationErrors["ProductName"] = "Product name must not be empty";
            if (string.IsNullOrWhiteSpace(request.ProductName))
                validationErrors["Description"] = "Product Description must not be empty";
            if (request.Amount <= 0)
                validationErrors["Amount"] = "Product name must be greater than zero.";
            if (validationErrors.Any())
                throw GRPCErrorHelper.CreateValidationException(validationErrors);

            // Convert to Entity
            var coupon = request.ToEntity();

            // Save to Database
            var created = await _discountRepository.CreateDiscount(coupon);
            if (!created)
            {
                _logger.LogError("Failed to create discount");
                throw new RpcException(new Status(StatusCode.Internal, $"Could not create discount for product : {request.ProductName}"));
            }
            _logger.LogInformation("Created discount");
            // Return DTO
            return coupon.ToDto();
        }
    }
}
