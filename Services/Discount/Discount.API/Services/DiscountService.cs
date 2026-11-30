using Discount.Application.Commands;
using Discount.Application.Mappers;
using Discount.Application.Queries;
using Discount.Grpc.Protos;
using Grpc.Core;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Discount.API.Services
{
    public class DiscountService : DiscountProtoServices.DiscountProtoServicesBase
    {
        private readonly IMediator _mediator;
        private readonly ILogger<DiscountService> _logger;

        public DiscountService(IMediator mediator, ILogger<DiscountService> logger)
        {
            _mediator = mediator;
            _logger = logger;
        }

        public override async Task<CouponModel> GetDiscount(GetDiscountRequest request, ServerCallContext context)
        {
            _logger.LogInformation("Received discount lookup request");
            var query = new GetDiscountQuery(request.ProductName);
            var dto = await _mediator.Send(query);
            return dto.ToModel();
        }

        public override async Task<CouponModel> CreateDiscount(CreateDiscountRequest request, ServerCallContext context)
        {
            _logger.LogInformation("Received discount creation request");
            var cmd = request.Coupon.ToCreateCommand();
            var dto = await _mediator.Send(cmd);
            return dto.ToModel();
        }

        public override async Task<CouponModel> UpdateDiscount(UpdateDiscountRequest request, ServerCallContext context)
        {
            _logger.LogInformation("Received discount update request");
            var cmd = request.Coupon.ToUpdateCommand();
            var dto = await _mediator.Send(cmd);
            return dto.ToModel();
        }

        public override async Task<DeleteDiscountResponse> DeleteDiscount(DeleteDiscountRequest request, ServerCallContext context)
        {
            _logger.LogInformation("Received discount deletion request");
            var cmd = new DeleteDiscountCommand(request.ProductName);
            var deleted = await _mediator.Send(cmd);
            return new DeleteDiscountResponse { Success = deleted };
        }

    }
}
