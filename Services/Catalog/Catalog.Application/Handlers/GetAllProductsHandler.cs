using Catalog.Application.Mappers;
using Catalog.Application.Queries;
using Catalog.Application.Responses;
using Catalog.Core.Repositories;
using Catalog.Core.Specifications;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Catalog.Application.Handlers
{
    public class GetAllProudctsHandler : IRequestHandler<GetAllProductsQuery, Pagination<ProductResponse>>
    {
        private readonly IProductRepository _productRepository;
        private readonly ILogger<GetAllProudctsHandler> _logger;

        public GetAllProudctsHandler(IProductRepository productRepository, ILogger<GetAllProudctsHandler> logger)
        {
            _productRepository = productRepository;
            _logger = logger;
        }
        public async Task<Pagination<ProductResponse>> Handle(GetAllProductsQuery request, CancellationToken cancellationToken)
        {
            var productList = await _productRepository.GetProducts(request.catalogSpecParams);
            var productResponseList = productList.ToResponse();
            _logger.LogInformation(
                "Retrieved {ProductCount} products for filter {@Filter}",
                productList.Count,
                request.catalogSpecParams);
            return productResponseList;
        }
    }
}
