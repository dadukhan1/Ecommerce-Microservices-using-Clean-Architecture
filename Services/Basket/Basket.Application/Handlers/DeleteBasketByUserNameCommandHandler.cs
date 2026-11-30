using Basket.Application.Commands;
using Basket.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Basket.Application.Handlers
{
    public class DeleteBasketByUserNameCommandHandler : IRequestHandler<DeleteBasketByUserNameCommand, Unit>
    {
        private readonly IBasketRepository _basketRepsitory;
        private readonly ILogger<DeleteBasketByUserNameCommandHandler> _logger;

        public DeleteBasketByUserNameCommandHandler(
            IBasketRepository basketRepsitory,
            ILogger<DeleteBasketByUserNameCommandHandler> logger)
        {
            _basketRepsitory = basketRepsitory;
            _logger = logger;
        }
        public async Task<Unit> Handle(DeleteBasketByUserNameCommand request, CancellationToken cancellationToken)
        {
            await _basketRepsitory.DeleteBasket(request.userName);
            _logger.LogInformation("Deleted basket");
            return Unit.Value;
        }
    }
}
