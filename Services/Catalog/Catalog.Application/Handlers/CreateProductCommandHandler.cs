using Catalog.Application.Commands;
using Catalog.Application.Mappers;
using Catalog.Application.Responses;
using Catalog.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Catalog.Application.Handlers
{
    public class CreateProductCommandHandler : IRequestHandler<CreateProductCommand, ProductResponse>
    {
        private readonly IProductRepository _productRepository;
        private readonly ILogger<CreateProductCommandHandler> _logger;

        public CreateProductCommandHandler(
            IProductRepository productRepository,
            ILogger<CreateProductCommandHandler> logger)
        {
            _productRepository = productRepository;
            _logger = logger;
        }
        public async Task<ProductResponse> Handle(CreateProductCommand request, CancellationToken cancellationToken)
        {
            // Fetch Brand and Type from repository
            var brand = await _productRepository.GetBrandByIdAsync(request.BrandId);
            var type = await _productRepository.GetTypeByIdAsync(request.TypeId);

            if(brand == null || type == null)
            {
                _logger.LogWarning(
                    "Cannot create product because brand {BrandId} or type {TypeId} was not found",
                    request.BrandId,
                    request.TypeId);
                throw new ApplicationException("Invalid Brand or Type Specified");
            }
            // Match to Entity
            var productEntity = request.ToEntity(brand, type);
            // Create product command
            var newProduct = await _productRepository.CreateProduct(productEntity);
            _logger.LogInformation("Created product {ProductId}", newProduct.Id);
            return newProduct.ToResponse();
        }
    }
}
