using Discount.Application.Commands;
using Discount.Application.Extensions;
using Discount.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Discount.Application.Handlers
{
    public class DeleteDiscountCommandHandler : IRequestHandler<DeleteDiscountCommand, bool>
    {
        private readonly IDiscountRepository _discountRepository;
        private readonly ILogger<DeleteDiscountCommandHandler> _logger;

        public DeleteDiscountCommandHandler(
            IDiscountRepository discountRepository,
            ILogger<DeleteDiscountCommandHandler> logger)
        {
            _discountRepository = discountRepository;
            _logger = logger;
        }
        public async Task<bool> Handle(DeleteDiscountCommand request, CancellationToken cancellationToken)
        {
            // Validate the input 
            if (string.IsNullOrEmpty(request.ProductName))
            {
                var validationErrors = new Dictionary<string, string>()
                {
                    {"ProductName", "Product name must not be empty" }
                };
                throw GRPCErrorHelper.CreateValidationException(validationErrors);
            }

            var deleted = await _discountRepository.DeleteDiscount(request.ProductName);
            if (deleted)
            {
                _logger.LogInformation("Deleted discount");
            }
            else
            {
                _logger.LogWarning("No discount found to delete");
            }
            return deleted;
        }
    }
}
