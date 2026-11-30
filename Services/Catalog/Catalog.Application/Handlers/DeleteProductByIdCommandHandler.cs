using Catalog.Application.Commands;
using Catalog.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Catalog.Application.Handlers
{
    public class DeleteProductByIdCommandHandler : IRequestHandler<DeleteProductByIdCommand, bool>
    {
        private readonly IProductRepository _productRepository;
        private readonly ILogger<DeleteProductByIdCommandHandler> _logger;

        public DeleteProductByIdCommandHandler(
            IProductRepository productRepository,
            ILogger<DeleteProductByIdCommandHandler> logger)
        {
            _productRepository = productRepository;
            _logger = logger;
        }
        public async Task<bool> Handle(DeleteProductByIdCommand request, CancellationToken cancellationToken)
        {
            var deleted = await _productRepository.DeleteProduct(request.Id);
            if (deleted)
            {
                _logger.LogInformation("Deleted product {ProductId}", request.Id);
            }
            else
            {
                _logger.LogWarning("Product {ProductId} was not found for deletion", request.Id);
            }

            return deleted;
        }
    }
}
