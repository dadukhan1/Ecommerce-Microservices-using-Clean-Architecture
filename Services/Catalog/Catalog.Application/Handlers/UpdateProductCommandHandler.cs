using Catalog.Application.Commands;
using Catalog.Application.Mappers;
using Catalog.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Catalog.Application.Handlers
{
    public class UpdateProductCommandHandler : IRequestHandler<UpdateProductCommand, bool>
    {
        private readonly IProductRepository _productRepository;
        private readonly ILogger<UpdateProductCommandHandler> _logger;

        public UpdateProductCommandHandler(
            IProductRepository productRepository,
            ILogger<UpdateProductCommandHandler> logger)
        {
            _productRepository = productRepository;
            _logger = logger;
        }
        public async Task<bool> Handle(UpdateProductCommand request, CancellationToken cancellationToken)
        {
            var existing = await _productRepository.GetProduct(request.Id);
            if(existing == null)
            {
                _logger.LogWarning("Product {ProductId} was not found for update", request.Id);
                throw new KeyNotFoundException($"Product with Id {request.Id} not found");
            }
            // step 1 : fetch brand and type 
            var brand = await _productRepository.GetBrandByIdAsync(request.BrandId);
            var type = await _productRepository.GetTypeByIdAsync(request.TypeId);
            if (brand == null || type == null)
            {
                _logger.LogWarning(
                    "Cannot update product {ProductId} because brand {BrandId} or type {TypeId} was not found",
                    request.Id,
                    request.BrandId,
                    request.TypeId);
                throw new ApplicationException("Invalid Brand or Type Specified");
            }

            // step 2 : Mapper role
            var updatedProduct = request.ToUpdateEntity(existing, brand, type);
            // step 3 : save the record
            var updated = await _productRepository.UpdateProduct(updatedProduct);
            if (updated)
            {
                _logger.LogInformation("Updated product {ProductId}", request.Id);
            }
            return updated;
        }
    }
}
