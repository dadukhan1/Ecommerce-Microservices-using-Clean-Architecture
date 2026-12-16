using Catalog.Application.Mappers;
using Catalog.Application.Queries;
using Catalog.Application.Responses;
using Catalog.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Catalog.Application.Handlers
{
    public class GetProductByBrandHandler : IRequestHandler<GetProductsByBrandQuery, IList<ProductResponse>>
    {
        private readonly IProductRepository _productRepository;
        private readonly ILogger<GetProductByBrandHandler> _logger;

        public GetProductByBrandHandler(
            IProductRepository productRepository,
            ILogger<GetProductByBrandHandler> logger)
        {
                _productRepository = productRepository;
                _logger = logger;
        }
        public async Task<IList<ProductResponse>> Handle(GetProductsByBrandQuery request, CancellationToken cancellationToken)
        {
            var productList = await _productRepository.GetProductsByBrand(request.BrandName);
            _logger.LogInformation(
                "Retrieved {ProductCount} products for brand {BrandName}",
                productList.Count(),
                request.BrandName);
            return productList.ToResponseList();
        }
    }
}
