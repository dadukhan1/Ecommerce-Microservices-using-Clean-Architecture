using Catalog.Application.Mappers;
using Catalog.Application.Queries;
using Catalog.Application.Responses;
using Catalog.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Catalog.Application.Handlers
{
    public class GetProductByIdHandler : IRequestHandler<GetProductByIdQuery, ProductResponse>
    {
        private readonly IProductRepository _productRepository;
        private readonly ILogger<GetProductByIdHandler> _logger;

        public GetProductByIdHandler(
            IProductRepository productRepository,
            ILogger<GetProductByIdHandler> logger)
        {
            _productRepository = productRepository;
            _logger = logger;
        }
        async Task<ProductResponse> IRequestHandler<GetProductByIdQuery, ProductResponse>.Handle(GetProductByIdQuery request, CancellationToken cancellationToken)
        {
            var product = await _productRepository.GetProduct(request.Id);
            if (product is null)
            {
                _logger.LogWarning("Product {ProductId} was not found", request.Id);
            }
            return product.ToResponse();
        }
    }
}
