
using Basket.Grpc.Protos;
using Microsoft.Extensions.Logging;

namespace Basket.Application.GrpcService
{
    public class DiscountGrpcService
    {
        private readonly DiscountProtoServices.DiscountProtoServicesClient _discountProtoServiceClient;
        private readonly ILogger<DiscountGrpcService> _logger;

        public DiscountGrpcService(
            DiscountProtoServices.DiscountProtoServicesClient discountProtoServiceClient,
            ILogger<DiscountGrpcService> logger)
        {
            _discountProtoServiceClient = discountProtoServiceClient;
            _logger = logger;
        }
        public async Task<CouponModel> GetDiscount(string ProductName)
        {
            var discountRequest = new GetDiscountRequest { ProductName = ProductName };
            var coupon = await _discountProtoServiceClient.GetDiscountAsync(discountRequest);
            _logger.LogDebug("Retrieved discount for a basket item");
            return coupon;
        }
    }
}
