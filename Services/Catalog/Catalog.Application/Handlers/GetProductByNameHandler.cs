using Catalog.Application.Mappers;
using Catalog.Application.Queries;
using Catalog.Application.Responses;
using Catalog.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Catalog.Application.Handlers
{
    public class GetProductByNameHandler : IRequestHandler<GetProductByNameQuery, IList<ProductResponse>>
    {
        private readonly IProductRepository _productRepository;
        private readonly ILogger<GetProductByNameHandler> _logger;

        public GetProductByNameHandler(
            IProductRepository productRepository,
            ILogger<GetProductByNameHandler> logger)
        {
            _productRepository = productRepository;
            _logger = logger;
        }

        public async Task<IList<ProductResponse>> Handle(GetProductByNameQuery request, CancellationToken cancellationToken)
        {
            var productList = await _productRepository.GetProductsByName(request.name);
            _logger.LogInformation(
                "Retrieved {ProductCount} products matching product name",
                productList.Count());
            return productList.ToResponseList();
        }
    }
}
